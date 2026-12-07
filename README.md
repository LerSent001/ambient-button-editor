# Lumen · Ambient Button Editor

English · [简体中文](README.zh-CN.md) · [Open the editor](https://lersent001.github.io/ambient-button-editor/)

Edit light on a single button and copy it into your project. The 17 presets cover light flowing inside the button, moving highlights around its rim, refracted glass, and particles that respond to the pointer. The editor runs as a static site. Each preset keeps its own design in your browser.

## Try Grain Wave

[Open Grain Wave](https://lersent001.github.io/ambient-button-editor/?preset=grainwave) and move the mouse through the particles near the lower edge. Grains part along your path and settle back. The three crests ripple continuously under a simulated speech envelope. Touch and pen retain the ambient animation. No microphone permission is needed.

The pink theme color tints the centre-right and the sky blue tints the left. Adjacent pigments follow each edit. Expand **More colors** to set individual stops. Background, text, and corner radius belong to **Button**. Playback and zoom only affect the editor.

[Violet Lip](https://lersent001.github.io/ambient-button-editor/?preset=violetlip) recreates the lower-edge light from [Basit’s Figma button](https://x.com/basit_designs/status/1833989701575057584) in CSS. Hover or focus the button to reveal a narrow lilac highlight, a violet pool and fine rising sparks. Reveal time, light depth and spark intensity are adjustable.

## Use the button

| Export | Integration |
| --- | --- |
| HTML + CSS | Paste the snippet into a page. Grain Wave, Smoke Pill and Glass Lens also include a small renderer in a script tag. |
| React (JSX) | Save as `LumenButton.jsx`, import the default component and pass `label` or `onClick`. |
| Vue | Save as `LumenButton.vue`, import it into a Vue 3 component and pass `label` or listen for `@click`. |

Each export includes its own effect styles. The plain HTML runs offline, including in mobile browsers with the required rendering features. Glass Lens has a CSS fallback and Smoke Pill a Canvas fallback for browsers without WebGL 2. The [previous release](https://github.com/LerSent001/ambient-button-editor/tree/recipes-v5) contains the earlier Swift and Java WebView wrappers and their device-specific coverage.

Select **Agent JSON** in the export menu and click **Copy code** to copy the preset, settings and renderer version. To reproduce an edit, copy the JSON to `button.json`, check out the version linked in its `source` field, and run:

```sh
node scripts/render-recipe.mjs button.json > button.html
```

## Run locally

From the repository root, run `python3 -m http.server 8000 --directory dist` and open [localhost:8000](http://localhost:8000). The editor requires no build or package installation.

## Credits and contributing

Adaptations include Jakub Antalik’s Voice Glow for the dithered particles, Brooklyn Nicholson’s Glassen for the glass optics, Magic UI’s button and border effects, and tween.js easing for Shield Bloom. See the [third-party notices and license texts](THIRD_PARTY_NOTICES.md) and the [visual reference notes](README.zh-CN.md#原帖光效与定向粒子). Keep the copyright and permission notices when redistributing the corresponding code.

For a new preset, link its visual reference or upstream component, identify any borrowed code and its license, and keep the effect on the shared button. Define its parameters in `dist/effects.js`. Check the motion at straight and rounded corners, the duration range, and the standalone export before submitting a pull request.

With Node 22+ and a disposable Chrome profile started with remote debugging, run the browser checks against the local site. They exercise the clipboard and write temporary drafts to that profile.

```sh
CHROME_DEBUG_URL=http://127.0.0.1:9376 node scripts/verify.mjs http://localhost:8000/
CHROME_DEBUG_URL=http://127.0.0.1:9376 node scripts/verify-pixels.mjs http://localhost:8000/
```
