<div align="center">
  <img src="assets/profile-banner.png" alt="渠超胜 Quchaosheng — C++ / Linux systems engineer building deterministic runtime for Robot-Use Agents" width="100%">

  <p>
    <a href="https://quchaosheng.github.io/"><img src="https://img.shields.io/badge/Website-quchaosheng.github.io-2E6549?style=flat-square" alt="个人网站"></a>
    <a href="https://quchaosheng.github.io/atom.xml"><img src="https://img.shields.io/badge/RSS-Subscribe-2E6549?style=flat-square&logo=rss&logoColor=white" alt="RSS"></a>
  </p>

  <p>
    <strong>C++ / Linux 系统软件工程师 · Robot-Use Agent 执行运行时</strong><br>
    模型负责提议，运行时负责边界：有界调度、期限、取消确认与可审计终态。
  </p>

  <p>
    <img src="https://img.shields.io/badge/C_%2F_C%2B%2B-00599C?style=for-the-badge&logo=cplusplus&logoColor=white" alt="C / C++">
    <img src="https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white" alt="Python">
    <img src="https://img.shields.io/badge/Linux-1F2937?style=for-the-badge&logo=linux&logoColor=FCC624" alt="Linux">
    <img src="https://img.shields.io/badge/ROS_2-22314E?style=for-the-badge&logo=ros&logoColor=white" alt="ROS 2">
    <img src="https://img.shields.io/badge/eBPF-334155?style=for-the-badge" alt="eBPF">
    <img src="https://img.shields.io/badge/RISC--V-283272?style=for-the-badge&logo=riscv&logoColor=white" alt="RISC-V">
  </p>
</div>

## 核心项目

三个库是同一条链路上的三层：Workbench 让模型提议动作并验证结果，det-embodied-rt 按期限、取消和去重规则执行动作请求，RoboTraceOpt 把一次执行拆成阶段时间线。本地 `apps/rua-console` 用真实进程把三者串起来跑通：

```text
Workbench RobotUseAgent ── SkillRequest ──▶ det SkillRuntime (C++ runner)
        │
        └── AgentTrace NDJSON ──▶ RoboTraceOpt rtopt_cli --agent-events
```

默认联调是事后回放；`mode=live` 时由 `SkillRuntimeGate` 在派发前真正过 C++ 运行时。

### [det-embodied-rt](https://github.com/Quchaosheng/det-embodied-rt)

给 CUA（浏览器/桌面操作）和 RUA（机器人技能）共用的 C++20 执行层。上层只提交 `SkillRequest`，具体动作由后端实现；运行时负责排队上限、单在途、期限与过期、同一 `request_id` 不重复执行、取消要等后端确认、失败后继续派发，以及保留终态记录和事件。旧的 ACT/ORT 推理和 RTC 时间契约还在，作为可选后端。

验证：SkillRuntime 17 组 / 798 条 CHECK（确定性 fake backend）；ACT 旧路径在 x86 CPU 上 P50 51.7 ms / P99 56.1 ms。

### [workbench-mobile-home-robot](https://github.com/Quchaosheng/workbench-mobile-home-robot)

Workbench（产品名 VORA Home Robot）管的是“模型说了不算”。模型看当前观测和历史，只能从受限工具里提一个下一步调用；`ToolRegistry` 和 `PolicyValidator` 决定能不能执行，完成与否由独立观测和验证器给出，结论只有 `confirmed`、`refuted`、`insufficient_evidence` 三种，其中“证据不足”不算通过。Python 侧是追加式事件库、世界模型、回放和看板；C++/ROS 2 侧是固定 BehaviorTree 编排和设备命令。

验证：`apps/rua-console` 用 scripted provider 和桌面场景跑通三仓联动（92 项 API / 产物检查），故障注入场景里模型自称完成也会被拦下；另有本地真实 Ollama（`qwen3:0.6b`）smoke，执行器与观测器仍是 fake。

### [RoboTraceOpt](https://github.com/Quchaosheng/RoboTraceOpt/tree/v3-causal-gate)

把一次 Agent 执行拆开，回答“时间花在哪一段”。Agent 阶段从 NDJSON 读 `plan / validate / dispatch / execute / observe / verify` 的阶段边界，用 `run_id`、`step_id`、`action_id`、`observation_id` 对齐；缺哪个阶段就标 `missing`，不补零，只对真实出现的边界算耗时。旧的 7 跳控制链、因果 DAG 和证据门禁保留，证据不全时返回 `InsufficientEvidence`，不硬给根因。

