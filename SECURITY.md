# Security Policy

D25Desk is a native Windows application. We take security reports seriously
and prefer coordinated disclosure.

## Supported versions

| Version/track | Supported |
|---|---|
| Latest published release | Yes |
| `main` branch | Best-effort |
| Older published releases | Security fixes are provided in newer releases; not guaranteed for old versions |
| Unsigned test or stage installers | Not supported for production use |

Before reporting, install the latest release and confirm that the issue is not
already documented in the [code-signing policy](CODE-SIGNING.md) or
[troubleshooting guide](FAQ.md).

## Report a vulnerability

Do **not** report suspected vulnerabilities in a public issue or pull request.
Use GitHub's private vulnerability-reporting workflow:

1. Open the repository's **Security** tab.
2. Choose **Report a vulnerability**.
3. Select this repository and complete the advisory form.

Include a clear description, affected version, Windows version/build,
reproduction steps, impact, and any relevant logs or screenshots. Remove
credentials, personal data and tokens before attaching evidence.

For a report that cannot use GitHub's private advisory workflow, contact the
maintainers through a repository issue marked only with “security contact
needed”; do not disclose vulnerability details in that issue.

We will acknowledge reports when practical, assess severity and impact, prepare
a fix, and coordinate a disclosure date with the reporter. Timelines depend on
the complexity and availability of a maintainer, but we aim to respond promptly
and keep reporters informed.

## Permissions and system integration

D25Desk runs as the signed-in Windows user and does not require administrator
rights for normal installation or operation.

- It hides or restores the Windows taskbar and may temporarily change relevant
  window-transition preferences for the Genie minimize effect.
- It reads app, window, display, network, volume, media and accessory state
  through Windows APIs.
- It reads its own configuration and cache under `%APPDATA%\D25Desk` and
  `%LOCALAPPDATA%\D25Desk`.
- It may read existing local credentials from supported AI clients only to
  request plan usage. Credentials are not written or stored by D25Desk.
- It does not request elevated privileges and does not patch Windows system
  files or shell registry keys.

Network features are optional and are described in [PRIVACY.md](PRIVACY.md).
The application does not have an update service, telemetry service or user
account system.

## Build and release security

- CI runs Rust formatting, Clippy, workspace tests, Settings checks and
  installer/release validation.
- Production binaries and installers use SignPath when configured. Unsigned
  stage or test installers are clearly identified and must not be treated as
  production releases.
- Public releases include release provenance and a CycloneDX SBOM.
- Maintainers should verify downloaded installers using the release
  checksums/signature and Sigstore provenance described in
  [CODE-SIGNING.md](CODE-SIGNING.md).

Never install D25Desk from an unofficial mirror. Only use the official
D25Global GitHub releases or the documented source build.
