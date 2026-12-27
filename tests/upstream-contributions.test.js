'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const {
  MARKERS,
  STATUS,
  MAX_SUMMARY,
  boundSummary,
  classifyPullRequest,
  classifyMainlineCommit,
  discoverAuthoredPullRequests,
  resolveContributions,
  renderEntry,
  renderSection,
  replaceSection,
  stateFromResult,
} = require('../scripts/upstream-contributions.js');

const AUTHOR = 'Quchaosheng';
const EMAIL = 'chaosheng.qu.linux@gmail.com';

function record(repo, number, extra = {}) {
  return { id: `${repo}#${number}`, kind: 'github-pr', repo, number, summary: `summary of ${repo}#${number}`, ...extra };
}

function searchItem(repo, number, overrides = {}) {
  return {
    number,
    user: { login: AUTHOR },
    repository_url: `https://api.github.com/repos/${repo}`,
    html_url: `https://github.com/${repo}/pull/${number}`,
    state: 'open',
    created_at: '2026-09-01T00:00:00Z',
    closed_at: null,
    title: `title of ${repo}#${number}`,
    pull_request: { merged_at: null },
    ...overrides,
  };
}

function pull(repo, number, overrides = {}) {
  return {
    number,
    user: { login: AUTHOR },
    state: 'open',
    created_at: '2026-09-01T00:00:00Z',
    closed_at: null,
    merged_at: null,
    merge_commit_sha: null,
    merged_by: null,
    base: { repo: { full_name: repo } },
    html_url: `https://github.com/${repo}/pull/${number}`,
    ...overrides,
  };
}

function fakeClient({ pages = [], pulls = {}, commits = {} } = {}) {
  const calls = { search: [], pull: [], commit: [] };
  return {
    calls,
    async searchPullRequests({ page }) {
      calls.search.push(page);
      return pages[page - 1] || [];
    },
    async getPullRequest(repo, number) {
      calls.pull.push(`${repo}#${number}`);
      const key = `${repo}#${number}`;
      if (pulls[key] instanceof Error) throw pulls[key];
      if (!pulls[key]) {
        const error = new Error(`/repos/${repo}/pulls/${number} failed: 404 Not Found`);
        error.status = 404;
        throw error;
      }
      return pulls[key];
    },
    async getCommit(repo, sha) {
      calls.commit.push(`${repo}@${sha}`);
      if (commits[sha] instanceof Error) throw commits[sha];
      if (!commits[sha]) {
        const error = new Error(`/repos/${repo}/commits/${sha} failed: 404 Not Found`);
        error.status = 404;
        throw error;
      }
      return commits[sha];
    },
  };
}

// ---------------------------------------------------------------------------
// Classification: the rules that decide what counts
// ---------------------------------------------------------------------------

test('a merged pull request by another account counts, with its merge commit', () => {
  const entry = classifyPullRequest(
    record('ros2/launch', 1002),
    pull('ros2/launch', 1002, {
      state: 'closed',
      merged_at: '2026-09-10T00:00:00Z',
      merge_commit_sha: '58e2a7220000000000000000000000000000000a',
      merged_by: { login: 'wjwwood' },
    }),
    AUTHOR,
  );
  assert.equal(entry.status, STATUS.MERGED);
  assert.equal(entry.mergeCommit, '58e2a7220000000000000000000000000000000a');
  assert.equal(entry.mergedBy, 'wjwwood');
});

test('an open pull request is pending and a closed unmerged one is not a contribution', () => {
  assert.equal(classifyPullRequest(record('a/b', 1), pull('a/b', 1), AUTHOR).status, STATUS.PENDING);

  const closed = classifyPullRequest(
    record('a/b', 2),
    pull('a/b', 2, { state: 'closed', closed_at: '2026-10-21T00:00:00Z' }),
    AUTHOR,
  );
  assert.equal(closed.status, STATUS.CLOSED);
  assert.equal(closed.closedAt, '2026-10-21T00:00:00Z');
});

test('a pull request the author merged themselves never counts as accepted work', () => {
  const entry = classifyPullRequest(
    record('a/b', 3),
    pull('a/b', 3, { merged_at: '2026-09-10T00:00:00Z', merged_by: { login: AUTHOR } }),
    AUTHOR,
  );
  assert.equal(entry.status, STATUS.NOT_COUNTED);
  assert.match(entry.reason, /merged by the author/);
});

test('a pull request whose target repository belongs to the author never counts (fork self PR)', () => {
  const entry = classifyPullRequest(
    record(`${AUTHOR}/ros2_control`, 1),
    pull(`${AUTHOR}/ros2_control`, 1, { state: 'closed', closed_at: '2026-09-20T00:00:00Z' }),
    AUTHOR,
  );
  assert.equal(entry.status, STATUS.NOT_COUNTED);
  assert.match(entry.reason, /belongs to the author/);
});

