<div align="center">
  <img src="assets/profile-banner.png" alt="渠超胜 Quchaosheng — C++ / Linux systems engineer building deterministic edge inference runtimes for embodied robots" width="100%">

  <p>
    <a href="https://quchaosheng.github.io/"><img src="https://img.shields.io/badge/Website-quchaosheng.github.io-2E6549?style=flat-square" alt="个人网站"></a>
    <a href="https://quchaosheng.github.io/atom.xml"><img src="https://img.shields.io/badge/RSS-Subscribe-2E6549?style=flat-square&logo=rss&logoColor=white" alt="RSS"></a>
  </p>

  <p>
    <strong>C++ / Linux 系统软件工程师 · 机器人端侧推理运行时</strong><br>
    把低频 ACT 策略推理接进 1 kHz 控制；让动作按时可用，让故障有据可查。
  </p>

  <p>
    <img src="https://img.shields.io/badge/C_%2F_C%2B%2B-00599C?style=for-the-badge&logo=cplusplus&logoColor=white" alt="C / C++">
    <img src="https://img.shields.io/badge/Linux-1F2937?style=for-the-badge&logo=linux&logoColor=FCC624" alt="Linux">
    <img src="https://img.shields.io/badge/ROS_2-22314E?style=for-the-badge&logo=ros&logoColor=white" alt="ROS 2">
    <img src="https://img.shields.io/badge/ONNX_Runtime-1F6FEB?style=for-the-badge" alt="ONNX Runtime">
    <img src="https://img.shields.io/badge/eBPF-334155?style=for-the-badge" alt="eBPF">
    <img src="https://img.shields.io/badge/RISC--V-283272?style=for-the-badge&logo=riscv&logoColor=white" alt="RISC-V">
  </p>
</div>

## 代表项目

<p align="center">
  <a href="https://github.com/Quchaosheng/embodied-agent-runtime"><img src="assets/demo-x5-live.png" width="48%" alt="Embodied Agent Runtime — X5 live camera input"></a>
  <a href="https://github.com/Quchaosheng/quard-star-riscv64-net"><img src="assets/demo-quard-qemu.png" width="48%" alt="quard-star-riscv64-net — QEMU M8 acceptance evidence"></a>
</p>

- **[det-embodied-rt](https://github.com/Quchaosheng/det-embodied-rt)** — 端侧推理运行时：把 ACT 100×14 策略推理接进 1 kHz 控制，按应用时刻选步、过期块拒收、超时 fail-closed。  
  <sub>x86 CPU 实测 P50 51.7 ms / P99 56.1 ms · C++ ORT parity ≤ 7.5e-7 · TensorRT/Orin 路径尚未上板</sub>
- **[workbench-mobile-home-robot](https://github.com/Quchaosheng/workbench-mobile-home-robot)** — 证据优先的移动家庭机器人任务运行时：约束动作边界、记录可回放事件，验证证据不足时 fail-closed。  
  <sub>Python · C · ANTLR</sub>
- **[RoboTraceOpt](https://github.com/Quchaosheng/RoboTraceOpt)** — 跨层 tracing 与证据门禁：关联 ROS 2 / Linux / CAN 证据，证据不足时返回 `InsufficientEvidence`，不猜根因。  
  <sub><a href="https://github.com/Quchaosheng/RoboTraceOpt/tree/v3-causal-gate">v3-causal-gate</a>：C++20/eBPF 原型 · 7 跳因果 DAG · P99.99 次序门禁 · 真实 eBPF/PMU 采集未实测</sub>
- **[embodied-agent-runtime](https://github.com/Quchaosheng/embodied-agent-runtime)** — 确定性 ROS 2 任务运行时：固定工作流、截止时间、不可绕过的取消与设备 ACK。  
  <sub>C++17 · BehaviorTree.CPP · SocketCAN · 11 packages / 123 GoogleTest + 27 pytest</sub>
- **[quard-star-riscv64-net](https://github.com/Quchaosheng/quard-star-riscv64-net)** — RISC-V64 7-hart SMP 内核 + 独立 FreeRTOS trusted hart；OpenSBI domain/PMP 双向隔离由 fault probe 验证。  
  <sub>C · OpenSBI · RISC-V · QEMU</sub>

[全部项目与验证记录 →](https://quchaosheng.github.io/projects/)

## 开源贡献

<!-- UPSTREAM:START -->
已合入 6 个机器人相关上游项目：

[ROS 2](https://github.com/ros2) · [Fast-DDS](https://github.com/eProsima/Fast-DDS) · [microduck](https://github.com/pollen-robotics/microduck) · [BehaviorTree.CPP](https://github.com/BehaviorTree/BehaviorTree.CPP) · [Linux](https://github.com/torvalds/linux) · [ros2_control](https://github.com/ros-controls/ros2_control)
<!-- UPSTREAM:END -->

## 技术笔记

- [quchaosheng.github.io](https://quchaosheng.github.io/) — Linux kernel、ROS 2、嵌入式系统与机器人系统的工程记录。
- 设计文档：[动作时间契约](https://github.com/Quchaosheng/det-embodied-rt/blob/main/docs/ACTION-CONTRACT.md) · [ACT 后端实测](https://github.com/Quchaosheng/det-embodied-rt/blob/main/docs/ACT-BACKEND.md) · [RoboTraceOpt v3](https://github.com/Quchaosheng/RoboTraceOpt/blob/v3-causal-gate/docs/DESIGN.md) · [RISC-V64 架构](https://github.com/Quchaosheng/quard-star-riscv64-net#system-architecture)

<div align="center">
  <sub>Build the boundary. Trace the failure. Keep the evidence.</sub>
</div>
