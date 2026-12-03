# Sudoku

基于 Electron 开发的 Windows 桌面数独游戏。

## 项目简介

Sudoku 是一款使用 HTML、CSS、JavaScript 和 Electron
开发的桌面数独游戏，支持在 Windows 平台运行。

## 游戏界面

### 主界面

![主界面](screenshots/main.png)

### 游戏界面

![游戏界面](screenshots/game.png)

## 技术栈

- HTML5
- CSS3
- JavaScript
- Electron
- Node.js

## 项目结构

```text
Sudoku/
├── index.html          # 游戏页面
├── main.js             # Electron 主进程
├── script.js           # JavaScript 游戏脚本
├── style.css           # 页面样式
├── package.json        # 项目配置
├── package-lock.json   # 依赖版本记录
├── .gitignore          # Git 忽略规则
└── README.md           # 项目说明文档
```

## 安装与运行

### 1. 克隆项目

```bash
git clone https://github.com/qiu-meng567/Sudoku.git
cd Sudoku
```

### 2. 安装依赖

```bash
npm install
```

### 3. 启动游戏

```bash
npm start
```

## 软件打包

安装打包工具：

```bash
npm install @electron/packager --save-dev
```

执行 Windows 64 位打包：

```bash
npx @electron/packager . Sudoku --platform=win32 --arch=x64 --out=dist --overwrite --asar
```

打包成功后，可在以下目录中找到可执行程序：

```text
dist/Sudoku-win32-x64/Sudoku.exe
```

## 软件发布

Windows 可执行版本计划通过 GitHub Releases 发布。

## 作者

[qiu-meng567](https://github.com/qiu-meng567)
