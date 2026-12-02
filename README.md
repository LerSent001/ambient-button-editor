# 氛围按钮编辑器

[Lumen 在线编辑器](https://lersent001.github.io/ambient-button-editor/)

选择预设，修改文字、双色光效、动画周期、圆角、外部光晕和字号，点击「复制成品代码」，将整段代码粘贴进页面。预览缩放、网格及暂停只影响画布。浏览器在本机自动保存各款参数，刷新后可继续调整。重置仅恢复当前预设。手机上滚动到参数区时，画布会停靠在顶部。

## 本地运行

在仓库根目录运行 `python3 -m http.server 8000 --directory dist`，浏览器打开 `http://localhost:8000`。无需安装前端依赖。

## 贡献

在 dist/effects.js 中添加或调整预设，填写分类、来源、中文说明及默认参数。通过 dist/index.html 检查不同颜色、边角、速度和文字长度，将导出代码单独保存为 HTML 确认预览一致，再提交 PR。每个预设必须能指出具体的复刻对象，或基于已有的同类开源按钮组件改编。普通背景纹理不能作为收录依据。

## 浏览器验收

在独立 Chrome 测试配置中启用远程调试，启动本地站后执行 `CHROME_DEBUG_URL=http://127.0.0.1:9376 node scripts/verify.mjs http://127.0.0.1:8000/`（Node 22 或以上）。该测试在目标站点的测试配置中写入草稿并使用剪贴板，请使用临时浏览器配置。

测试逐一调整 19 款按钮，从剪贴板读回代码，在空白 iframe 中运行，并比较预览与导出在五个动画时刻的渲染属性。另检查配色、周期、重置、暂停、减少动态效果、草稿恢复、手机参数区与预览同时可见。

专属参数按预设显示。内光可调光源高度，流光边可调宽度，反射带可调角度，下沿投光可调光带宽度。参数同时作用于预览、独立导出与本地草稿。

使用同一 Chrome 调试地址运行 `node scripts/verify-pixels.mjs <站点地址>`，逐款比较三个动画时刻下的编辑器按钮截图，以及从剪贴板粘贴到独立网页后的截图。测试统一取景倍率与底色，并在宿主页添加通用按钮及图标样式。每张 300 × 140 图容许单色通道最大 4/255、整张图所有通道差值合计最多 400。

Inner Horizon 的方向在 0–360° 间连续可调，原 Polar Aperture 链接打开同一预设的上沿状态。Smoke Pill 根据 MetalForge 公开预览独立重建；烟丝遮罩由 scripts/render-smoke.py 使用 NumPy 与 Pillow 离线生成，复制代码时内嵌，运行时无需外部依赖。

## MetalForge 交互按钮

根据公开预览观察动作后独立实现。下列按压交互的复制结果包含内联 SVG、CSS 和一小段原生 JavaScript。将整段粘贴到允许执行脚本的 HTML 中即可使用。状态胶囊只需要 HTML 和 CSS。

| 预设 | 操作与专属参数 | 原型 |
| --- | --- | --- |
| Capsule States | 切换思考、聆听、监测，调整点阵亮度。自定义文案可以独立保留。 | [Capsule States](https://metalforge.xyz/capsules) |
| Swarm | 按住并移动，萤群跟随触点，可以调整聚集半径。 | [Swarm button](https://metalforge.xyz/buttons/swarm) |
| Tesla | 按住产生分叉电弧，松开留下电痕，可以调整电弧跨度。 | [Tesla button](https://metalforge.xyz/buttons/tesla) |
| Fireworks | 点按发射单枚烟花，可调整爆开半径，默认采用浅黄绿色。 | [Fireworks button](https://metalforge.xyz/buttons/fireworks) |


## 原帖光效与定向粒子

以下五款均可直接复制为 HTML + CSS。圆钮的角度控制转动反光，卡片与粒子款的角度控制转动光源所在的边。0° 从底部照入，90° 从左侧照入，180° 从顶部照入。

| 预设 | 动作和可调参数 | 参考 |
| --- | --- | --- |
| Prism Home | 左侧 Home 徽章的色散高光在约 5 秒内展开、回落。可调反光角度和环宽。 | [tojawuzik 原帖](https://x.com/tojawuzik/status/2030958608112902316) |
| Liquid Send | 右侧发送圆钮的银色反射、暗带和细小色散沿环变化，周期约 3.34 秒。可调反光角度和环宽。 | [Brett 原帖](https://x.com/BrettFromDJ/status/2002114751078543846) |
| Grainient Shift | 将轮播里的金绿、玫红、蓝和紫四组卡片光场压进同一条局部光带，约 7.25 秒换完一轮。可调角度和光区高度。 | [Basit 原帖](https://x.com/basit_designs/status/2099771881159098710) |
| Shield Bloom | 保留 Secure Shield 卡片底边往返的粉白亮核、紫色漫反射与细纹理。可调角度和光区高度。 | [Alex 原帖](https://x.com/alex_barashkov/status/1720489133401895106) |
| Rising Motes | 依据按钮粒子发射器的做法编排独立光点，支持方向、6–44 个粒子与上升高度。 | [CSS Button Particles](https://bewelge.github.io/CSS-Button-Particles/) |

两款圆形反光在 dist/rim-profiles.js 中保存视频样本的角向色标，运行时由 CSS 锥形渐变和相邻相位叠化重建。复制结果包含完整色标和关键帧。使用 OpenCV、NumPy 和 Pillow 可从参考视频重新采样，命令为 `python3 scripts/sample-rim-profiles.py home.mp4 send.mp4`。
