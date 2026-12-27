<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/profile-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="assets/profile-light.png">
    <img src="assets/profile-light.png" alt="渠超胜 Quchaosheng — C++ / Linux systems engineer building deterministic edge inference runtimes for embodied robots" width="100%">
  </picture>

  <p>
    <a href="https://quchaosheng.github.io/"><img src="https://img.shields.io/badge/Website-quchaosheng.github.io-2E6549?style=flat-square" alt="个人网站"></a>
    <a href="https://quchaosheng.github.io/atom.xml"><img src="https://img.shields.io/badge/RSS-Subscribe-2E6549?style=flat-square&logo=rss&logoColor=white" alt="RSS"></a>
  </p>
</div>

C++ / Linux 系统软件工程师，专注机器人端侧推理运行时与系统性能。把低频策略推理和 1 kHz 控制放进同一套时间契约，并用跨层证据定位故障。

**动作按时可用 · 异常有据可查 · 系统边界可验证。** 未在板端或真机验证的路径，会明确标注。

## 代表项目 <sub>SELECTED WORK</sub>

### [det-embodied-rt](https://github.com/Quchaosheng/det-embodied-rt) <sub>EDGE INFERENCE RUNTIME</sub>

把低频 ACT/VLA 策略推理接到 1 kHz 控制，并用同一套时间契约约束每一步：按实际应用时刻选步、过期动作块整块拒收、超时 fail-closed。  
**x86 CPU 实测**：P50 51.7 ms / P99 56.1 ms · C++ ORT parity `max_abs ≤ 7.5e-7` · 5 s live 有效动作 98.4–99.1%。  
`C++20` · `ONNX Runtime` · `ACT 100×14` · TensorRT/Orin 路径代码就绪，尚未上板

### [workbench-mobile-home-robot](https://github.com/Quchaosheng/workbench-mobile-home-robot) <sub>MOBILE ROBOT RUNTIME</sub>

面向移动家庭机器人的证据优先任务运行时：约束动作边界、记录可回放事件，并在验证证据不足时 fail-closed。  
`Python` · `C` · `ANTLR`

### [RoboTraceOpt](https://github.com/Quchaosheng/RoboTraceOpt) <sub>CROSS-LAYER TRACING</sub>

