# Lumen · Button Glow Editor

[Open the editor](https://lersent001.github.io/button-glow-editor/)

Lumen is a browser-based editor for the light effects used on AI buttons. Its 17 presets apply moving highlights, inner glows, glass reflections, and particles to a shared button. Choose a preset, adjust its colors and motion in the live preview, then copy the result into your project.

[![The Button Glow Editor showing the preset gallery, a live button preview, and the style controls](docs/images/button-glow-editor.png)](https://lersent001.github.io/button-glow-editor/)

## Export a button

| Export | Integration |
| --- | --- |
| HTML + CSS | Paste the snippet into a page. Grain Wave, Smoke Pill and Glass Lens also include a small renderer in a script tag. |
| React (JSX) | Save as `LumenButton.jsx`, import the default component and pass `label` or `onClick`. |
| Vue | Save as `LumenButton.vue`, import it into a Vue 3 component and pass `label` or listen for `@click`. |

Each export includes its own effect styles. The plain HTML runs offline, including in mobile browsers with the required rendering features. Glass Lens has a CSS fallback and Smoke Pill a Canvas fallback for browsers without WebGL 2.

Select **Agent JSON** in the export menu and click **Copy code** to copy the preset, settings and renderer version. To reproduce an edit, copy the JSON to `button.json`, check out the version linked in its `source` field, and run:

```sh
node scripts/render-recipe.mjs button.json > button.html
```

## Run locally

From the repository root, run `python3 -m http.server 8000 --directory dist` and open [localhost:8000](http://localhost:8000). The editor requires no build or package installation.

## Design credits

Violet Lip is a CSS recreation of the lower-edge light in Basit A. Khan’s [Figma button study](https://x.com/basit_designs/status/1833989701575057584). Grain Wave adapts the particle renderer from Jakub Antalik’s [Voice Glow](https://github.com/Jakubantalik/Libraries.dev/tree/5dce62116d141d4d30b5ba52b9b2c98a565c8319/packages/voice-glow).

The [preset credits](THIRD_PARTY_NOTICES.md#design-credits) name the creators and link to their work. The [third-party code notices](THIRD_PARTY_NOTICES.md#code-licenses) identify the components adapted here and include their licenses.

## Contributing

Report a bug or suggest a visual reference in [GitHub Issues](https://github.com/LerSent001/button-glow-editor/issues).

For a new preset, link its visual reference or upstream component, identify any borrowed code and its license, and keep the effect on the shared button. Define its parameters in `dist/effects.js`. Check the motion at straight and rounded corners, the duration range, and the standalone export before submitting a pull request.

With Node 22+ and a disposable Chrome profile started with remote debugging, run the browser checks against the local site. They exercise the clipboard and write temporary drafts to that profile.

```sh
CHROME_DEBUG_URL=http://127.0.0.1:9376 node scripts/verify.mjs http://localhost:8000/
CHROME_DEBUG_URL=http://127.0.0.1:9376 node scripts/verify-pixels.mjs http://localhost:8000/
```
