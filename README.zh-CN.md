# Lumen · 氛围按钮编辑器

[English](README.md) · 简体中文 · [打开编辑器](https://lersent001.github.io/ambient-button-editor/)

给按钮叠加带有 AI 科技感的光效。让柔光在按钮内部流动，让高光沿边缘游走，或让细小光点从底部浮起。选一个预设，边调颜色和动感边看效果，满意后复制代码即可使用。

## 导出格式

顶部和代码窗口使用同一份选项。切换预设时会保留仍可用的格式，其他情况会选中该款的 HTML 代码。导出的文字、配色、圆角和动画参数取自当前预览。

| 格式 | 用法 | 已验证预设 |
| --- | --- | --- |
| HTML + CSS | 将整段粘贴到 HTML 页面。 | 14 款 CSS 动效 |
| HTML + CSS + JS | 将整段粘贴到允许执行脚本的页面。包含独立渲染器。 | Glass Lens、Smoke Pill、Grain Wave |
| React (JSX) | 保存为 `LumenButton.jsx`，默认导入，在 React DOM 项目中使用 `<LumenButton onClick={handleClick} />`。 | 17 款 |
| Vue | 保存为 `LumenButton.vue`，在 Vue 3 项目中导入并使用 `<LumenButton @click="handleClick" />`。 | 17 款 |

三种代码格式共用同一份按钮样式与渲染器。移动浏览器可直接运行 HTML。原先按预设验证的 Swift 和 Java WebView 封装仍可在[旧版源码](https://github.com/LerSent001/ambient-button-editor/tree/recipes-v5)中找到。

## 把按钮交给 Agent

在导出菜单选择 **Agent JSON**，点击「复制代码」，把整段 JSON 交给 Agent。可以直接说「按配置里的源码版本生成按钮，再接入我的页面」。配置包含预设、文字、颜色、圆角、节奏和该款的专属参数。

开发者或 Agent 可将配置保存为 `button.json`，取配置中 `source` 指向的仓库版本，在该仓库中执行：

```sh
node scripts/render-recipe.mjs button.json > button.html
```

生成器使用 Node 原生模块，仓库就绪后可以离线运行。生成的 HTML 包含所需的 CSS 和该预设使用的渲染器，与编辑器的 HTML 导出共用生成代码。将按钮嵌入现有应用时，给原生 button 绑定业务事件即可。更改渲染算法或参数含义时应发布新的配方版本，以便旧配置能继续还原。


## 本地运行

在仓库根目录运行 `python3 -m http.server 8000 --directory dist`，浏览器打开 `http://localhost:8000`。无需安装前端依赖。

## 设计致谢与开源署名

感谢分享原作与源码的设计师和维护者。可在[逐款设计致谢](THIRD_PARTY_NOTICES.md#design-credits--设计致谢)中按预设查找原作者、社交账号及原帖。

本项目对 Voice Glow、Glassen、Magic UI 和 tween.js 的使用、修改和各自的许可原文均记录在[第三方声明](THIRD_PARTY_NOTICES.md)中。复制或分发相关按钮时，请保留代码中的版权与许可声明。

## 贡献

在 dist/effects.js 中添加或调整预设，填写分类、来源、中文说明及默认参数。通过 dist/index.html 检查不同颜色、边角、速度和文字长度，将导出代码单独保存为 HTML 确认预览一致，再提交 PR。每个预设必须能指出具体的复刻对象，或基于已有的同类开源按钮组件改编。普通背景纹理不能作为收录依据。

[预设实现与浏览器验收](docs/presets.zh-CN.md)