test('a pull request authored by someone else never counts', () => {
  const entry = classifyPullRequest(
    record('a/b', 4),
    pull('a/b', 4, { user: { login: 'someone-else' } }),
    AUTHOR,
  );
  assert.equal(entry.status, STATUS.NOT_COUNTED);
  assert.match(entry.reason, /authored by someone-else/);
});

test('an inaccessible target repository is not counted, because ownership cannot be verified', () => {
  const entry = classifyPullRequest(record('a/b', 5), pull('a/b', 5, { base: { repo: null } }), AUTHOR);
  assert.equal(entry.status, STATUS.NOT_COUNTED);
  assert.match(entry.reason, /inaccessible/);
});

// ---------------------------------------------------------------------------
// Linux submissions: mainline commit evidence, not assumed pull requests
// ---------------------------------------------------------------------------

test('a Linux submission counts only when the mainline commit is the author\'s', () => {
  const linux = { id: 'linux/mm:fix', kind: 'linux-patch', commit: 'abc123', label: 'linux/mm: fix', mailUrl: 'https://lore.kernel.org/x' };
  const commit = { sha: 'abc123', commit: { author: { email: EMAIL, name: 'Chaosheng Qu', date: '2026-09-01T00:00:00Z' } } };

  const merged = classifyMainlineCommit(linux, commit, EMAIL);
  assert.equal(merged.status, STATUS.MERGED);
  assert.equal(merged.mergeCommit, 'abc123');

  const wrongAuthor = classifyMainlineCommit(
    linux,
    { sha: 'abc123', commit: { author: { email: 'someone@example.com', name: 'Someone' } } },
    EMAIL,
  );
  assert.equal(wrongAuthor.status, STATUS.NOT_COUNTED);
  assert.match(wrongAuthor.reason, /someone@example\.com/);

  assert.equal(classifyMainlineCommit(linux, null, EMAIL).status, STATUS.UNKNOWN);
});

// ---------------------------------------------------------------------------
// Discovery: pagination and author filtering
// ---------------------------------------------------------------------------

test('discovery follows pagination until a short page', async () => {
  const pageOne = Array.from({ length: 100 }, (_, index) => searchItem('a/b', index + 1));
  const pageTwo = [searchItem('a/b', 101)];
  const client = fakeClient({ pages: [pageOne, pageTwo] });

  const discovery = await discoverAuthoredPullRequests({
    searchPullRequests: client.searchPullRequests,
    author: AUTHOR,
    perPage: 100,
  });

  assert.deepEqual(client.calls.search, [1, 2]);
  assert.equal(discovery.pages, 2);
  assert.equal(discovery.found.size, 101);
  assert.equal(discovery.found.get('a/b#101').number, 101);
});

test('discovery drops results not authored by the account and results in its own repositories', async () => {
  const client = fakeClient({
    pages: [
      [
        searchItem('a/b', 1),
        searchItem('a/b', 2, { user: { login: 'someone-else' } }),
        searchItem(`${AUTHOR}/own-repo`, 3),
      ],
    ],
  });

  const discovery = await discoverAuthoredPullRequests({ searchPullRequests: client.searchPullRequests, author: AUTHOR });

  assert.equal(discovery.found.size, 1);
  assert.equal(discovery.found.has('a/b#1'), true);
  assert.equal(discovery.filtered, 1);
  assert.equal([...discovery.found.keys()].some((key) => key.startsWith(`${AUTHOR}/`)), false);
});

// ---------------------------------------------------------------------------
// Resolution: live status, cache, and stale preservation on API failure
// ---------------------------------------------------------------------------

const REGISTRY = {
  author: AUTHOR,
  authorEmail: EMAIL,
  records: [
    record('ros2/launch', 1002),
    record('ros2/rclcpp', 3375),
    record('ros-perception/vision_opencv', 571),
    record('ros-controls/ros2_control_demos', 1198),
    record('a/b', 9),
    { id: `${AUTHOR}/ros2_control#1`, kind: 'github-pr', repo: `${AUTHOR}/ros2_control`, number: 1, summary: 'fork self PR' },
    { id: 'linux/mm:fix', kind: 'linux-patch', commit: 'abc123', label: 'linux/mm: fix', mailUrl: 'https://lore.kernel.org/x', summary: 'linux fix' },
  ],
};

