#!/usr/bin/env node
'use strict';

// Verifies the curated upstream-contribution registry and renders it into the
// profile README. Read-only: it never writes to an upstream repository.
//
// Rules this file exists to enforce:
//
//   * A pull request only counts when it was authored by the registry author,
//     targets a repository the author does not own, and was not merged by the
//     author. A fork, a local branch, or a self-merged fork pull request is not
//     accepted upstream work.
//   * Merged, pending and closed-unmerged are three different things, and are
//     rendered separately with source links.
//   * Linux submissions are mailing-list/mainline commit evidence, never an
//     assumed GitHub pull request.
//   * An API failure does not erase a record: the previous status is kept and
//     marked stale, with the time it was last verified.
//
// The network is reached through an injected client so every rule above can be
// tested without touching GitHub.

const fs = require('node:fs');
const path = require('node:path');

const MARKERS = Object.freeze({
  start: '<!-- UPSTREAM:START -->',
  end: '<!-- UPSTREAM:END -->',
});

const STATUS = Object.freeze({
  MERGED: 'merged',
  PENDING: 'pending',
  CLOSED: 'closed',
  NOT_COUNTED: 'not-counted',
  UNKNOWN: 'unknown',
});

const GROUPS = [
  { status: STATUS.MERGED, label: '已合入上游' },
  { status: STATUS.PENDING, label: '待审（未合并）' },
  { status: STATUS.CLOSED, label: '已关闭未合入' },
];

const MAX_SUMMARY = 110;
const SEARCH_PER_PAGE = 100;
const SEARCH_MAX_PAGES = 20;

// The public profile is a robotics/systems portfolio. Other accepted upstream
// work stays in the registry and state for auditing, but is not published here.
// Linux is kept for the real-time/tracing work that underpins the runtime story.
const PROFILE_UPSTREAM_OWNERS = new Set([
  'ros2',
  'ros-controls',
  'behaviortree',
  'moveit',
  'pollen-robotics',
  'eprosima',
  'ros-perception',
  'ros-planning',
  'ros-drivers',
]);
const PROFILE_UPSTREAM_REPOS = new Set(['torvalds/linux']);

// ---------------------------------------------------------------------------
// Pure helpers
// ---------------------------------------------------------------------------

function ownerOf(fullName) {
  return String(fullName || '').split('/')[0].toLowerCase();
}

function repoFromApiUrl(url) {
  const match = /\/repos\/([^/]+\/[^/]+)$/.exec(String(url || ''));
  return match ? match[1] : null;
}

function boundSummary(text) {
  const summary = String(text || '').replace(/\s+/g, ' ').trim();
  if (!summary) return '';
  return summary.length <= MAX_SUMMARY
    ? summary
    : `${summary.slice(0, MAX_SUMMARY - 3).trimEnd()}...`;
}

function shortSha(sha) {
  return typeof sha === 'string' ? sha.slice(0, 12) : '';
}

function classifyPullRequest(record, pull, author) {
  const base = { id: record.id, repo: record.repo, number: record.number };

  if (!pull || typeof pull !== 'object') {
    return { ...base, status: STATUS.UNKNOWN, reason: 'no pull request data' };
  }

  const login = pull.user && pull.user.login;
  if (login !== author) {
    return {
      ...base,
      status: STATUS.NOT_COUNTED,
      reason: `authored by ${login || 'an unknown account'}, not by ${author}`,
    };
  }

  const baseFullName = pull.base && pull.base.repo && pull.base.repo.full_name;
  if (!baseFullName) {
    return {
      ...base,
      status: STATUS.NOT_COUNTED,
      reason: 'the target repository is inaccessible, so ownership cannot be verified',
    };
  }
  if (ownerOf(baseFullName) === String(author).toLowerCase()) {
    return {
      ...base,
      status: STATUS.NOT_COUNTED,
      reason: `target repository ${baseFullName} belongs to the author; a fork pull request is not accepted upstream work`,
    };
  }

  if (pull.merged_at) {
    const mergedBy = pull.merged_by && pull.merged_by.login;
    if (mergedBy && String(mergedBy).toLowerCase() === String(author).toLowerCase()) {
      return {
        ...base,
        status: STATUS.NOT_COUNTED,
        reason: 'merged by the author, not by an upstream maintainer',
      };
    }
    return {
      ...base,
      status: STATUS.MERGED,
      mergedAt: pull.merged_at,
      mergeCommit: pull.merge_commit_sha || null,
      mergedBy: mergedBy || null,
    };
  }

  if (pull.state === 'open') {
    return { ...base, status: STATUS.PENDING, createdAt: pull.created_at || null };
  }
  if (pull.state === 'closed') {
    return { ...base, status: STATUS.CLOSED, closedAt: pull.closed_at || null };
  }

  return { ...base, status: STATUS.UNKNOWN, reason: `unexpected pull request state ${pull.state}` };
}

