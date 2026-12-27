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

## 代表项目

### [det-embodied-rt](https://github.com/Quchaosheng/det-embodied-rt)

C++20 跨环境智能体执行运行时（CUA + RUA）：把上层提议的技能与后端的实际执行隔开，统一有界队列、期限、去重、取消确认、失败隔离和终态审计；旧 ACT/ORT 推理与 RTC 时间契约保留为可选执行后端。  
**验证与边界**：SkillRuntime 17 组 / 798 条 CHECK，ACT 路径 x86 CPU P50 51.7 ms / P99 56.1 ms；当前仅有确定性 fake backend 单测，未接真实模型、浏览器/桌面或机器人硬件。

### [workbench-mobile-home-robot](https://github.com/Quchaosheng/workbench-mobile-home-robot)

Workbench / VORA Home Robot — Robot-Use Agent 平台：模型根据观测和历史只提议下一步受限工具调用，`ToolRegistry` / `PolicyValidator` 决定是否允许执行，独立观测与验证器给出 `confirmed` / `refuted` / `insufficient_evidence`，模型不能自己宣告完成。  
**组成与边界**：Python 证据面（追加式事件库、世界模型、回放、看板）+ C++/ROS 2 执行面；三仓联动 RUA/CUA Console 已用 scripted provider 跑通，尚无实机闭环、真实模型成功率或真机证据。

### [RoboTraceOpt](https://github.com/Quchaosheng/RoboTraceOpt/tree/v3-causal-gate)

机器人 / 智能体跨层性能分析与诊断，当前主工作在 `v3-causal-gate` 分支。Agent 阶段 NDJSON 时间线按 `run_id` / `step_id` / `action_id` / `observation_id` 关联 `plan → validate → dispatch → execute → observe → verify`，缺失阶段明确标 `missing`、不补 0；保留旧 7 跳控制链的因果 DAG、来源门禁与 Perfetto 导出。  
**验证与边界**：40 项断言 / 9 组、Agent 时间线 CLI 11/11（格式 fixture）；真实 eBPF / PMU 加载与 Orin 采集未完成。

### [embodied-agent-runtime](https://github.com/Quchaosheng/embodied-agent-runtime)

受任务契约约束的 ROS 2 运行时：规则、模型输入和视觉触发器只能提交白名单固定工作流，不能直接发送 CAN 命令；包含 BehaviorTree.CPP 编排、嵌套 Action、SocketCAN 设备桥接、诊断与 SQLite 任务历史，X5 上已验证 UVC ArUco 与双 CANable 通信。  
**验证与边界**：11 packages；283 GoogleTest + 134 pytest；原生 X5/ARM64 运行已验证，执行器运动与硬件急停不在已验证范围。

### [quard-star-riscv64-net](https://github.com/Quchaosheng/quard-star-riscv64-net)

QEMU quard-star 机器上的 C 语言 RISC-V64 SMP 操作系统：7 个普通 hart 运行 SMP 内核，独立 FreeRTOS trusted hart 负责可信运行时；OpenSBI domain 配置 PMP 权限，VirtIO block/net、FatFs 与 TCP/IP 子集支撑完整 M8 QEMU/TAP 验收。  
**验证与边界**：PMP 双向访问拒绝由 QEMU fault probe 验证；真实芯片、DMA 隔离与物理时序未验证。

## 开源贡献

<!-- UPSTREAM:START -->
已合入 6 个机器人相关上游项目：

[ROS 2](https://github.com/ros2) · [Fast-DDS](https://github.com/eProsima/Fast-DDS) · [microduck](https://github.com/pollen-robotics/microduck) · [BehaviorTree.CPP](https://github.com/BehaviorTree/BehaviorTree.CPP) · [Linux](https://github.com/torvalds/linux) · [ros2_control](https://github.com/ros-controls/ros2_control)
<!-- UPSTREAM:END -->

## 技术笔记

- [quchaosheng.github.io](https://quchaosheng.github.io/) — Linux kernel、ROS 2、嵌入式系统与机器人系统的工程记录。
- 设计文档：[SkillRuntime 协议](https://github.com/Quchaosheng/det-embodied-rt/blob/main/docs/SKILL-PROTOCOL.md) · [Robot-Use Agent 架构](https://github.com/Quchaosheng/workbench-mobile-home-robot/blob/main/docs/architecture/robot-use-agent.md) · [Agent 阶段时间线](https://github.com/Quchaosheng/RoboTraceOpt/blob/v3-causal-gate/docs/AGENT-TRACE.md) · [RISC-V64 QEMU 边界](https://github.com/Quchaosheng/quard-star-riscv64-net/blob/main/docs/limitations.md)

<div align="center">
  <sub>Build the boundary. Trace the failure. Keep the evidence.</sub>
</div>
