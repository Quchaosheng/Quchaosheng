<div align="center">

<p>
  <a href="https://github.com/Quchaosheng/quard-star-riscv64-net"><img src="https://raw.githubusercontent.com/Quchaosheng/quard-star-riscv64-net/main/docs/assets/qemu-m8-demo.gif" width="49%" alt="RISC-V64 QEMU system demonstration"></a>
  <a href="https://github.com/Quchaosheng/embodied-agent-runtime"><img src="https://raw.githubusercontent.com/Quchaosheng/embodied-agent-runtime/main/docs/assets/x5-aruco-live-demo.jpg" width="49%" alt="Embodied Agent Runtime on a real X5 camera input"></a>
</p>

# 你好，我是渠超胜 | Quchaosheng

**Robot Systems Developer**

Deterministic task runtimes · Cross-layer observability · RISC-V systems

<p>
  <a href="https://github.com/Quchaosheng/embodied-agent-runtime"><img src="https://img.shields.io/badge/Runtime-Embodied_Agent_Runtime-3558A8?style=flat-square" alt="Embodied Agent Runtime"></a>
  <a href="https://github.com/Quchaosheng/RoboTraceOpt"><img src="https://img.shields.io/badge/Tracing-RoboTraceOpt-6F42C1?style=flat-square" alt="RoboTraceOpt"></a>
  <a href="https://quchaosheng.github.io/"><img src="https://img.shields.io/badge/Notes-技术笔记-2F6F68?style=flat-square" alt="Technical notes"></a>
</p>

<p>
  <a href="#能力重点">能力重点</a> ·
  <a href="#核心项目">核心项目</a> ·
  <a href="#其他公开项目">其他公开项目</a> ·
  <a href="#上游开源">上游开源</a> ·
  <a href="#工具与技术">工具与技术</a> ·
  <a href="#工程记录">工程记录</a>
</p>

</div>

---

我做机器人系统软件，关注三件最不应该模糊的事：**任务如何确定地执行、异常如何被证据定位、系统边界如何被验证**。

## 能力重点

- **确定性任务运行时：** 用固定工作流、截止时间、取消/恢复语义和设备确认约束任务执行。
- **跨层可观测性：** 关联 ROS 2、Linux/eBPF 与 CAN 证据；证据不足时拒绝给出诊断结论。
- **系统边界验证：** 从 RISC-V 多 hart 隔离到故障探针，区分配置声明、软件证据与硬件证据。
- **工程栈：** C、C++、ROS 2、Linux、SocketCAN、eBPF、RISC-V；Python 主要用于编排、验证与工程工具。重视可复现测试和明确的验证边界。

## 核心项目

### [workbench-mobile-home-robot](https://github.com/Quchaosheng/workbench-mobile-home-robot)

面向移动家庭机器人的核心工作台：以证据优先的任务运行时约束动作边界，记录可回放事件，并在验证证据不足时 fail-closed。<br>
`Python` · `C` · `ANTLR` · `CSS`


### [Embodied Agent Runtime](https://github.com/Quchaosheng/embodied-agent-runtime)

面向 ROS 2 的确定性任务运行时：使用固定工作流、嵌套 Action、截止时间、取消与恢复语义承接 AI 和感知输入，并提供设备桥接、任务历史与受限模型适配。<br>
`ROS 2 Jazzy` · `C++17` · `BehaviorTree.CPP` · `SocketCAN` · `gRPC` · `SQLite`

### [RoboTraceOpt](https://github.com/Quchaosheng/RoboTraceOpt)

关联 RuntimeEvent、ROS 2 tracing 与 Linux 运行时证据，构建可审计的跨层诊断和受约束配置优化流程。<br>
`ROS 2` · `Linux tracing` · `eBPF` · `evidence graph` · `Python`

### [quard-star-riscv64-net](https://github.com/Quchaosheng/quard-star-riscv64-net)

个人项目：面向 QEMU quard-star 的 RISC-V64 系统，包含 7-hart SMP 内核、独立 FreeRTOS trusted hart、Sv39、VirtIO、文件系统与自研 TCP/IP 链路；我编写 OpenSBI domain DTS 声明资源边界，并用自建 fault probe 验证 PMP 双向访问拒绝。<br>
`C` · `RISC-V` · `OpenSBI` · `FreeRTOS` · `QEMU`

## 其他公开项目

> 以下列表由 GitHub Actions 自动同步；新建的原创公开仓库会自动加入，并展示项目级技术栈或主要语言。

