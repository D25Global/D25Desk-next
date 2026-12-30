# License and Third-Party Attributions

D25Desk is distributed under the MIT License. The full license is in
[LICENSE](LICENSE).

## Project dependencies

D25Desk is a Rust and TypeScript/React application. Authoritative package
versions and dependency lockfiles are maintained in:

- `Cargo.toml` and `Cargo.lock` for Rust workspace dependencies
- `apps/settings/pnpm-lock.yaml` for the Settings app
- `d25desk/pnpm-lock.yaml` for the website

Public release artifacts include a CycloneDX software bill of materials
(SBOM) covering the Rust crates and Settings JavaScript packages. The SBOM is
the authoritative dependency list for each published build.

## Development and runtime services

The following third-party services may receive requests described by
[PRIVACY.md](PRIVACY.md):

- GitHub and GitHub Actions
- SignPath Foundation and SignPath
- Open-Meteo
- MET Norway
- BigDataCloud
- Anthropic, OpenAI, Google, OpenCode and Z.ai
- Vercel for website hosting

Each provider applies its own terms and privacy policy. D25Desk does not claim
ownership of third-party trademarks, service names or data.

## Assets

Wallpaper sources and asset notes are documented in
[`apps/settings/wallpapers/SOURCES.md`](apps/settings/wallpapers/SOURCES.md).
Brand artwork, mascots and UI assets belong to D25Global and the D25Desk
contributors unless a source file or accompanying license says otherwise.

## Code signing

Free code signing is provided by SignPath.io with a certificate from the
SignPath Foundation. Signing is governed by the repository policy at
[CODE-SIGNING.md](CODE-SIGNING.md) and the public policy at
<https://www.d25.live/code-signing-policy>.