关联 RuntimeEvent、ROS 2 tracing 与 Linux 证据，构建可审计的因果诊断和受约束配置优化；证据不足时返回 `InsufficientEvidence`，不硬给根因。  
[`v3-causal-gate`](https://github.com/Quchaosheng/RoboTraceOpt/tree/v3-causal-gate) 是 C++20/eBPF 原型：7 跳因果 DAG、乱序重排、P99.99 次序统计量门禁；真实 eBPF/PMU 采集需更高权限，尚未实测。  
`ROS 2` · `Linux tracing` · `eBPF` · `C++20`

### [embodied-agent-runtime](https://github.com/Quchaosheng/embodied-agent-runtime) <sub>ROS 2 TASK RUNTIME</sub>

面向 ROS 2 的确定性任务运行时：固定工作流、嵌套 Action、截止时间，以及不可绕过的取消与设备 ACK 语义；11 个包，123 个 GoogleTest + 27 个 pytest。  
`ROS 2 Jazzy` · `C++17` · `BehaviorTree.CPP` · `SocketCAN` · `gRPC` · `SQLite`

### [quard-star-riscv64-net](https://github.com/Quchaosheng/quard-star-riscv64-net) <sub>RISC-V SYSTEMS</sub>

7-hart SMP 内核 + 独立 FreeRTOS trusted hart；覆盖 Sv39、VirtIO、文件系统与自研 TCP/IP 链路，并用自制 fault probe 验证 OpenSBI domain/PMP 的双向访问拒绝。  
`C` · `RISC-V` · `OpenSBI` · `FreeRTOS` · `QEMU`

## 上游开源 <sub>OPEN SOURCE</sub>

由只读工作流每周复核；只计入维护者合入的上游改动，Linux 以主线提交为准。

<!-- UPSTREAM:START -->
<sub>最近核对 2026-12-21T09:09:49Z · 只读同步</sub>

<details>
<summary><strong>已合入 18 · 待审 19 · 已关闭 9</strong> — 展开明细</summary>

**已合入上游（18）**

- [BehaviorTree/BehaviorTree.CPP #1297](https://github.com/BehaviorTree/BehaviorTree.CPP/pull/1297) — minicoro: suppress the MSVC padding warning for _mco_fiber（合入提交 `ddb041af0230`）
- [pollen-robotics/microduck #432](https://github.com/pollen-robotics/microduck/pull/432) — mediad: date frames on the robot clock（合入提交 `1f24c194a727`）
- [ros-controls/ros2_control #3714](https://github.com/ros-controls/ros2_control/pull/3714) — Make --unload-on-kill ignore a second SIGINT before cleanup（合入提交 `2bf8c212f7a3`）
- [BehaviorTree/BehaviorTree.CPP #1289](https://github.com/BehaviorTree/BehaviorTree.CPP/pull/1289) — Roll back a rejected XML load as a whole, and keep Tree's destructor from throwing（合入提交 `0ffae1c27067`）
- [SurveyController/surveycore-py #5](https://github.com/SurveyController/surveycore-py/pull/5) — feat(reverse-fill): 支持多选题逐字回放（合入提交 `f73d1047d240`）
- [eProsima/Fast-DDS #6559](https://github.com/eProsima/Fast-DDS/pull/6559) — Avoid a 333 ms wait when opening a healthy shared memory port（合入提交 `b9e087308b4e`）
- [ros2/rclcpp #3368](https://github.com/ros2/rclcpp/pull/3368) — Emit executor execute tracepoint from shared entity paths（合入提交 `685402cf7e1b`）
- [ros2/rmw_zenoh #1074](https://github.com/ros2/rmw_zenoh/pull/1074) — Deserialize subscription payloads in place（合入提交 `678931f89c33`）
- [eProsima/Fast-DDS #6558](https://github.com/eProsima/Fast-DDS/pull/6558) — Fix UDP send timeout for durations of one second or longer（合入提交 `0ad990cd56c5`）
- [eProsima/Fast-DDS #6557](https://github.com/eProsima/Fast-DDS/pull/6557) — Fix a race that lets the payload pool registry hand out a null pool（合入提交 `e48948e1e91e`）
- [torvalds/linux — tracing/osnoise: Don't start a kthread in timerlat user-space mode](https://patch.msgid.link/20261014081034.12702-1-chaosheng.qu.linux@gmail.com) — tracing/osnoise: Don't start a kthread in timerlat user-space mode（合入提交 `5f8554105545`）
- [ros2/launch #1002](https://github.com/ros2/launch/pull/1002) — Preserve CTest target identity in JUnit results（合入提交 `58e2a722bed3`）
- [ros2/launch #1004](https://github.com/ros2/launch/pull/1004) — Reject invalid executable boolean attributes（合入提交 `0b242cab44a5`）
- [pollen-robotics/microduck #321](https://github.com/pollen-robotics/microduck/pull/321) — duck-sim: escape the updater TOML's backticks, and lint the script in CI（合入提交 `e5bd7ae7c72f`）
- `torvalds/linux: sched/doc: add a preemption model overview` — sched/doc: add a preemption model overview（合入提交 `80c2913d0a06`）
- [pollen-robotics/microduck #295](https://github.com/pollen-robotics/microduck/pull/295) — duck-control: the shutdown mask clears input-voltage, and the span says which rail（合入提交 `b2c07766f21e`）
- [ros2/launch #1003](https://github.com/ros2/launch/pull/1003) — Reject invalid GroupAction boolean attributes（合入提交 `8ce45a8526ee`）
- [ros-controls/ros2_control #3619](https://github.com/ros-controls/ros2_control/pull/3619) — Fix data race in overrun warning parameter（合入提交 `17e2c1a85452`）

**待审（未合并）（19）**

- [ros-controls/ros2_control #3831](https://github.com/ros-controls/ros2_control/pull/3831) — test_spawner_unspawner: synchronise on the spawner, not on /proc
- [pollen-robotics/microduck #622](https://github.com/pollen-robotics/microduck/pull/622) — autod: don't brace a seated duck for backing
- [iovisor/bcc #5606](https://github.com/iovisor/bcc/pull/5606) — SECURITY.md: add a private reporting path
- [moveit/moveit2 #3989](https://github.com/moveit/moveit2/pull/3989) — moveit_setup_controllers: start from the robot model's default positions
- [moveit/moveit2 #3988](https://github.com/moveit/moveit2/pull/3988) — rdf_loader: remove the empty robot_description parameter again
- [ros-controls/ros2_control #3811](https://github.com/ros-controls/ros2_control/pull/3811) — hardware_interface: take the shutdown locks in load order
- [pollen-robotics/microduck #532](https://github.com/pollen-robotics/microduck/pull/532) — Let the pet worker read a recording instead of the mic
- [ros2/rclcpp #3375](https://github.com/ros2/rclcpp/pull/3375) — Add a backlog test for the EventsCBGExecutor
- [ros2/rclcpp #3370](https://github.com/ros2/rclcpp/pull/3370) — Unregister the RMW subscription callback before finalizing the handle
- [ros-controls/ros2_control #3685](https://github.com/ros-controls/ros2_control/pull/3685) — controller_manager: bound the switch controller timeout by a deadline
- [BehaviorTree/BehaviorTree.CPP #1217](https://github.com/BehaviorTree/BehaviorTree.CPP/pull/1217) — Halt the running branch before starting another asynchronous action
- [moveit/moveit2 #3903](https://github.com/moveit/moveit2/pull/3903) — Give the MoveGroup move action an owned goal worker
- [iovisor/bcc #5562](https://github.com/iovisor/bcc/pull/5562) — tools/ulockstat: add user-space mutex lock contention tool
- [iovisor/bcc #5561](https://github.com/iovisor/bcc/pull/5561) — libbpf-tools: support 4.19/5.4 LTS kernels
- [iovisor/bcc #5560](https://github.com/iovisor/bcc/pull/5560) — libbpf-tools/readahead: match filemap_alloc_folio_noprof() signature
- [ros-controls/ros2_control #3632](https://github.com/ros-controls/ros2_control/pull/3632) — Avoid heap allocations in the real-time command limit enforcement
- [ros-controls/ros2_control #3630](https://github.com/ros-controls/ros2_control/pull/3630) — Deactivate controllers when their hardware component is deactivated v…
- [ros-controls/ros2_control #3629](https://github.com/ros-controls/ros2_control/pull/3629) — Silence the expected mode switch failure on hardware fault deactivation
- [pollen-robotics/microduck #287](https://github.com/pollen-robotics/microduck/pull/287) — The clock bridge gets a reader, and states what its bound is worth

**已关闭未合入（9）**

- [ros2/rcl_logging #150](https://github.com/ros2/rcl_logging/pull/150) — Keep logging plugin loaded during process exit（2026-12-18 关闭，未合入）
- [ros2/rmw_implementation #306](https://github.com/ros2/rmw_implementation/pull/306) — Keep RMW plugin loaded during process exit（2026-12-18 关闭，未合入）
- [ros-controls/ros2_control #3691](https://github.com/ros-controls/ros2_control/pull/3691) — Fix data race on the notified_ flag in Handle（2026-12-13 关闭，未合入）
- [ros-controls/ros2_control_demos #1198](https://github.com/ros-controls/ros2_control_demos/pull/1198) — Add Linux SocketCAN differential-drive hardware example（2026-11-18 关闭，未合入）
- [ros-controls/ros2_control #3744](https://github.com/ros-controls/ros2_control/pull/3744) — Accept parameter files that nest the namespace as a section（2026-11-03 关闭，未合入）
- [ros-controls/ros2_control #3700](https://github.com/ros-controls/ros2_control/pull/3700) — Recover control loop from backward simulation time jumps（2026-10-22 关闭，未合入）
- [ros2/rcl_logging #149](https://github.com/ros2/rcl_logging/pull/149) — Keep logging plugin loaded during process exit（2026-10-21 关闭，未合入）
- [ros2/rmw_implementation #305](https://github.com/ros2/rmw_implementation/pull/305) — Keep RMW plugin loaded during process exit（2026-10-21 关闭，未合入）
- [ros-perception/vision_opencv #571](https://github.com/ros-perception/vision_opencv/pull/571) — Fix cv_bridge CMake CMP0167 compatibility（2026-10-21 关闭，未合入）

**计数规则**：只有当 PR 由 Quchaosheng 提出、目标仓库不属于该账号、且不是自行合并时才计为上游贡献；fork 内自提 PR、本地分支和自行合并的 fork PR 一律不计。Linux 提交以邮件列表与主线提交为准，不假设 GitHub PR。

</details>
<!-- UPSTREAM:END -->

## 工具箱 <sub>TOOLBOX</sub>

**LANGUAGES / RUNTIMES** &nbsp; `C` `C++17/20` `Python` `ONNX Runtime` `TensorRT` `CUDA`  
**SYSTEMS / ROBOTICS** &nbsp; `Linux` `ROS 2` `SocketCAN` `eBPF` `CMake` `RISC-V`

## 技术笔记 <sub>NOTES</sub>

- [quchaosheng.github.io](https://quchaosheng.github.io/) — Linux kernel、ROS 2、嵌入式系统与机器人系统的工程记录。
- 深入阅读：[动作时间契约](https://github.com/Quchaosheng/det-embodied-rt/blob/main/docs/ACTION-CONTRACT.md) · [ACT 后端与实测](https://github.com/Quchaosheng/det-embodied-rt/blob/main/docs/ACT-BACKEND.md) · [RoboTraceOpt v3 设计](https://github.com/Quchaosheng/RoboTraceOpt/blob/v3-causal-gate/docs/DESIGN.md) · [RISC-V64 架构与 QEMU 证据](https://github.com/Quchaosheng/quard-star-riscv64-net#system-architecture)

<details>
<summary><strong>其他公开项目</strong> · 自动同步</summary>

<!-- ALL_PROJECTS:START -->
- [**ros2-apriltag-docking-demo**](https://github.com/Quchaosheng/ros2-apriltag-docking-demo) — AprilTag docking with 6 admission guards (including pose-jump with angle wrapping); Guard is re-evaluated during the active task, not just at start.<br><sub><code>ROS 2 Jazzy</code> · <code>Nav2 Docking</code> · <code>AprilTag</code> · <code>Gazebo Harmonic</code> · <code>Python 3</code></sub>

- [**robot-runtime-assurance**](https://github.com/Quchaosheng/robot-runtime-assurance) — Black-box runtime assurance and system acceptance for embodied robot runtimes: fault injection, three-state verdicts (confirmed/refuted/insufficient_evidence) and re-checkable evidence bundles.<br><sub><code>Python</code> · <code>Shell</code></sub>

- [**ros2-control-vcan-motor-demo**](https://github.com/Quchaosheng/ros2-control-vcan-motor-demo) — ros2_control hardware interface over SocketCAN with 7 deterministic fault injectors; launch tests assert the safe-stop frame count upper bound at the CAN byte level.<br><sub><code>C++17</code> · <code>ROS 2 Humble</code> · <code>ros2_control</code> · <code>SocketCAN</code> · <code>launch_testing</code></sub>

- [**Quchaosheng.github.io**](https://github.com/Quchaosheng/Quchaosheng.github.io) — Technical notes and project pages for Linux kernel, ROS 2, embedded systems, and robotics projects. Generated with Hexo.<br><sub><code>HTML</code> · <code>CSS</code> · <code>JavaScript</code> · <code>GitHub Pages</code></sub>
<!-- ALL_PROJECTS:END -->

</details>

<div align="center">
  <sub>Build the boundary. Trace the failure. Keep the evidence.</sub>
</div>