function classifyMainlineCommit(record, commit, authorEmail) {
  const base = {
    id: record.id,
    kind: 'linux-patch',
    label: record.label || record.id,
    identifier: record.identifier || null,
    mailUrl: record.mailUrl || null,
  };

  if (!commit) {
    return { ...base, status: STATUS.UNKNOWN, reason: 'no commit data' };
  }

  const email = commit.commit && commit.commit.author && commit.commit.author.email;
  const allowedEmails = (Array.isArray(authorEmail) ? authorEmail : [authorEmail])
    .filter(Boolean)
    .map((value) => String(value).toLowerCase());
  if (email && allowedEmails.length && !allowedEmails.includes(email.toLowerCase())) {
    return {
      ...base,
      status: STATUS.NOT_COUNTED,
      reason: `mainline commit author is ${email}, not ${allowedEmails.join(' / ')}`,
    };
  }

  return {
    ...base,
    status: STATUS.MERGED,
    mergedAt: (commit.commit && commit.commit.author && commit.commit.author.date) || null,
    mergeCommit: commit.sha || record.commit || null,
    mergedBy: commit.commit && commit.commit.author && commit.commit.author.name,
  };
}

// ---------------------------------------------------------------------------
// Discovery and resolution
// ---------------------------------------------------------------------------

async function discoverAuthoredPullRequests(
  { searchPullRequests, author, perPage = SEARCH_PER_PAGE, maxPages = SEARCH_MAX_PAGES } = {},
) {
  const found = new Map();
  let filtered = 0;
  let pages = 0;

  for (let page = 1; page <= maxPages; page += 1) {
    const items = await searchPullRequests({ author, page, perPage });
    pages = page;
    if (!Array.isArray(items) || items.length === 0) break;

    for (const item of items) {
      const login = item.user && item.user.login;
      // Defence in depth: the search query already restricts the author, but a
      // result that is not authored by the account is dropped rather than
      // rendered as its contribution.
      if (login !== author) {
        filtered += 1;
        continue;
      }
      const repo = repoFromApiUrl(item.repository_url);
      if (!repo) continue;
      const owner = ownerOf(repo);
      if (owner === String(author).toLowerCase()) continue;
      found.set(`${repo}#${item.number}`, {
        repo,
        number: item.number,
        user: { login },
        state: item.state,
        merged_at: item.pull_request && item.pull_request.merged_at,
        html_url: item.html_url,
        created_at: item.created_at,
        closed_at: item.closed_at,
        title: item.title,
      });
    }

    if (items.length < perPage) break;
  }

  return { found, filtered, pages };
}

function staleFromCache(record, cache, error, now) {
  const previous = cache && cache.entries && cache.entries[record.id];
  const reason = error && error.message ? error.message : String(error || 'unknown error');
  if (previous && previous.status) {
    return {
      ...previous,
      id: record.id,
      repo: record.repo,
      number: record.number,
      stale: true,
      staleReason: reason,
      lastVerified: previous.checkedAt || null,
    };
  }
  return {
    id: record.id,
    repo: record.repo,
    number: record.number,
    status: STATUS.UNKNOWN,
    stale: true,
    staleReason: reason,
    lastVerified: null,
  };
}