<!-- ALL_PROJECTS:START -->
<details>
<summary><a href="https://github.com/Quchaosheng/ros2-apriltag-docking-demo"><strong>ros2-apriltag-docking-demo</strong></a></summary>
<br>AprilTag docking with 6 admission guards (including pose-jump with angle wrapping); Guard is re-evaluated during the active task, not just at start.<br>
<code>ROS 2 Jazzy</code> · <code>Nav2 Docking</code> · <code>AprilTag</code> · <code>Gazebo Harmonic</code> · <code>Python 3</code>
</details>

<details>
<summary><a href="https://github.com/Quchaosheng/robot-runtime-assurance"><strong>robot-runtime-assurance</strong></a></summary>
<br>Black-box runtime assurance and system acceptance for embodied robot runtimes: fault injection, three-state verdicts (confirmed/refuted/insufficient_evidence) and re-checkable evidence bundles.<br>
<code>Python</code> · <code>Shell</code>
</details>

<details>
<summary><a href="https://github.com/Quchaosheng/ros2-control-vcan-motor-demo"><strong>ros2-control-vcan-motor-demo</strong></a></summary>
<br>ros2_control hardware interface over SocketCAN with 7 deterministic fault injectors; launch tests assert the safe-stop frame count upper bound at the CAN byte level.<br>
<code>C++17</code> · <code>ROS 2 Humble</code> · <code>ros2_control</code> · <code>SocketCAN</code> · <code>launch_testing</code>
</details>

<details>
<summary><a href="https://github.com/Quchaosheng/Quchaosheng.github.io"><strong>Quchaosheng.github.io</strong></a></summary>
<br>Technical notes and project pages for Linux kernel, ROS 2, embedded systems, and robotics projects. Generated with Hexo.<br>
<code>HTML</code> · <code>CSS</code> · <code>JavaScript</code> · <code>GitHub Pages</code>
</details>
<!-- ALL_PROJECTS:END -->

## 上游开源

提交到其他开源项目、经过核对的贡献记录。登记表由人工维护，状态由只读工作流每周核对；合入、待审与关闭未合入分开列出。

<!-- UPSTREAM:START -->
> 本段由 `.github/workflows/sync-upstream-contributions.yml` 只读生成，最近核对 2026-12-14T17:41:45Z。
> 计数规则：只有当 PR 由 Quchaosheng 提出、目标仓库不属于该账号、且不是自行合并时才计为上游贡献；fork 内自提 PR、本地分支和自行合并的 fork PR 一律不计。Linux 提交以邮件列表与主线提交为准，不假设 GitHub PR。

