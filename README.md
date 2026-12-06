# 氛围按钮编辑器

[Lumen 在线编辑器](https://lersent001.github.io/ambient-button-editor/)

选择预设，修改文字、配色、动画周期、圆角、外部光晕和字号，点击「复制成品代码」，将整段代码粘贴进页面。预览默认放大到 200%，小屏自动适配可用宽度。缩放、点阵背景及播放控制仅作用于画布。每个预设单独保存文字、配色、圆角、字号、动画周期和光效参数。切换或刷新后可继续编辑该款，「重置样式」仅恢复当前预设。旧版共用的外观归入上次选中的预设，各款已保存的光效参数分别保留。手机上滚动到参数区时，画布会停靠在顶部。

## 导出格式

顶部和代码窗口使用同一份选项。切换预设时会保留仍可用的格式，其他情况会选中该款的 HTML 代码。导出的文字、配色、圆角和动画参数取自当前预览。

| 格式 | 用法 | 已验证预设 |
| --- | --- | --- |
| HTML + CSS | 将整段粘贴到 HTML 页面。 | 13 款 CSS 动效 |
| HTML + CSS + JS | 将整段粘贴到允许执行脚本的页面。包含独立渲染器。 | Glass Lens、Smoke Pill、Grain Wave |
| JavaScript | 保存为 `button.mjs`，导入 `createLumenButton`，用 `container.append(createLumenButton({ onClick }))` 挂载。 | 16 款 |
| Web Component | 保存为 ES 模块并导入，再使用模块中标注的标签，例如 `<ambient-glasslens label="生成"></ambient-glasslens>`。通过原生 `click` 事件接入业务。 | 16 款 |
| Agent JSON | 复制当前预设与参数，使用配置中指定版本的生成器还原独立 HTML。 | 16 款 |
| React (JSX) | 保存为 `LumenButton.jsx`，默认导入，在 React DOM 项目中使用 `<LumenButton onClick={handleClick} />`。 | 16 款 |
| Vue | 保存为 `LumenButton.vue`，在 Vue 3 项目中导入并使用 `<LumenButton @click="handleClick" />`。 | 16 款 |
| Swift · WebView | 将 Swift 文件加入 SwiftUI 项目，按文件顶部给出的 frame 挂载 `LumenButton { /* action */ }`。由 WKWebView 离线绘制。 | 13 款 |
| Java · WebView | 保存为 `LumenButton.java` 并补上项目包名，使用 `new LumenButton(context)` 和 `setOnClickListener`。由 Android System WebView 离线绘制。 | 11 款 |

网页组件共用 CSS、Canvas 或 WebGL 渲染逻辑。React 和 Vue 指浏览器里的组件。移动端测试环境为 iOS 26.4 模拟器和 Android 16 模拟器（System WebView 133）。在这两个环境里，Kraken Scatter、Shield Bloom、Rising Motes 的光源位置偏移，因此这三款只提供网页格式。Android 测试中，Prismatic Refraction 和 Liquid Metal 的圆角光边还出现了断段，菜单也隐藏了这两款的 Java 导出。将网页格式自行放进同一 WebView 仍受该引擎影响。

## 把按钮交给 Agent

设计师在右上角选择 **Agent JSON**，点击复制，把整段 JSON 交给 Agent。可以直接说「按配置里的源码版本生成按钮，再接入我的页面」。配置包含预设、文字、颜色、圆角、节奏和该款的专属参数。

开发者或 Agent 可将配置保存为 `button.json`，取配置中 `source` 指向的仓库版本，在该仓库中执行：

```sh
node scripts/render-recipe.mjs button.json > button.html
```

生成器使用 Node 原生模块，仓库就绪后可以离线运行。生成的 HTML 包含所需的 CSS 和该预设使用的渲染器，与编辑器的 HTML 导出共用生成代码。将按钮嵌入现有应用时，给原生 button 绑定业务事件即可。更改渲染算法或参数含义时应发布新的配方版本，以便旧配置能继续还原。

JavaScript 和 Web Component 导出均可直接用浏览器 ES 模块加载。在 Shadow DOM 中调用 JavaScript 工厂时传入 `{ root: shadowRoot }`，原生 Web Component 会自行找到所在的根节点。同一页需要同一预设的两份不同配置时，可从第二份模块导入 `defineLumenButton` 并指定新的标签名。静态站可使用任意静态文件服务器。

## 本地运行

在仓库根目录运行 `python3 -m http.server 8000 --directory dist`，浏览器打开 `http://localhost:8000`。无需安装前端依赖。

## 贡献

在 dist/effects.js 中添加或调整预设，填写分类、来源、中文说明及默认参数。通过 dist/index.html 检查不同颜色、边角、速度和文字长度，将导出代码单独保存为 HTML 确认预览一致，再提交 PR。每个预设必须能指出具体的复刻对象，或基于已有的同类开源按钮组件改编。普通背景纹理不能作为收录依据。

## 浏览器验收

在独立 Chrome 测试配置中启用远程调试，启动本地站后执行 `CHROME_DEBUG_URL=http://127.0.0.1:9376 node scripts/verify.mjs http://127.0.0.1:8000/`（Node 22 或以上）。该测试在目标站点的测试配置中写入草稿并使用剪贴板，请使用临时浏览器配置。

测试逐一调整所有预设，从剪贴板读回代码，在空白 iframe 中运行，并比较预览与导出在五个动画时刻的渲染属性。另检查配色、周期、重置、暂停、减少动态效果、草稿恢复、手机参数区与预览同时可见。

运动规律提供「默认」「先快后慢」「先慢后快」「两边慢中间快」「两边快中间慢」。默认沿用各层原本的节奏。支持连续运动的预设可调节曲线，Smoke Pill 按连续相位绘制烟雾。调节周期会保留当前动画进度。动画周期范围为 0.5–20 秒。旧草稿超出范围的周期会自动收回到该款的边界。系统开启“减少动态效果”时预览默认静止，可按“播放”检查动画。独立导出继续遵循浏览者的系统偏好。

专属参数按预设显示。内光可调扩散高度，流光边可调宽度，下沿投光可调扩散半径。参数同时作用于预览、独立导出与本地草稿。

使用同一 Chrome 调试地址运行 `node scripts/verify-pixels.mjs <站点地址>`，逐款比较三个动画时刻下的编辑器按钮截图，以及从剪贴板粘贴到独立网页后的截图。测试统一取景倍率与底色，并在宿主页添加通用按钮及图标样式。每张 300 × 140 图容许单色通道最大 4/255、整张图所有通道差值合计最多 400。

Smoke Pill 根据 MetalForge 公开预览独立重建；早期版本由项目的 Python 脚本生成 96 帧、单帧 148 × 46 的烟纹遮罩。当前的 smoke-field.js 使用同一组涡流和等值线公式，按显示尺寸逐帧绘制，用像素覆盖范围平滑细烟丝。WebGL 2 不可用时切到 Canvas 2D 计算，同一段渲染代码随导出内嵌。

## 原帖光效与定向粒子

以下五款均可直接复制为 HTML + CSS。描边的角度控制转动反光，卡片与粒子款的角度控制转动光源所在的边。0° 从底部照入，90° 从左侧照入，180° 从顶部照入。

| 预设 | 动作和可调参数 | 参考 |
| --- | --- | --- |
| Prismatic Refraction | 原色棱镜反光沿按钮轮廓顺时针流动，默认约 5 秒一圈。可调反光角度和环宽。 | [tojawuzik 原帖](https://x.com/tojawuzik/status/2030958608112902316) |
| Liquid Metal | 按钮轮廓上的银色反射、暗带和细小色散沿环变化，周期约 3.34 秒。可调反光角度和环宽。 | [Brett 原帖](https://x.com/BrettFromDJ/status/2002114751078543846) |
| Shield Bloom | 将 Secure Shield 卡片底边的粉紫反光转化为随流场扩散的柔光。可调角度和光区高度。 | [Alex 原帖](https://x.com/alex_barashkov/status/1720489133401895106) |
| Rising Motes | 依据按钮粒子发射器的做法编排独立光点，支持方向、6–44 个粒子与上升高度。 | [CSS Button Particles](https://bewelge.github.io/CSS-Button-Particles/) |
| Kraken Scatter | 两次粒群加速之间有一段安静期。可调方向、光区高度、散射光与前景散景亮度。 | [Alyx 原帖与制作拆解](https://x.com/alyx_so/status/2127832748203126931) |

棱镜光边沿用原片起始相位的 72 个 RGB 色标。按周长展开原片后，对十二处色带位置的变化做周期拟合，并从各段实际亮暗变化提取反射曲线。浏览器用这些曲线拉宽或收窄局部反光，让相邻的银亮带、色散和暗带在同一圈里各自变化。四条直边和四段圆角共用一条连续的周长坐标。

棱镜和金属的细分反光色标由材质管理，面板可调整主光色和辅助色。「重置样式」恢复原配色，文字色与按钮底色可以在「按钮外观」调整。

Shield Bloom 恢复方向控件改版前的四层光形与相位，亮核、余光和紫色光晕分别沿按钮圆角路径取位，靠按钮轮廓裁切。转动方向可以把它们移到侧边、顶边或四个圆角。Prismatic Footlight 的投光覆盖整条下沿，底部光晕和亮边共享同一组颜色及动画周期。

Kraken 原片的拆解说明作者在 EEVEE 中编排关键帧和速度变化，再以 Cycles 渲染体积散射和随速度变化的气泡。按钮将这种远近关系转译为 HTML + CSS。每个气泡只保存初始坐标、相位、轨道半径等参数。浏览器按当前时间计算其位移、大小与亮度，前景散景和背景散射光分层绘制。导出的按钮离线即可运行。

Prismatic Refraction 的光芯与三层辉光沿同一条轨迹流动，宽层把色散投到按钮外侧。液态金属参考 AI 球的 Chrome 与 Chromatic Metal，使用双条宽银白反射、石墨暗面及窄倒角；外溢光弱于棱镜。[AI 球材质预设](https://github.com/LerSent001/orb/blob/main/src/presets.ts) · [AI Glow Button 光效参考](https://uberdesigner.ai/t/ai-glow-button)

## Grain Wave

沿用 Jakub Antalik 的 MIT 开源 Voice Glow 深色 Pill / Dither 渲染器与七色光场。亮核保留方形颗粒，暗部与边缘以细小圆点过渡，下层保留原渲染器的柔光。底边三峰跟随九秒语音示范的音节、收音与停顿，两翼稍后响应。七个色区沿底边交叠，主面板可调两色，其余五色在「更多颜色」里。鼠标经过颗粒时，轨迹附近的颗粒向两侧避让，约 0.42 秒后回位。触控和笔输入只播放动画。[Voice Glow 源码](https://github.com/Jakubantalik/Libraries.dev/tree/5dce62116d141d4d30b5ba52b9b2c98a565c8319/packages/voice-glow) · [原帖](https://x.com/Jakubantalik/status/2123457524070273426)

Shield Bloom 的默认亮核在底边的直线段内来回，采用 [tween.js 的正弦缓入缓出](https://github.com/tweenjs/tween.js/blob/main/src/Easing.ts)，每圈 5.2 秒。Deploy Glints 的双束光采用 [Magic UI Border Beam 的路径运动](https://github.com/magicuidesign/magicui/blob/main/apps/www/registry/magicui/border-beam.tsx)，以六秒绕过圆角，边线和模糊散光共用路径。

## Edge Tide

参考 sucodeee 的 SwiftUI Edge Glow 冰蓝／紫色段，底部内沿聚光，亮带沿两侧上行，最后整圈余光渐隐。默认每 7.25 秒自动循环，可调主辅光色、光区高度和周期。[Inspora 原帖](https://x.com/insporadesign/status/2125833315521380646)

## 悬停光效

指针移入或键盘 Tab 聚焦时点亮，移出或失焦后淡出。触屏可轻点按钮查看效果。在编辑器中可打开「预览悬停」，一边调参数一边看激活状态。复制出的按钮默认从静止状态开始，仅需 HTML 与 CSS。

| 预设 | 交互与参数 | 动态参考 |
| --- | --- | --- |
| Subscribe Glow | 激活时点亮莓红表面，粉白亮斑沿上沿移动，细小亮点和略微失焦的大颗粒从边缘浮出。可调点亮时长与粒子亮度。 | [Rive Glowing Interactive Subscribe Button](https://dribbble.com/shots/25687673-Rive-Glowing-Interactive-Subscribe-Button-Animation) |
| Deploy Glints | 两束反光横向往返，同时转过按钮上下沿。可调光束开角与入光时长。 | [Jhey 的旋光按钮](https://x.com/jh3yy/status/1720595836608872892) |

Spectral Edge 依据 [Sean 的 AI Glow Button](https://x.com/seanaiux/status/2122693663885344982) 分层绘制亮边、近光和扩散光。Prism Orbit 在悬停时显现与光边同相位的柔光，参考 [SVGator 渐变光边按钮](https://www.svgator.com/animation-templates/ui-elements/gradient-border-glow-animated-button-template)。

## Glass Lens

一层覆盖共享按钮的圆角玻璃。采用 Brooklyn Nicholson 的 [Glassen 0.1.0 光学着色器](https://github.com/OutThisLife/glassen)，保留七次分色采样、倒角和两组镜面高光。两条折光分别从左上、右下延伸进按钮内部，文字周围保留第一版的薄层反射。光带在横向运动时轻微改变深度，默认七秒一轮。侧边的窄光源通过圆角玻璃产生色散。编辑器与独立导出都按实际显示尺寸绘制，文字独立排版。折射和色散的默认值为 190 和 4，对应上游暗色预设。可调整双反光颜色、周期、曲线与圆角。[原帖](https://x.com/imbabybrooklyn/status/2129279745951207654) · [作者的移植说明](https://glassen.mintlify.app/porting)

复制的代码内嵌 WebGL 2 着色器和 MIT 许可，离线可用。WebGL 2 不可用时，CSS 绘制简化玻璃高光。同一页面的多个按钮共用一个 GPU 上下文。
