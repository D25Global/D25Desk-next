# Privacy Policy

**Last updated:** December 1, 2026

D25Desk is designed to operate locally. It has no user accounts, analytics,
advertising or telemetry service, and it does not send collected usage data to
a D25Desk-operated server.

The version of this repository policy mirrors the user-facing policy published
at <https://www.d25.live/privacy>. If a difference exists, the website policy
should be considered the live product policy.

## Data D25Desk stores locally

| Location | Data |
|---|---|
| `%APPDATA%\D25Desk\config.json` | Settings and pinned apps |
| `%APPDATA%\D25Desk\search-history.tsv` | Locally ranked search history, when enabled |
| `%LOCALAPPDATA%\D25Desk` | App icon, weather and wallpaper caches |
| `%LOCALAPPDATA%\D25Desk Wallpapers` | Verified wallpaper images used by Windows slideshow |
| `config.json.before-import` | Previous settings retained after an import |

D25Desk reads Windows status for the app and menu-bar UI, including open
windows, display state, network and volume status, and media/accessory
information. This is used locally and is not sent to D25Desk.

## Network connections

Network features are optional and happen from the user's computer directly to
the relevant service:

### Updates

D25Desk does not check for or install updates automatically. Update downloads
are user-initiated from GitHub Releases. GitHub receives normal HTTP metadata
and the requester's IP address.

### AI provider usage

The menu bar can show usage for Claude Code, Claude Desktop data, Codex,
OpenCode, Gemini CLI, Antigravity or Z.ai. It reads credentials or usage files
already stored on the computer and sends only the data required to request
quota from the corresponding provider. D25Desk never decrypts unrelated
credentials or stores provider credentials.

- Claude, Codex and OpenCode data remain subject to their providers' privacy
  policies.
- Gemini/Antigravity requests use Google or the authenticated local
  Antigravity service on `127.0.0.1`.
- Z.ai requests use Z.ai's quota endpoint.
- Provider usage is checked while the indicator is visible, every five minutes,
  or after an explicit refresh.

Turn this off in **Settings → Menu bar → Show AI provider usage**.

### Weather

Weather uses Open-Meteo and, for temporary fallback needs, MET Norway.
Coordinates are rounded to two decimal places before requests. Automatic
location lookup may use BigDataCloud to resolve a city name. Weather is enabled
by default only for new configurations; existing disabled preferences remain
disabled.

Turn it off in **Settings → Dock → Show weather**.

### Wallpaper gallery

Gallery previews are bundled locally. Selecting a full wallpaper downloads its
image from the project's GitHub repository and caches it locally. GitHub
receives the requested URL and normal HTTP metadata. Selecting the automatic
wallpaper change option is opt-in and continues offline after cached images are
verified.

## Search and local history

Search runs on the user's PC. Search text is not sent to D25Desk or another
application. Browser search results open the user's browser only after the user
selects them. Opened results can be remembered in
`%APPDATA%\D25Desk\search-history.tsv` to improve ranking.

Clear or disable search history in **Settings → Search**.

## Controls and deletion

Users can control optional features from D25Desk Settings:

- Disable AI provider usage.
- Disable weather.
- Disable or clear search history.
- Disable automatic wallpaper changes.
- Import or copy diagnostics without location or user name.

Users can clear settings manually from `%APPDATA%\D25Desk` and caches from
`%LOCALAPPDATA%\D25Desk`. Uninstalling D25Desk may remove application caches and
offers an option to remove settings. Slideshow wallpapers under
`%LOCALAPPDATA%\D25Desk Wallpapers` remain by design so the current Windows
background continues to work.

## Website

The documentation website is hosted on Vercel and uses no cookies, analytics
or trackers. Vercel may retain standard server logs, such as IP addresses,
under its privacy policy. Download links lead to GitHub Releases, subject to
GitHub's privacy policy.

## Questions

Ask a privacy question through
[GitHub Issues](https://github.com/D25Global/D25Desk-next/issues). Never include
credentials or personal data in a public issue.
