# 氛围按钮编辑器

[Lumen 在线编辑器](https://lersent001.github.io/ambient-button-editor/) · [调研手记](https://lersent001.github.io/ambient-button-editor/research.html)

选择预设，修改文字、双色光效、动画周期、圆角、外部光晕和字号，点击「复制成品代码」，将整段 HTML 与 style 粘贴进页面。预览缩放、网格及暂停只影响画布。浏览器在本机自动保存各款参数，刷新后可继续调整。重置仅恢复当前预设。手机上滚动到参数区时，画布会停靠在顶部。

## 本地运行

在仓库根目录运行 `python3 -m http.server 8000 --directory dist`，浏览器打开 `http://localhost:8000`。无需安装前端依赖。

## 贡献

在 dist/effects.js 中添加或调整预设，填写分类、来源、中文说明及默认参数。通过 dist/index.html 检查不同颜色、边角、速度和文字长度，将导出代码单独保存为 HTML 确认预览一致，再提交 PR。调研记录位于 dist/research.html。

## 浏览器验收

在独立 Chrome 测试配置中启用远程调试，启动本地站后执行 `CHROME_DEBUG_URL=http://127.0.0.1:9376 node scripts/verify.mjs http://127.0.0.1:8000/`（Node 22 或以上）。该测试在目标站点的测试配置中写入草稿并使用剪贴板，请使用临时浏览器配置。

测试逐一调整 20 款按钮，从剪贴板读回代码，在空白 iframe 中运行，并比较预览与导出在五个动画时刻的渲染属性。另检查配色、周期、重置、暂停、减少动态效果、草稿恢复、手机参数区与预览同时可见、效果库搜索和调研入口。
