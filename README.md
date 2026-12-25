# RustLab 慢学

面向零基础到嵌入式工程的 Rust + Embassy 中文学习 App。安卓手机上每天学一点，从读懂第一行 Rust 到理解异步任务、ADC、DMA、串口和断网缓存。

## 下载

在 [Releases](https://github.com/yanen-bohoon/rustlab/releases) 下载最新 APK。支持 Android 8.0 及以上；允许从你信任的来源安装后即可使用。课程、实验和学习记录均离线运行，不需要账号。

## 课程内容

- **640 节微课**，16 个阶段、160 个主题，每个主题分为认识、读代码、填一处和小场景。
- **54 个交互实验**：48 个微实验，覆盖 16 个阶段，另有 ADC、异步调度、Channel、UART、DMA、断网缓存 6 个综合实验。
- 支持单步、运行、结果反馈、错题本、进度、本机学习记录导入导出。
- 从第 521 节进入 Embassy，先打好 Rust 基础；工程实例包括定时采样、数据交接、重传及边界保护。

课程中的 Rust 代码片段与实验模型用于学习。任意 Rust 程序的真实编译可使用 Rust Playground；Embassy 实机开发需要对应板卡、目标工具链和驱动。

## 本地开发

直接打开 `app/assets/index.html` 即可浏览课程。

在 Linux / WSL 安装 Java 17 或更新版本、curl、zip 和 unzip：

```bash
./setup-toolchain.sh
./build.sh
```

输出：`dist/RustLab-slow-v2.1.apk`。默认构建生成独立的本地调试签名，密钥不提交仓库。**本地调试 APK 与发布 APK 使用不同签名，不能直接相互覆盖。** 测试安装前可从 App「我的」导出学习记录。维护者使用自己的签名时设置 `RUSTLAB_KEYSTORE`、`RUSTLAB_KEYSTORE_PASS`、`RUSTLAB_KEY_ALIAS`（可选）。

### 测试

安装 Node.js 18+，执行：

```bash
npm install
npx playwright install chromium
npm test
```

移动端浏览器回归覆盖全部 640 节课程、54 个实验、错误路径、单步执行及进度保存。Android 真机、实际 MCU 时序测试仍需补充。

## 项目结构

| 文件 | 内容 |
| --- | --- |
| `app/assets/course.js` | 640 节微课和练习 |
| `app/assets/voice.js` | 160 个口语化导入 |
| `app/assets/micro-labs.js` | 48 个微实验 |
| `app/assets/labs.js` | 6 个综合实验和实验调度 |
| `app/assets/app.js` | 学习路线、练习、进度 |
| `app/src/` | Android WebView 容器 |
| `tests/` | 移动端交互回归 |

欢迎提交 Issue 和 Pull Request，尤其是指出课程错误、补充更容易理解的例子，以及分享真实板卡验证。

学习资料：[The Rust Book](https://doc.rust-lang.org/book/) · [Embedded Rust Book](https://docs.rust-embedded.org/book/) · [Embassy Book](https://embassy.dev/book/)

## 许可证

MIT License。本项目并非 Rust 或 Embassy 官方产品。