async function resolveContributions({
  registry,
  author,
  searchPullRequests,
  getPullRequest,
  getCommit,
  cache,
  now,
  authorEmail,
  log = () => {},
}) {
  const checkedAt = now;
  const discovery = await discoverAuthoredPullRequests({ searchPullRequests, author });
  log(`discovered ${discovery.found.size} pull requests over ${discovery.pages} page(s)`);
  if (discovery.filtered > 0) {
    log(`dropped ${discovery.filtered} result(s) not authored by ${author}`);
  }

  const entries = [];
  const failures = [];

  // Record resolution re-reads each pull request: the discovery pass proves
  // pagination and author filtering, but the search index carries neither the
  // base repository nor the merging account, and those are what decide whether
  // a pull request counts.
  log(`resolving ${(registry.records || []).length} curated record(s)`);

  for (const record of registry.records || []) {
    try {
      if (record.kind === 'linux-patch') {
        if (!record.commit) {
          entries.push({
            id: record.id,
            status: STATUS.UNKNOWN,
            kind: 'linux-patch',
            reason: 'no mainline commit recorded, so there is no evidence to verify',
          });
          continue;
        }
        const commit = await getCommit('torvalds/linux', record.commit);
        entries.push(classifyMainlineCommit(record, commit, authorEmail));
        continue;
      }

      // The search result is an index entry, not evidence: it carries no base
      // repository, and ownership of the target repository is precisely the
      // rule that decides whether a pull request counts. Fetch the
      // authoritative object for every record that is reachable.
      const pull = await getPullRequest(record.repo, record.number);

      entries.push({ ...classifyPullRequest(record, pull, author), summary: boundSummary(record.summary) });
    } catch (error) {
      failures.push(record.id);
      entries.push({
        ...staleFromCache(record, cache, error, checkedAt),
        summary: boundSummary(record.summary),
      });
    }
  }

  return {
    checkedAt,
    entries,
    failures,
    discovery: { pages: discovery.pages, discovered: discovery.found.size, filtered: discovery.filtered },
  };
}

// ---------------------------------------------------------------------------
// Rendering
// ---------------------------------------------------------------------------

function sourceLink(entry) {
  if (entry.kind === 'linux-patch') {
    return entry.mailUrl ? `[${entry.label || entry.id}](${entry.mailUrl})` : `\`${entry.id}\``;
  }
  const repo = entry.repo || entry.id.split('#')[0];
  const number = entry.number || entry.id.split('#')[1];
  return `[${repo} #${number}](https://github.com/${repo}/pull/${number})`;
}

function renderEntry(entry) {
  const parts = [`- ${sourceLink(entry)}`];
  const summary = entry.summary || entry.reason || '';
  if (summary) parts.push(` — ${summary}`);

  if (entry.status === STATUS.MERGED && entry.mergeCommit) {
    parts.push(`（合入提交 \`${shortSha(entry.mergeCommit)}\`）`);
  } else if (entry.status === STATUS.CLOSED && entry.closedAt) {
    parts.push(`（${String(entry.closedAt).slice(0, 10)} 关闭，未合入）`);
  } else if (entry.status === STATUS.NOT_COUNTED || entry.status === STATUS.UNKNOWN) {
    if (entry.reason) parts.push(`（${entry.reason}）`);
  }
  if (entry.stale) {
    parts.push(`⚠️ 状态过期，最后核对 ${entry.lastVerified || '未知'}`);
  }
  return parts.join('');
}

function sortEntries(a, b) {
  const time = (entry) => String(entry.mergedAt || entry.createdAt || entry.closedAt || '');
  return time(b).localeCompare(time(a));
}

function upstreamProject(entry) {
  const repo = entry.kind === 'linux-patch'
    ? 'torvalds/linux'
    : entry.repo || String(entry.id).split('#')[0];
  const [owner, name] = repo.split('/');
  // The ROS 2 repositories belong to one upstream project in the profile view.
  if (owner === 'ros2') {
    return { key: 'ros2', label: 'ROS 2', url: 'https://github.com/ros2', repo };
  }
  if (repo === 'torvalds/linux') {
    return { key: repo, label: 'Linux', url: 'https://github.com/torvalds/linux', repo };
  }
  return { key: repo.toLowerCase(), label: name || repo, url: `https://github.com/${repo}`, repo };
}

function isProfileUpstream(project) {
  const [owner] = project.repo.toLowerCase().split('/');
  return PROFILE_UPSTREAM_OWNERS.has(owner) || PROFILE_UPSTREAM_REPOS.has(project.repo.toLowerCase());
}

function renderSection({ entries }) {
  // Pending and closed records stay in the registry/state for verification,
  // but the public profile only names robotics-related projects with merged work.
  const projects = new Map();
  for (const entry of entries) {
    if (entry.status !== STATUS.MERGED) continue;
    const project = upstreamProject(entry);
    if (!isProfileUpstream(project)) continue;
    const current = projects.get(project.key);
    if (current) current.count += 1;
    else projects.set(project.key, { ...project, count: 1 });
  }
  const ordered = [...projects.values()].sort(
    (a, b) => b.count - a.count || a.label.localeCompare(b.label),
  );

  const lines = [MARKERS.start];
  if (ordered.length === 0) {
    lines.push('暂无已合入的机器人相关上游项目');
  } else {
    lines.push(`已合入 ${ordered.length} 个机器人相关上游项目：`);
    lines.push('');
    lines.push(ordered.map((project) => `[${project.label}](${project.url})`).join(' · '));
  }
  lines.push(MARKERS.end);
  return lines.join('\n');
}

