<div align="center">

<!-- <img src="assets/brand/d25desk.png" alt="D25Desk logo" width="180"> -->
<!-- <img width="1918" height="820" alt="image" src="https://github.com/user-attachments/assets/e21c1dd8-2400-4017-86e0-940ed476670e" /> -->
<img width="1892" height="229" alt="{B62C826C-B705-4548-9913-A93FFDBA988A}" src="https://github.com/user-attachments/assets/1af794ce-5e35-43fc-ad7e-9f385db77fb1" />



  D25Desk replaces the Windows taskbar with a customizable dock and an optional
  macOS-style menu bar.

### A customizable desktop dock and menu bar for Windows

D25Desk brings a polished macOS-inspired dock experience to Windows 10 and
Windows 11, with live app previews, a flexible menu bar, smart search and a
friendly personalised OZI mascot.

[![Windows](https://img.shields.io/badge/Windows-10%20%7C%2011-0067c0?style=for-the-badge&logo=windows&logoColor=white)](https://github.com/D25Global/D25Desk-next/releases)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](LICENSE)
[![Built with Rust](https://img.shields.io/badge/Built%20with-Rust-orange.svg?style=for-the-badge&logo=rust&logoColor=white)](https://www.rust-lang.org/)

**English** · [Español](README.es.md) · [Français](README.fr.md) · [فارسی](README.fa.md)

</div>

## Preview

<div align="center">

<!-- <img src="apps/dock/assets/mascot-custom/44c5b3-5-new_version.png" alt="OZI, the D25Desk mascot" width="260"> -->

</div>

Meet **OZI**, D25Desk's friendly desktop companion. OZI appears for everyday
moments and celebrations, helping the workspace feel more personal.

<div align="center">

<!-- <img src="muelle/public/og-image.png" alt="D25Desk desktop dock preview" width="100%"> -->
<!-- <img width="1920" height="1080" alt="{46E7A76D-BA1D-423B-911B-C924D008CE26}" src="https://github.com/user-attachments/assets/40e67bc9-6050-447d-993c-c0a9cae4071b" /> -->

<img width="1672" height="941" alt="Desktop Upgrade_ Taskbar to Glass Dock" src="https://github.com/user-attachments/assets/399564c1-315b-49e3-83d0-2455a27182eb" />

<img width="1920" height="705" alt="{D695C282-9E89-47D0-8ED4-376976C1135D}" src="https://github.com/user-attachments/assets/86de28ff-3f66-4e63-8e95-60503cb61112" />
<img width="1920" height="1080" alt="{32149ACE-BC4F-4117-9389-FD0E05CB0608}" src="https://github.com/user-attachments/assets/c8a19517-82d9-4d33-8fb2-21a03b6da2c9" />
<img width="1920" height="1080" alt="{EC455C5E-2ED4-4E86-BE4C-482BC6CECA89}" src="https://github.com/user-attachments/assets/50184d13-7d23-44d8-a825-78ed7e69f695" />



<!-- <img width="1920" height="1080" alt="{B262BA31-9AA4-424E-A9DA-CEAB570B2192}" src="https://github.com/user-attachments/assets/3a983f20-9ebe-4d11-b933-3cfa93306d5f" /> -->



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

The Genie effect is **on by default** and can be turned off in Settings → Windows.
While enabled, D25Desk temporarily disables Windows window transitions for
tracked windows so its minimize animation can run; those transitions are
restored when D25Desk exits.

## Install

**[Download D25Desk-Setup.exe](https://github.com/D25Global/D25Desk/releases/latest/download/D25Desk-Setup.exe)**
(Windows 10 version 1903 or later, or Windows 11; 64-bit) or pick a version from
[Releases](https://github.com/D25Global/D25Desk/releases).

1. Run `D25Desk-Setup.exe`. It installs for your user only: no administrator
   rights, no wizard, about two seconds.
2. D25Desk is new, so Windows SmartScreen may not recognize it yet and say it
   protected your PC. Choose **More info → Run anyway**. See the
   [code-signing policy](https://www.d25.live/code-signing-policy).
3. Open **D25Desk** from the Start menu, then choose **Dock** to
   personalize the dock and top menu bar.

1. Run `D25Desk-Setup.exe`.
2. D25Desk installs for the current Windows user.
3. Open **D25Desk** from the Start menu, then select **Dock** or **Settings**
   to personalize the experience.

If Windows SmartScreen shows a warning, choose **More info → Run anyway**.
Only run installers obtained from D25Desk's official releases.

## Try it from source

### Prerequisites

- Windows 10 (version 1903 or later) or Windows 11. On Windows 10, D25Desk uses
  the system host backdrop blur when Windows Transparency effects are on and
  falls back to solid panels otherwise.
- Rust with the MSVC toolchain and Visual Studio C++ Build Tools
- Node.js and pnpm

### Run the dock

From the repository root:

```powershell
cargo run -p d25desk
```

The dock hides the taskbar while it is running. Press **Ctrl+C** in the
terminal to exit; D25Desk should restore the taskbar automatically. If you need
to restore it manually:

```powershell
cargo run -p d25desk -- --restore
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
| `crates/d25desk-core` | Platform-independent layout and animation logic |
| `crates/d25desk-shell` | Windows shell integration |
| `crates/d25desk-config` | Shared settings and persistence |
| `crates/d25desk-search` | Search window, run by the dock as a process of its own |
| `d25desk` | Astro website |

## Privacy

D25Desk collects no data, has no telemetry and never sends anything to the
project. Its network features are optional:

- **Updates:** D25Desk does not check for or install updates automatically.
  Download a release from GitHub and run its installer manually; existing
  settings are preserved.
- **AI provider usage:** while a supported client is running, D25Desk reads its
  existing local sign-in and asks that provider for available plan limits
  every five minutes while visible, or when you press Refresh. For Gemini CLI
  and Antigravity, Gemini Pro and Flash quotas are shown separately when
  available; Antigravity is queried through its local service. Credentials stay
  in memory and are never stored by D25Desk.
  Claude Desktop's optional fallback reads only local account metadata and
  saved quota observations; it never decrypts Desktop credentials or adds HTTP
  requests. Missing, ambiguous or expired observations are not displayed.
  For Z.ai Coding Plan, D25Desk reads
  the key from OpenCode's local `auth.json` or `ZAI_API_KEY` /
  `ZHIPU_API_KEY`, then sends it to Z.ai's quota service. Turn usage queries
  off in Settings → Menu bar → *Show AI provider usage*.

For the full policy, see [PRIVACY.md](PRIVACY.md) or
[www.d25.live/privacy](https://www.d25.live/privacy).

## Documentation

- [Security policy](SECURITY.md)
- [Privacy policy](PRIVACY.md)
- [Contributing guide](CONTRIBUTING.md)
- [FAQ and troubleshooting](FAQ.md)
- [Changelog](CHANGELOG.md)
- [License](LICENSE)
- [License and third-party attributions](ATTRIBUTIONS.md)
- [Code-signing and release guide](CODE-SIGNING.md)
- [Download this documentation](https://www.d25.live/D25Desk-Documentation.md)

## License

D25Desk is released under the [MIT License](LICENSE). Third-party
dependencies and asset sources are listed in [ATTRIBUTIONS.md](ATTRIBUTIONS.md).
