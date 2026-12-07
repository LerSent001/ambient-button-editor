# Lumen · Button Glow Editor · 氛围按钮编辑器

English · [简体中文](README.zh-CN.md) · [Open the editor](https://lersent001.github.io/ambient-button-editor/)

Give a button the glow of an AI interface with light flowing across its surface, highlights tracing its edges, or fine particles rising from within. Choose a preset, adjust its colors and motion in the live preview, then copy the code into your project.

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

Thank you to the designers and open-source maintainers behind these effects. Find the original creator, their profile and the source for each of the 17 presets in the [design credits](THIRD_PARTY_NOTICES.md#design-credits--设计致谢). For reused code, keep the accompanying [copyright and license notices](THIRD_PARTY_NOTICES.md#code-and-licenses--代码与许可).

For a new preset, link its visual reference or upstream component, identify any borrowed code and its license, and keep the effect on the shared button. Define its parameters in `dist/effects.js`. Check the motion at straight and rounded corners, the duration range, and the standalone export before submitting a pull request.

With Node 22+ and a disposable Chrome profile started with remote debugging, run the browser checks against the local site. They exercise the clipboard and write temporary drafts to that profile.

```sh
CHROME_DEBUG_URL=http://127.0.0.1:9376 node scripts/verify.mjs http://localhost:8000/
CHROME_DEBUG_URL=http://127.0.0.1:9376 node scripts/verify-pixels.mjs http://localhost:8000/
```