**已合入上游（16）**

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
- [ros2/launch #1002](https://github.com/ros2/launch/pull/1002) — Preserve CTest target identity in JUnit results（合入提交 `58e2a722bed3`）
- [ros2/launch #1004](https://github.com/ros2/launch/pull/1004) — Reject invalid executable boolean attributes（合入提交 `0b242cab44a5`）
- [pollen-robotics/microduck #321](https://github.com/pollen-robotics/microduck/pull/321) — duck-sim: escape the updater TOML's backticks, and lint the script in CI（合入提交 `e5bd7ae7c72f`）
- [pollen-robotics/microduck #295](https://github.com/pollen-robotics/microduck/pull/295) — duck-control: the shutdown mask clears input-voltage, and the span says which rail（合入提交 `b2c07766f21e`）
- [ros2/launch #1003](https://github.com/ros2/launch/pull/1003) — Reject invalid GroupAction boolean attributes（合入提交 `8ce45a8526ee`）
- [ros-controls/ros2_control #3619](https://github.com/ros-controls/ros2_control/pull/3619) — Fix data race in overrun warning parameter（合入提交 `17e2c1a85452`）

**待审（未合并）（21）**

- [ros-controls/ros2_control #3831](https://github.com/ros-controls/ros2_control/pull/3831) — test_spawner_unspawner: synchronise on the spawner, not on /proc
- [pollen-robotics/microduck #622](https://github.com/pollen-robotics/microduck/pull/622) — autod: don't brace a seated duck for backing
- [iovisor/bcc #5606](https://github.com/iovisor/bcc/pull/5606) — SECURITY.md: add a private reporting path
- [moveit/moveit2 #3989](https://github.com/moveit/moveit2/pull/3989) — moveit_setup_controllers: start from the robot model's default positions
- [moveit/moveit2 #3988](https://github.com/moveit/moveit2/pull/3988) — rdf_loader: remove the empty robot_description parameter again
- [ros-controls/ros2_control #3811](https://github.com/ros-controls/ros2_control/pull/3811) — hardware_interface: take the shutdown locks in load order
- [pollen-robotics/microduck #532](https://github.com/pollen-robotics/microduck/pull/532) — Let the pet worker read a recording instead of the mic
- [ros2/rclcpp #3375](https://github.com/ros2/rclcpp/pull/3375) — Add a backlog test for the EventsCBGExecutor
- [ros2/rclcpp #3370](https://github.com/ros2/rclcpp/pull/3370) — Unregister the RMW subscription callback before finalizing the handle
- [ros2/rcl_logging #150](https://github.com/ros2/rcl_logging/pull/150) — Keep logging plugin loaded during process exit
- [ros2/rmw_implementation #306](https://github.com/ros2/rmw_implementation/pull/306) — Keep RMW plugin loaded during process exit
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

**已关闭未合入（7）**

- [ros-controls/ros2_control #3691](https://github.com/ros-controls/ros2_control/pull/3691) — Fix data race on the notified_ flag in Handle（2026-12-13 关闭，未合入）
- [ros-controls/ros2_control_demos #1198](https://github.com/ros-controls/ros2_control_demos/pull/1198) — Add Linux SocketCAN differential-drive hardware example（2026-11-18 关闭，未合入）
- [ros-controls/ros2_control #3744](https://github.com/ros-controls/ros2_control/pull/3744) — Accept parameter files that nest the namespace as a section（2026-11-03 关闭，未合入）
- [ros-controls/ros2_control #3700](https://github.com/ros-controls/ros2_control/pull/3700) — Recover control loop from backward simulation time jumps（2026-10-22 关闭，未合入）
- [ros2/rcl_logging #149](https://github.com/ros2/rcl_logging/pull/149) — Keep logging plugin loaded during process exit（2026-10-21 关闭，未合入）
- [ros2/rmw_implementation #305](https://github.com/ros2/rmw_implementation/pull/305) — Keep RMW plugin loaded during process exit（2026-10-21 关闭，未合入）
- [ros-perception/vision_opencv #571](https://github.com/ros-perception/vision_opencv/pull/571) — Fix cv_bridge CMake CMP0167 compatibility（2026-10-21 关闭，未合入）

<!-- UPSTREAM:END -->

登记表与核对逻辑见 [`.github/upstream-contributions.json`](.github/upstream-contributions.json)、[`scripts/upstream-contributions.js`](scripts/upstream-contributions.js) 与 [`tests/upstream-contributions.test.js`](tests/upstream-contributions.test.js)。fork 内自提 PR、本地分支和自行合并的 fork PR 不计为上游贡献；Linux 提交以邮件列表与主线提交为证据。

## 工具与技术

<p>
  <img src="https://img.shields.io/badge/C-Systems-A8B9CC?style=flat-square&logo=c&logoColor=111111" alt="C systems programming">
  <img src="https://img.shields.io/badge/C++-17-00599C?style=flat-square&logo=cplusplus&logoColor=white" alt="C++17">
  <img src="https://img.shields.io/badge/ROS_2-Jazzy_%7C_Humble-22314E?style=flat-square&logo=ros&logoColor=white" alt="ROS 2 Jazzy and Humble">
  <img src="https://img.shields.io/badge/Linux-Systems-FCC624?style=flat-square&logo=linux&logoColor=111111" alt="Linux systems">
  <img src="https://img.shields.io/badge/CMake-Build-064F8C?style=flat-square&logo=cmake&logoColor=white" alt="CMake">
  <img src="https://img.shields.io/badge/SocketCAN-CAN-3C873A?style=flat-square" alt="SocketCAN">
  <img src="https://img.shields.io/badge/eBPF-Observability-E34F26?style=flat-square" alt="eBPF observability">
  <img src="https://img.shields.io/badge/RISC--V-Systems-283272?style=flat-square&logo=riscv&logoColor=white" alt="RISC-V systems">
  <img src="https://img.shields.io/badge/Python-Tooling-3776AB?style=flat-square&logo=python&logoColor=white" alt="Python tooling">
</p>

## 工程记录

- [技术笔记与项目记录](https://quchaosheng.github.io/)
- [ROS 2 task runtime architecture](https://github.com/Quchaosheng/embodied-agent-runtime#runtime-architecture)
- [RISC-V64 system architecture and QEMU evidence](https://github.com/Quchaosheng/quard-star-riscv64-net#system-architecture)
- [Workbench task verification and replay](https://github.com/Quchaosheng/workbench-mobile-home-robot#why-workbench)

<div align="center">
  <sub>Build the boundary. Trace the failure. Keep the evidence.</sub>
</div>