const DEFAULT_PULLS = {
  'ros2/launch#1002': pull('ros2/launch', 1002, {
    state: 'closed',
    merged_at: '2026-09-10T00:00:00Z',
    merge_commit_sha: '58e2a722aaaa',
    merged_by: { login: 'wjwwood' },
  }),
  'ros2/rclcpp#3375': pull('ros2/rclcpp', 3375, { state: 'open' }),
  'ros-perception/vision_opencv#571': pull('ros-perception/vision_opencv', 571, {
    state: 'closed',
    closed_at: '2026-10-21T00:00:00Z',
  }),
  'ros-controls/ros2_control_demos#1198': pull('ros-controls/ros2_control_demos', 1198, {
    state: 'closed',
    closed_at: '2026-11-18T00:00:00Z',
  }),
  'a/b#9': pull('a/b', 9, { merged_at: '2026-09-11T00:00:00Z', merged_by: { login: AUTHOR }, merge_commit_sha: 'deadbeef' }),
  [`${AUTHOR}/ros2_control#1`]: pull(`${AUTHOR}/ros2_control`, 1, { state: 'closed', closed_at: '2026-09-20T00:00:00Z' }),
};

function fixtureClient({ pages, pulls = {}, commits = {} } = {}) {
  return fakeClient({
    pages: pages || [
      [
        searchItem('ros2/launch', 1002, { state: 'closed', closed_at: '2026-09-10T00:00:00Z', pull_request: { merged_at: '2026-09-10T00:00:00Z' } }),
        searchItem('ros2/rclcpp', 3375, { state: 'open' }),
        searchItem('ros-perception/vision_opencv', 571, { state: 'closed', closed_at: '2026-10-21T00:00:00Z' }),
        searchItem('ros-controls/ros2_control_demos', 1198, { state: 'closed', closed_at: '2026-11-18T00:00:00Z' }),
      ],
    ],
    pulls: { ...DEFAULT_PULLS, ...pulls },
    commits: {
      abc123: { sha: 'abc123', commit: { author: { email: EMAIL, name: 'Chaosheng Qu', date: '2026-09-01T00:00:00Z' } } },
      ...commits,
    },
  });
}

test('resolution separates merged, pending and closed, and never counts a fork self PR or a self merge', async () => {
  const client = fixtureClient();
  const result = await resolveContributions({
    registry: REGISTRY,
    author: AUTHOR,
    authorEmail: EMAIL,
    searchPullRequests: client.searchPullRequests,
    getPullRequest: client.getPullRequest,
    getCommit: client.getCommit,
    cache: { checkedAt: null, entries: {} },
    now: '2026-11-30T00:00:00Z',
  });

  const byId = Object.fromEntries(result.entries.map((entry) => [entry.id, entry]));
  assert.equal(byId['ros2/launch#1002'].status, STATUS.MERGED);
  assert.equal(byId['ros2/launch#1002'].mergeCommit, '58e2a722aaaa');
  assert.equal(byId['ros2/rclcpp#3375'].status, STATUS.PENDING);
  assert.equal(byId['ros-perception/vision_opencv#571'].status, STATUS.CLOSED);
  assert.equal(byId['ros-controls/ros2_control_demos#1198'].status, STATUS.CLOSED);
  assert.equal(byId['a/b#9'].status, STATUS.NOT_COUNTED);
  assert.equal(byId[`${AUTHOR}/ros2_control#1`].status, STATUS.NOT_COUNTED);
  assert.equal(byId['linux/mm:fix'].status, STATUS.MERGED);
  assert.equal(result.failures.length, 0);
});

test('an API failure keeps the previous status and marks the record stale', async () => {
  const client = fixtureClient({
    pages: [[searchItem('a/b', 9, { state: 'open' })]],
    pulls: { 'ros2/launch#1002': new Error('API rate limit exceeded') },
  });

  const cache = {
    checkedAt: '2026-11-20T00:00:00Z',
    entries: {
      'ros2/launch#1002': {
        status: STATUS.PENDING,
        checkedAt: '2026-11-20T00:00:00Z',
        mergeCommit: null,
      },
    },
  };

  const result = await resolveContributions({
    registry: REGISTRY,
    author: AUTHOR,
    authorEmail: EMAIL,
    searchPullRequests: client.searchPullRequests,
    getPullRequest: client.getPullRequest,
    getCommit: client.getCommit,
    cache,
    now: '2026-11-30T00:00:00Z',
  });

  const launch = result.entries.find((entry) => entry.id === 'ros2/launch#1002');
  assert.equal(launch.status, STATUS.PENDING, 'the cached status survives the failure');
  assert.equal(launch.stale, true);
  assert.equal(launch.lastVerified, '2026-11-20T00:00:00Z');
  assert.match(launch.staleReason, /rate limit/);
  assert.ok(result.failures.includes('ros2/launch#1002'));
});

test('an inaccessible record with no cache is reported, not silently dropped', async () => {
  const client = fixtureClient({ pages: [[]] });

  const result = await resolveContributions({
    registry: { author: AUTHOR, records: [record('gone/page', 7)] },
    author: AUTHOR,
    searchPullRequests: client.searchPullRequests,
    getPullRequest: client.getPullRequest,
    getCommit: client.getCommit,
    cache: { entries: {} },
    now: '2026-11-30T00:00:00Z',
  });

  assert.equal(result.entries.length, 1);
  assert.equal(result.entries[0].status, STATUS.UNKNOWN);
  assert.equal(result.entries[0].stale, true);
  assert.equal(result.failures.length, 1);
});

