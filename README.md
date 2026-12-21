<div align="center">

<img src="assets/brand/d25desk.png" alt="D25Desk logo" width="180">

# D25Desk

### A customizable desktop dock and menu bar for Windows

D25Desk brings a polished macOS-inspired dock experience to Windows 10 and
Windows 11, with live app previews, a flexible menu bar, smart search and a
friendly personalized OZI mascot.

[![Windows](https://img.shields.io/badge/Windows-10%20%7C%2011-0067c0?style=for-the-badge&logo=windows&logoColor=white)](https://github.com/D25Global/D25Desk-next/releases)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](LICENSE)
[![Built with Rust](https://img.shields.io/badge/Built%20with-Rust-orange.svg?style=for-the-badge&logo=rust&logoColor=white)](https://www.rust-lang.org/)

**English** · [Español](README.es.md) · [Français](README.fr.md) · [فارسی](README.fa.md)

</div>

## Preview

<div align="center">

<img src="apps/dock/assets/mascot-custom/44c5b3-5-new_version.png" alt="OZI, the D25Desk mascot" width="260">

</div>

Meet **OZI**, D25Desk's friendly desktop companion. OZI appears for everyday
moments and celebrations, helping the workspace feel more personal.

<div align="center">

<img src="muelle/public/og-image.png" alt="D25Desk desktop dock preview" width="100%">

</div>

## Features

- A glass-style dock with smooth cursor-based icon magnification.
- Dock positioning on the left, bottom or right edge of the screen.
- Pinned, running and recent apps, window previews and app jump lists.
- App groups: drop one app onto another to create a grouped dock icon.
- The Genie minimize effect, live window thumbnails and configurable
  window-preview behavior.
- Drag-and-drop support for files, folders, downloads and the Recycle Bin.
- A customizable menu bar with clock, network, volume, battery, language,
  hidden tray icons and optional Search and Task View buttons.
- A Search window for apps, Settings, files, calculations, web searches and
  offline English definitions.
- Optional weather, system monitoring, music activity and accessory battery
  indicators.
- A personalized mascot experience with OZI and a built-in collection of
  alternate mascots.
- Light, Dark, Frosted Glass, Clear and Liquid Glass appearance styles.
- Separate D25Desk Settings app with live updates and nine interface languages.

The Genie effect is **on by default** and can be disabled in
**Settings → Windows**.

## Install

**[Download D25Desk-Setup.exe](https://github.com/D25Global/D25Desk-next/releases/latest/download/D25Desk-Setup.exe)**
for Windows 10 version 1903 or later, or Windows 11.

You can also browse [all D25Desk releases](https://github.com/D25Global/D25Desk-next/releases).

1. Run `D25Desk-Setup.exe`.
2. D25Desk installs for the current Windows user.
3. Open **D25Desk** from the Start menu, then select **Dock** or **Settings**
   to personalize the experience.

If Windows SmartScreen shows a warning, choose **More info → Run anyway**.
Only run installers obtained from D25Desk's official releases.

## Try it from source

### Prerequisites

- Windows 10 version 1903 or later, or Windows 11
- Rust with the MSVC toolchain
- Visual Studio C++ Build Tools
- Node.js 22 or newer
- pnpm

### Run the dock

From the repository root:

```powershell
cargo run -p muelle
```

The dock manages the Windows taskbar while it is running. Press **Ctrl+C** in
the terminal to exit.

To restore the taskbar manually:

```powershell
cargo run -p muelle -- --restore
```

### Run Settings

Keep the dock running, open a second terminal and run:

```powershell
cd apps\settings
pnpm install
pnpm tauri dev
```

Frontend changes hot-reload. Restart `tauri dev` after changing the Rust
backend. Settings changes are applied to the running dock.

## Build and test

See [CONTRIBUTING.md](CONTRIBUTING.md) for contribution requirements.

```powershell
cargo fmt --all -- --check
cargo test --workspace --locked
```

Build the Settings frontend:

```powershell
cd apps\settings
pnpm build
```

## Project layout

| Path | Purpose |
|---|---|
| `apps/dock` | Native Windows dock |
| `apps/settings` | Tauri desktop settings app |
| `crates/muelle-core` | Platform-independent layout and animation logic |
| `crates/muelle-shell` | Windows shell integration |
| `crates/muelle-config` | Shared settings and persistence |
| `crates/muelle-search` | Search window and search services |
| `muelle` | Astro website |

## Privacy

D25Desk is designed to keep local work on the device.

- Search runs locally. Typed searches are not sent to D25Desk servers.
- Weather, location search and optional AI provider usage are network features
  and can be disabled in Settings.
- AI usage queries read existing local provider sign-in state. Credentials stay
  local and are not stored by D25Desk.
- Updates are requested from GitHub Releases. Automatic update installation
  can be turned off in Settings.

For the full privacy policy, see [CONTRIBUTING.md](CONTRIBUTING.md) or the
Privacy section in the D25Desk website.

## License

D25Desk is released under the [MIT License](LICENSE).

## Community

- [Report an issue](https://github.com/D25Global/D25Desk-next/issues)
- [View releases](https://github.com/D25Global/D25Desk-next/releases)
- [Contribute](CONTRIBUTING.md)
