# 氛围按钮编辑器

[Lumen 在线编辑器](https://lersent001.github.io/ambient-button-editor/) · [调研手记](https://lersent001.github.io/ambient-button-editor/research.html)

选择预设，修改文字、双色光效、动画周期、圆角、外部光晕和字号，点击「复制成品代码」，将整段 HTML 与 style 粘贴进页面。预览缩放、网格及暂停只影响画布。切换预设会在本次页面会话内保留各自参数。

## 本地运行

在仓库根目录运行 `python3 -m http.server 8000 --directory dist`，浏览器打开 `http://localhost:8000`。无需安装前端依赖。

## 贡献

在 dist/effects.js 中添加或调整预设，填写分类、来源、中文说明及默认参数。通过 dist/index.html 检查不同颜色、边角、速度和文字长度，将导出代码单独保存为 HTML 确认预览一致，再提交 PR。调研记录位于 dist/research.html。