验证：40 项断言 / 9 组通过；Agent 阶段 CLI 自检 11/11（格式 fixture）。

> **当前边界**：上述数据来自单元测试、确定性 fake backend、格式 fixture 与 x86 CPU 基准；真实的模型闭环、eBPF/PMU 采集、浏览器/桌面和机器人硬件尚未接入。

## 其他项目

- [embodied-agent-runtime](https://github.com/Quchaosheng/embodied-agent-runtime) — ROS 2 任务运行时：固定 BehaviorTree 流程 + SocketCAN 设备桥。
- [quard-star-riscv64-net](https://github.com/Quchaosheng/quard-star-riscv64-net) — QEMU 上的 RISC-V64 SMP 系统，7+1 hart + OpenSBI PMP 隔离。
- [robot-runtime-assurance](https://github.com/Quchaosheng/robot-runtime-assurance) — 黑盒运行时验收：故障注入 + `confirmed` / `refuted` / `insufficient_evidence` 三态证据包。
- [ros2-control-vcan-motor-demo](https://github.com/Quchaosheng/ros2-control-vcan-motor-demo) — `ros2_control` 经 SocketCAN 驱动双虚拟电机，7 类 CAN 故障注入。
- [ros2-apriltag-docking-demo](https://github.com/Quchaosheng/ros2-apriltag-docking-demo) — Gazebo 中的 AprilTag 停靠流程，含 6 道准入 Guard。

## 开源贡献

<!-- UPSTREAM:START -->
已合入 6 个机器人相关上游项目：

[ROS 2](https://github.com/ros2) · [Fast-DDS](https://github.com/eProsima/Fast-DDS) · [microduck](https://github.com/pollen-robotics/microduck) · [BehaviorTree.CPP](https://github.com/BehaviorTree/BehaviorTree.CPP) · [Linux](https://github.com/torvalds/linux) · [ros2_control](https://github.com/ros-controls/ros2_control)
<!-- UPSTREAM:END -->

已合入的代表性 PR：

- **Linux mainline** — [tracing/osnoise: Don't start a kthread in timerlat user-space mode](https://git.kernel.org/pub/scm/linux/kernel/git/torvalds/linux.git/commit/?id=5f855410554564ca05903979e6dab96e754d8773)：timerlat 用户态模式不再多起一个 kthread
- [ros-controls/ros2_control#3714](https://github.com/ros-controls/ros2_control/pull/3714) — `--unload-on-kill` 在清理前忽略第二次 SIGINT
- [ros2/rmw_zenoh#1074](https://github.com/ros2/rmw_zenoh/pull/1074) — 订阅消息原地反序列化
- [eProsima/Fast-DDS#6559](https://github.com/eProsima/Fast-DDS/pull/6559) — 打开健康共享内存端口时避免 333 ms 等待
- [ros2/rclcpp#3368](https://github.com/ros2/rclcpp/pull/3368) — 共享实体路径也发出 executor execute tracepoint
- [sched-ext/scx#4107](https://github.com/sched-ext/scx/pull/4107) — 无 NUMA 内核上跳过 task mempolicy 查找
- [pollen-robotics/microduck#432](https://github.com/pollen-robotics/microduck/pull/432) — mediad 按机器人时钟给帧打时间戳

## 技术笔记

- [quchaosheng.github.io](https://quchaosheng.github.io/) — Linux kernel、ROS 2、嵌入式系统与机器人系统的工程记录。
- 设计文档：[SkillRuntime 协议](https://github.com/Quchaosheng/det-embodied-rt/blob/main/docs/SKILL-PROTOCOL.md) · [Robot-Use Agent 架构](https://github.com/Quchaosheng/workbench-mobile-home-robot/blob/main/docs/architecture/robot-use-agent.md) · [Agent 阶段时间线](https://github.com/Quchaosheng/RoboTraceOpt/blob/v3-causal-gate/docs/AGENT-TRACE.md) · [RISC-V64 QEMU 边界](https://github.com/Quchaosheng/quard-star-riscv64-net/blob/main/docs/limitations.md)

<div align="center">
  <sub>Build the boundary. Trace the failure. Keep the evidence.</sub>
</div>
