# D25Desk FAQ and Troubleshooting

## Installation

### Which Windows versions are supported?

D25Desk supports 64-bit Windows 10 version 1903 or later and Windows 11.

### The installer requires no administrator rights. Is that correct?

Yes. The normal installer installs D25Desk for the current Windows user.
Windows or antivirus policy in a managed environment may still block execution.

### Windows SmartScreen warns that the app is not recognized

Choose **More info → Run anyway** only if the installer was downloaded from
the official D25Desk GitHub releases page. D25Desk uses SignPath code signing
for configured production releases, while unsigned test/stage builds may
intentionally show warnings. See [CODE-SIGNING.md](CODE-SIGNING.md).

### How do I uninstall or remove D25Desk?

Use **Windows Settings → Apps → Installed apps** and select D25Desk. The
uninstaller restores the Windows taskbar and asks whether to remove settings.
You can also remove application caches manually from
`%LOCALAPPDATA%\D25Desk`; slideshow wallpapers intentionally remain under
`%LOCALAPPDATA%\D25Desk Wallpapers` so the existing desktop background keeps
working.

## Runtime behavior

### D25Desk restored or hid the wrong taskbar state

Quit D25Desk normally and confirm the taskbar is restored. A guardian process
monitors the dock and attempts to restore the taskbar if the dock stops
unexpectedly. If it remains incorrect, run:

```powershell
cargo run -p d25desk -- --restore
```

This command applies only to a source build.

### The Dock appears on the wrong monitor

Open **D25Desk Settings → Dock** and choose the primary display, a specific
display or all displays. Display scaling and monitor numbering can change after
sleep, docking or remote-desktop sessions; reopen Settings after the display
layout settles.

### The taskbar is not restored after an unexpected exit

Stop all running D25Desk processes, then use the source restore command above
or reinstall the current official release. Do not edit Windows shell registry
keys; D25Desk does not patch them.

### D25Desk does not appear after startup

Check Windows startup/task-manager settings for D25Desk and verify that no
third-party taskbar or shell utility is overriding window visibility. Quit and
restart D25Desk once, then reproduce from a source build if necessary.

### Full-screen games or videos are covered

D25Desk should detect full-screen applications and hide itself. If it remains
visible, verify the display is set to true full-screen mode and update
D25Desk to the latest release.

## Settings and data

### Where are settings stored?

The main settings file is `%APPDATA%\D25Desk\config.json`. Caches are stored
under `%LOCALAPPDATA%\D25Desk`.

### How do I reset settings?

Back up `%APPDATA%\D25Desk\config.json`, then move or delete that file while
D25Desk is stopped. Restart D25Desk to generate defaults. Keep settings
imports and exported diagnostics in a private location.

### How do I clear search history?

Open **Settings → Search** and disable search history or use the clear action.
The history file is `%APPDATA%\D25Desk\search-history.tsv`.

### How do I stop AI usage or weather requests?

- AI usage: **Settings → Menu bar → Show AI provider usage**
- Weather: **Settings → Dock → Show weather**

## Privacy and security

### Does D25Desk collect telemetry?

No. D25Desk has no account, analytics or telemetry service and does not send
usage data to a D25Desk-operated server. Optional network features may contact
AI providers, weather services, GitHub or wallpaper hosting. See
[PRIVACY.md](PRIVACY.md).

### Why does D25Desk need an AI provider credential?

It does not store or decrypt unrelated credentials. For supported providers,
it can read an existing local sign-in to request only the provider's plan
usage. You can disable provider usage from Settings.

### How should I report a suspected vulnerability?

Use the repository **Security → Report a vulnerability** private advisory
workflow. Do not post credentials or vulnerability details in a public issue.
See [SECURITY.md](SECURITY.md).

## Building and development

### What tools are required?

Install Rust with the MSVC toolchain, Visual Studio C++ Build Tools, Node.js
and pnpm. See [CONTRIBUTING.md](CONTRIBUTING.md) for commands.

### The Settings frontend builds but the workspace does not

On Windows, build the Settings frontend before workspace checks because the
Tauri application embeds it:

```powershell
pnpm --dir apps/settings install --frozen-lockfile
pnpm --dir apps/settings build
cargo test --workspace --locked
```

### Which command runs the dock from source?

```powershell
cargo run -p d25desk
```

Press Ctrl+C to stop it. The taskbar should be restored automatically.

### Where do I report bugs or request features?

Open a repository issue and include D25Desk version, Windows build,
reproduction steps, expected behavior and actual behavior. Remove personal
data and credentials from screenshots and diagnostics.