function replaceSection(readme, section) {
  const start = readme.indexOf(MARKERS.start);
  const end = readme.indexOf(MARKERS.end);
  if (start === -1 || end === -1 || end < start) {
    throw new Error(`README.md does not contain ${MARKERS.start} / ${MARKERS.end}`);
  }
  return `${readme.slice(0, start)}${section}${readme.slice(end + MARKERS.end.length)}`;
}

function stateFromResult(result) {
  const entries = {};
  for (const entry of result.entries) {
    entries[entry.id] = {
      status: entry.status,
      mergedAt: entry.mergedAt || null,
      mergeCommit: entry.mergeCommit || null,
      mergedBy: entry.mergedBy || null,
      closedAt: entry.closedAt || null,
      createdAt: entry.createdAt || null,
      checkedAt: entry.stale ? entry.lastVerified : result.checkedAt,
    };
  }
  return { checkedAt: result.checkedAt, entries };
}

// ---------------------------------------------------------------------------
// HTTP client
// ---------------------------------------------------------------------------

function createGitHubClient({ token, fetchImpl = globalThis.fetch, apiBase = 'https://api.github.com' } = {}) {
  if (typeof fetchImpl !== 'function') throw new Error('no fetch implementation available');

  async function request(urlPath) {
    const response = await fetchImpl(`${apiBase}${urlPath}`, {
      headers: {
        accept: 'application/vnd.github+json',
        'user-agent': 'quchaosheng-profile-upstream-registry',
        ...(token ? { authorization: `Bearer ${token}` } : {}),
      },
    });
    if (!response.ok) {
      const error = new Error(`${urlPath} failed: ${response.status} ${response.statusText || ''}`.trim());
      error.status = response.status;
      throw error;
    }
    return response.json();
  }

  return {
    async searchPullRequests({ author, page, perPage }) {
      const query = encodeURIComponent(`author:${author} type:pr`);
      const body = await request(`/search/issues?q=${query}&sort=created&order=desc&per_page=${perPage}&page=${page}`);
      return body.items || [];
    },
    getPullRequest(repo, number) {
      return request(`/repos/${repo}/pulls/${number}`);
    },
    async getCommit(repo, sha) {
      return request(`/repos/${repo}/commits/${sha}`);
    },
  };
}

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------

function readJson(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT' && fallback !== undefined) return fallback;
    throw error;
  }
}

async function main({ argv = process.argv.slice(2), env = process.env, cwd = process.cwd(), fetchImpl, log = console.log } = {}) {
  const root = path.resolve(__dirname, '..');
  const registryPath = path.join(root, '.github/upstream-contributions.json');
  const statePath = path.join(root, '.github/upstream-contributions-state.json');
  const readmePath = path.join(root, 'README.md');

  const registry = readJson(registryPath);
  const cache = readJson(statePath, { checkedAt: null, entries: {} });
  const client = createGitHubClient({
    token: env.GITHUB_TOKEN || env.GH_TOKEN,
    fetchImpl,
  });

  const result = await resolveContributions({
    registry,
    author: registry.author,
    authorEmail: registry.authorEmails || registry.authorEmail,
    cache,
    now: new Date().toISOString().replace(/\.\d{3}Z$/, 'Z'),
    searchPullRequests: client.searchPullRequests,
    getPullRequest: client.getPullRequest,
    getCommit: client.getCommit,
    log,
  });

  const section = renderSection({
    entries: result.entries,
    checkedAt: result.checkedAt,
    author: registry.author,
    staleCount: result.failures.length,
  });

  if (argv.includes('--check')) {
    log(section);
    return { result, section, written: false };
  }

  const readme = fs.readFileSync(readmePath, 'utf8');
  const updated = replaceSection(readme, section);
  if (updated !== readme) fs.writeFileSync(readmePath, updated);
  fs.writeFileSync(statePath, `${JSON.stringify(stateFromResult(result), null, 2)}\n`);

  const counts = GROUPS.map((group) => `${group.label}=${result.entries.filter((entry) => entry.status === group.status).length}`);
  log(`verified ${result.entries.length} record(s): ${counts.join(', ')}; stale=${result.failures.length}`);
  if (result.failures.length > 0) log(`stale records kept from cache: ${result.failures.join(', ')}`);

  return { result, section, written: updated !== readme };
}

module.exports = {
  MARKERS,
  STATUS,
  GROUPS,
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
  createGitHubClient,
  main,
};

if (require.main === module) {
  main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
