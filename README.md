# robotsix-ui

Shared UI component library for RobotSix deployed UIs.

## Installation

`@robotsix/ui` is distributed as a **git-based package** — there is no
public npm registry publish. Pin a git tag or commit SHA in your
`package.json`:

```json
"dependencies": {
  "@robotsix/ui": "git+https://github.com/damien-robotsix/robotsix-ui.git#v0.1.0"
}
```

**Requirements:** Node 20.19 or later. The Python helper (`robotsix_ui`)
requires Python 3.10 or later.

The `prepare` script builds the library automatically when you run
`npm install`, so no pre-built artifacts are committed to the
repository.

## Usage

### The config panel

This library owns the fleet's **only** settings renderer. A component does not
write its own — it mounts this one, driven by the `config/config.schema.json`
it already commits and the standard config HTTP surface it already exposes
(`GET`/`PUT /config`, `GET /config/versions`, `POST /config/rollback`). That is
what makes every RobotSix UI present the same fields the same way.

Fleet UIs are server-rendered pages with no bundler, so they use the
React-free build:

```html
<link rel="stylesheet" href="/static/robotsix-ui.css" />
<div id="settings"></div>
<script type="module">
  import { mountConfigPanel } from "/static/robotsix-ui-vanilla.js";
  mountConfigPanel(document.getElementById("settings"), { title: "Settings" });
</script>
```

React hosts get the same panel through a thin wrapper:

```tsx
import { ConfigPanel } from "@robotsix/ui";
import "@robotsix/ui/style.css";

<ConfigPanel baseUrl="/api" title="Settings" />;
```

The panel handles typed inputs, nested and repeatable sections, masked secrets
with merge-on-write, collapsible settings groups, changed-keys-only saves,
inline validation errors, and version history with rollback. An optional
`componentId` option auto-derives read-only keys for map entries (e.g.
`langfuse.projects`, `openrouter.keys`) and auto-populates a `project_id`
field inside object-valued map entries.

| Schema                                    | Renders as                                   |
| ----------------------------------------- | -------------------------------------------- |
| `"type": "integer"` / `"number"`          | `<input type="number">`                      |
| `"type": "boolean"`                       | `<input type="checkbox">`                    |
| `"enum": [...]`                           | `<select>`                                   |
| `"type": "object"`                        | a titled section, nested to any depth        |
| `"type": "array"` of objects              | repeatable section with add/remove           |
| `"format": "password", "writeOnly": true` | masked input + set/unset badge, never echoed |
| `"group": "…"`                            | grouped under a collapsible section header   |

## Standalone assets

Non-JS consumers (Python services, static sites, deployment scripts) can fetch
the built files directly from GitHub Releases — no npm required. Every version
tag publishes both the stylesheet and the JS bundle, plus a `SHA256SUMS`
manifest of their digests:

```
https://github.com/damien-robotsix/robotsix-ui/releases/download/v0.1.34/style.css
https://github.com/damien-robotsix/robotsix-ui/releases/download/v0.1.34/vanilla.js
https://github.com/damien-robotsix/robotsix-ui/releases/download/v0.1.34/SHA256SUMS
```

Replace `v0.1.34` with the desired version tag. If you are not using the
Python fetcher below, verify downloads against `SHA256SUMS` (the reference
`sha256sum -c` manifest) — each release's digests are published with it.

`style.css` is a single, self-contained stylesheet with all `--rsu-*` design
tokens, base reset, and component styles. `vanilla.js` is the framework-free
`@robotsix/ui/vanilla` build — an ES module exporting `mountConfigPanel`, with
no React and no bundler required. A component needs both: the stylesheet alone
styles a panel it has no way to mount.

```html
<link rel="stylesheet" href="/static/robotsix-ui.css" />
<div id="settings"></div>
<script type="module">
  import { mountConfigPanel } from "/static/robotsix-ui-vanilla.js";
  mountConfigPanel(document.getElementById("settings"));
</script>
```

The bundled Python fetcher `robotsix_ui.fetch_assets` (also exposed as
`python -m robotsix_ui fetch`) hardens these downloads: it retries server (5xx)
errors with exponential backoff, validates the version tag, rejects empty
bodies, and verifies every asset's SHA-256 digest against the `SHA256SUMS`
manifest published with the same release, failing closed on a missing,
malformed, or mismatching manifest. A minimal Python helper is included for
programmatic URL resolution:

```python
from robotsix_ui import css_url, vanilla_js_url

css_url("v0.1.34")
# → "https://github.com/damien-robotsix/robotsix-ui/releases/download/v0.1.34/style.css"
vanilla_js_url("v0.1.34")
# → "https://github.com/damien-robotsix/robotsix-ui/releases/download/v0.1.34/vanilla.js"
```

`fetch_assets` downloads both assets into a directory (with retry/backoff,
version-tag validation and an empty-file guard) and can verify each against an
expected SHA-256 digest before writing it, making the vendoring path
tamper-evident:

```python
from hashlib import sha256
from robotsix_ui import fetch_assets

written = fetch_assets(
    "static/", "v0.1.34",
    expected_checksums={
        "style.css": "<64-char hex sha256>",
        "vanilla.js": "<64-char hex sha256>",
    },
)
```

Assets not present in `expected_checksums` are written without verification
(checksum checking is opt-in). A downloaded asset can also be checked directly:

```
python -m robotsix_ui verify --file static/style.css --expected <64-char hex sha256>
```

Exit code is 0 on a match, 1 on mismatch.

## Documentation

- [The shared config panel](docs/config-panel/index.md) — mounting it, the schema
  keywords it reads, and the `x-deploy-plane` ownership annotation.
- [The shared app shell](docs/app-shell/index.md) — mounting the top-level navigation
  chrome, its options, and the React vs vanilla usage.
- [Shared dashboard utilities](docs/styles/utilities.md) — page layout, tables, lists,
  and form-layout CSS utilities for building consistent dashboard UIs.
- [Consuming robotsix-ui Styles](docs/styles/index.md) — how to import and customize
  the shared design tokens and base stylesheet in consumer repos.

## Development

```bash
npm install
npm test          # run tests
npm run typecheck # type-check
npm run lint      # lint
npm run build     # build the library
```

## License

MIT — see [LICENSE](./LICENSE).
