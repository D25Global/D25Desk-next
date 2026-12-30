# D25Desk Documentation

**Free, open-source macOS-style dock and menu bar for Windows 10 and 11**

Last updated: December 1, 2026

## 1. Overview

D25Desk replaces or supplements the Windows taskbar with a customizable,
native glass dock and optional macOS-style menu bar. It is built in Rust and
Win32, with a Tauri/React settings application and an Astro product website.

Core features include pinned, running and recent apps; app groups; window
previews; Genie minimize animation; file and folder drag-and-drop; search;
weather; system indicators; media controls; accessories; multiple dock
positions; and a personalized mascot experience.

Official project:

- Source: https://github.com/D25Global/D25Desk-next
- Website: https://www.d25.live
- Releases: https://github.com/D25Global/D25Desk/releases
- MIT License: https://github.com/D25Global/D25Desk-next/blob/main/LICENSE

## 2. Installation

Download `D25Desk-Setup.exe` only from the official D25Desk release page.
The installer installs for the current Windows user and normally does not
require administrator rights.

1. Run `D25Desk-Setup.exe`.
2. If SmartScreen warns about an unrecognized application, confirm the download
   came from the official release page. Choose **More info → Run anyway** only
   if you trust that source.
3. Open D25Desk from the Start menu.
4. Use **Dock** or **Settings** to configure position, appearance, menu-bar
   items, search, weather and optional features.

Supported platforms:

- 64-bit Windows 10 version 1903 or later
- 64-bit Windows 11

## 3. Build from source

Prerequisites:

- Rust with the MSVC toolchain
- Visual Studio C++ Build Tools
- Node.js 22 or later
- pnpm

Run the dock:

```powershell
cd D25Desk-next
cargo run -p d25desk
```

Press Ctrl+C to stop the dock. D25Desk should restore the Windows taskbar.

Restore the taskbar manually from a source build:

```powershell
cargo run -p d25desk -- --restore
```

Run Settings:

```powershell
cd apps/settings
pnpm install
pnpm tauri dev
```

Run the website:

```powershell
cd d25desk
pnpm install
pnpm dev
```

## 4. Build and quality checks

```powershell
pnpm --dir apps/settings install --frozen-lockfile
pnpm --dir apps/settings test
pnpm --dir apps/settings build
cargo fmt --all --check
cargo clippy --workspace --all-targets -- -D warnings
cargo test --workspace --locked
pnpm --dir d25desk install --frozen-lockfile
pnpm --dir d25desk build
```

Pull requests should include reproduction steps, expected and actual behavior,
Windows and D25Desk versions, and focused test evidence.

## 5. Privacy and local data

D25Desk has no user account, analytics or telemetry system. It does not send
usage data to a D25Desk-operated server.

Local files:

| Location | Contents |
|---|---|
| `%APPDATA%\D25Desk\config.json` | Settings and pinned apps |
| `%APPDATA%\D25Desk\search-history.tsv` | Optional ranked search history |
| `%LOCALAPPDATA%\D25Desk` | App icon, weather and wallpaper caches |
| `%LOCALAPPDATA%\D25Desk Wallpapers` | Verified slideshow images |

Optional network features:

- **Updates:** Downloads and installations are manual. D25Desk does not
  check or install updates automatically.
- **AI usage:** Existing local provider sign-ins or usage files can be used
  to request quota from Anthropic, OpenAI, Google, OpenCode or Z.ai.
- **Weather:** Open-Meteo and MET Norway receive an approximate, rounded
  location; BigDataCloud may resolve an authorized location.
- **Wallpapers:** Full-size images are downloaded from the project repository
  only after selection or opt-in automatic wallpaper changes.
- **Website:** The website uses no cookies, analytics or trackers. Vercel may
  retain normal server logs.

Controls:

- AI provider usage: **Settings → Menu bar → Show AI provider usage**
- Weather: **Settings → Dock → Show weather**
- Search history: **Settings → Search**
- Automatic wallpapers: **Settings → Wallpapers**

Full privacy policy:
https://www.d25.live/privacy

## 6. Security

Use the GitHub repository's **Security → Report a vulnerability** workflow to
make a private disclosure. Do not include credentials or vulnerability details
in public issues or pull requests. Include the affected version, Windows
build, reproduction steps and impact.

Supported builds:

- The latest published installer
- The `main` branch on a best-effort basis
- Production security fixes are delivered in newer releases

D25Desk runs as the signed-in user and does not require administrator rights
for normal installation. It does not patch Windows system files or registry
shell keys. Production binaries and installers use SignPath when configured,
and unsigned test/stage builds must not be treated as production releases.

Full security policy:
https://github.com/D25Global/D25Desk-next/blob/main/SECURITY.md

## 7. Troubleshooting

### Windows SmartScreen warning

Confirm the installer came from the official D25Desk releases page. Choose
**More info → Run anyway** only for an installer you trust. See the code-signing
policy: https://www.d25.live/code-signing-policy

### Dock appears on the wrong monitor

Open Settings → Dock and choose the primary display, a specific display or all
displays. Reopen Settings after monitor docking or display-layout changes.

### Taskbar does not return

Stop D25Desk, then start or use the restore command from a source build:

```powershell
cargo run -p d25desk -- --restore
```

### Reset settings

Stop D25Desk and back up `%APPDATA%\D25Desk\config.json`. Move or delete the
file, then restart D25Desk to create defaults. Caches are under
`%LOCALAPPDATA%\D25Desk`.

### Clear search history

Open Settings → Search and disable or clear history. The file is
`%APPDATA%\D25Desk\search-history.tsv`.

### Full-screen application remains covered

Confirm the application is using true full-screen mode, update to the latest
release, and report a screenshot or reproducible settings configuration.

## 8. Contributing

- Search existing issues and pull requests first.
- Discuss large features or architectural changes before implementation.
- Keep pull requests focused and avoid unnecessary dependencies.
- Run formatting, focused tests and relevant manual checks.
- Remove credentials and personal data from logs, screenshots and diagnostics.
- Update `CHANGELOG.md` for user-visible application changes.
- Documentation-only changes require link and wording checks.

Contributing guide:
https://github.com/D25Global/D25Desk-next/blob/main/CONTRIBUTING.md

## 9. License and attributions

D25Desk is licensed under the MIT License:
https://github.com/D25Global/D25Desk-next/blob/main/LICENSE

Dependency lockfiles are authoritative:

- `Cargo.lock` for Rust workspace dependencies
- `apps/settings/pnpm-lock.yaml` for Settings
- `d25desk/pnpm-lock.yaml` for the website

Public releases include a CycloneDX SBOM. Free code signing is provided by
SignPath.io with a certificate from the SignPath Foundation. Asset sources are
listed in `apps/settings/wallpapers/SOURCES.md`.

Full attribution guide:
https://github.com/D25Global/D25Desk-next/blob/main/ATTRIBUTIONS.md

## 10. Support

Open a GitHub issue for bugs or feature requests:
https://github.com/D25Global/D25Desk-next/issues

Include D25Desk version, Windows build, exact reproduction steps, expected
behavior, actual behavior and relevant screenshots or diagnostics. Never
attach credentials or personal data.