// ---------------------------------------------------------------------------
// Rendering
// ---------------------------------------------------------------------------

test('the rendered block names only merged robotics upstream projects, once per project', () => {
  const entries = [
    { id: 'ros2/launch#1002', repo: 'ros2/launch', number: 1002, status: STATUS.MERGED, mergeCommit: '58e2a722aaaa', summary: 'Preserve CTest target identity in JUnit results' },
    { id: 'ros2/rclcpp#3368', repo: 'ros2/rclcpp', number: 3368, status: STATUS.MERGED, mergeCommit: '685402cf7e1b', summary: 'Emit executor execute tracepoint from shared entity paths' },
    { id: 'ros2/rclcpp#3375', repo: 'ros2/rclcpp', number: 3375, status: STATUS.PENDING, summary: 'Add a backlog test for the EventsCBGExecutor' },
    { id: 'ros-perception/vision_opencv#571', repo: 'ros-perception/vision_opencv', number: 571, status: STATUS.CLOSED, closedAt: '2026-10-21T00:00:00Z', summary: 'Fix cv_bridge CMake CMP0167 compatibility' },
    { id: 'SurveyController/surveycore-py#5', repo: 'SurveyController/surveycore-py', number: 5, status: STATUS.MERGED, mergeCommit: 'f73d1047d240', summary: 'Support multi-select replay' },
    { id: 'iovisor/bcc#5606', repo: 'iovisor/bcc', number: 5606, status: STATUS.MERGED, mergeCommit: 'abc123', summary: 'Docs change' },
    { id: 'linux/osnoise', kind: 'linux-patch', label: 'linux: tracing/osnoise', commit: '5f8554105545', mailUrl: 'https://patch.msgid.link/x', status: STATUS.MERGED, mergeCommit: '5f8554105545', summary: 'tracing fix' },
    { id: `${AUTHOR}/ros2_control#1`, repo: `${AUTHOR}/ros2_control`, number: 1, status: STATUS.NOT_COUNTED, reason: 'target repository belongs to the author' },
  ];

  const section = renderSection({ entries });

  assert.match(section, /已合入 2 个机器人相关上游项目/);
  assert.equal((section.match(/\[ROS 2\]\(https:\/\/github\.com\/ros2\)/g) || []).length, 1);
  assert.match(section, /\[Linux\]\(https:\/\/github\.com\/torvalds\/linux\)/);
  assert.doesNotMatch(section, /rclcpp|launch|surveycore|BCC|iovisor|待审|已关闭|不计入|merge_commit|58e2a722aaaa/);
  assert.equal(section.startsWith(MARKERS.start), true);
  assert.equal(section.endsWith(MARKERS.end), true);
});

test('replaceSection swaps only the marked block and keeps the rest of the README', () => {
  const readme = `# header\n\nintro\n\n${MARKERS.start}\nold\n${MARKERS.end}\n\nfooter\n`;
  const updated = replaceSection(readme, `${MARKERS.start}\nnew\n${MARKERS.end}`);
  assert.equal(updated, `# header\n\nintro\n\n${MARKERS.start}\nnew\n${MARKERS.end}\n\nfooter\n`);
});

test('replaceSection refuses a README without markers', () => {
  assert.throws(() => replaceSection('# no markers here\n', 'x'), /does not contain/);
});

test('summaries are bounded', () => {
  const long = 'a'.repeat(MAX_SUMMARY + 40);
  const bounded = boundSummary(long);
  assert.equal(bounded.length, MAX_SUMMARY);
  assert.equal(bounded.endsWith('...'), true);
  assert.equal(boundSummary('  spaced   out  '), 'spaced out');
  assert.equal(boundSummary(''), '');
});

test('the cached state keeps the evidence each status was decided on', async () => {
  const client = fixtureClient();
  const result = await resolveContributions({
    registry: REGISTRY,
    author: AUTHOR,
    authorEmail: EMAIL,
    searchPullRequests: client.searchPullRequests,
    getPullRequest: client.getPullRequest,
    getCommit: client.getCommit,
    cache: { entries: {} },
    now: '2026-11-30T00:00:00Z',
  });

  const state = stateFromResult(result);
  assert.equal(state.checkedAt, '2026-11-30T00:00:00Z');
  assert.equal(state.entries['ros2/launch#1002'].status, STATUS.MERGED);
  assert.equal(state.entries['ros2/launch#1002'].mergeCommit, '58e2a722aaaa');
  assert.equal(state.entries['ros2/launch#1002'].checkedAt, '2026-11-30T00:00:00Z');
});
