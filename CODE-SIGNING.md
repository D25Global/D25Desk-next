# Code signing and release publishing

This is the maintainer guide for signing D25Desk's Windows binaries and
publishing to WinGet. The public policy (who may commit, review and approve)
is at [www.d25.live/code-signing-policy](https://www.d25.live/code-signing-policy),
built from `d25desk/src/data/policies.ts`.

Free code signing is provided by [SignPath.io](https://signpath.io), with a
certificate from the SignPath Foundation.

## Signing modes

`scripts/Get-ReleaseSigningMode.ps1` chooses one of three modes before
anything is built:

| Trigger | Condition | Mode | Result |
|---|---|---|---|
| Version tag `vX.Y.Z` | SignPath is not configured | **Unsigned** | Builds a draft with an unsigned installer for manual review. The release clearly warns that Windows may show a SmartScreen warning. |
| Version tag `vX.Y.Z` | SignPath is configured | **Production** | Uses the `release-signing` policy. The certificate thumbprint must match `SIGNPATH_PRODUCTION_CERTIFICATE_THUMBPRINT`. |
| Actions > Release > *Run workflow*, `create_release` off | SignPath is configured | **Test** | Uses the `test-signing` policy. This isolated build never creates a GitHub release. |
| Actions > Release > *Run workflow*, `create_release` on and a version tag selected | Valid version tag | **Unsigned** or **Production** | Creates a versioned draft using the corresponding release-signing mode. |

The tag must match the workspace version in `Cargo.toml`, or the workflow
stops. Successful pushes to `main` run the checks, increment the patch version,
and dispatch this release workflow for the resulting version tag.

Publishing a draft requires the release notes to clearly disclose whether the
installer has verified production Authenticode signatures or is unsigned.
Publishing an unsigned draft requires the extra confirmation phrase
`publish unsigned` in `scripts/New-Release.ps1 -Publish`.

## Draft releases after code pushes

After a push to `main` passes CI, the `CI` workflow increments the patch
version, moves the bilingual `## [Unreleased]` notes into that version's
changelog section, and adds the pushed commit subject and short SHA to the
release notes. It commits the version metadata and tag to `main`, then
dispatches the `Release` workflow to build the installer and create a draft
GitHub Release.

The draft is not public until you review and publish it. Unsigned drafts retain
the `publish unsigned` confirmation. The workflow needs `contents: write` and
`actions: write` permissions and permission to push the version commit to
`main`; branch protection may need to allow that. Since the workflow pushes a
release-metadata commit to `main`, pull the updated branch before your next
local push.

## Repository configuration

| Name | Kind | Purpose |
|---|---|---|
| `SIGNPATH_ORGANIZATION_ID` | variable | SignPath organization. When it is unset, tag pushes stay unsigned. |
| `SIGNPATH_PROJECT_SLUG` | variable | SignPath project. |
| `SIGNPATH_SIGNING_POLICY_SLUG` | variable | Must be `release-signing` for public releases. |
| `SIGNPATH_PRODUCTION_CERTIFICATE_THUMBPRINT` | variable | 40-hex SHA-1 thumbprint of the production certificate, as confirmed in SignPath. |
| `SIGNPATH_API_TOKEN` | secret | API token for submitting signing requests. |
| `WINGET_TOKEN` | secret | **Classic** GitHub token with `public_repo` scope, used by WinGetCreate. Fine-grained tokens are not supported. |

## What a signed release does

`.github/workflows/release.yml` sends two signing requests, and each one is
approved by hand in SignPath:

1. **`binaries`** (`.signpath/binaries.xml`): `d25desk.exe` and
   `d25desk-settings.exe`. `scripts/Assert-Authenticode.ps1` then verifies
   both.
2. **`installer`** (`.signpath/installer.xml`): `D25Desk-Setup.exe`, rebuilt
   around the signed programs.

Each request waits up to one hour for approval. Native crash symbols (`.pdb`)
are kept as a separate 90-day artifact and are never published.

When enabled in Settings, D25Desk checks GitHub once a day for the latest
published release and prompts once for each newer version. Choosing Yes opens
the official D25Desk-next Releases page; downloads and installation remain
manual. Draft releases are not offered. The installer is unsigned until
production code signing is configured, so Windows may show a SmartScreen
warning. Users should download it only from the official D25Global release.
Tauri updater artifacts and signatures remain disabled; the app never runs an
update installer itself.

The artifact configurations in `.signpath/` are copies. To change them, go to
SignPath > Project > Artifact configurations > Edit, using the same slug.

## SBOM and build provenance

Each release attaches `D25Desk_<version>_sbom.cdx.json`, a CycloneDX SBOM of
the packages it is built from: the Rust crates in `Cargo.lock` and the
settings app's `pnpm-lock.yaml` (#149). The `sbom` job makes it with Syft
from those two files only.

The installer also gets two Sigstore attestations: build provenance (which
workflow and commit built it) and the SBOM. Anyone can check a download:

```
gh attestation verify D25Desk-Setup.exe --repo D25Global/D25Desk
```

They are free for public repositories and need no secret.

## WinGet

`.github/workflows/winget.yml` runs when a release is published, or by hand.
It validates the manifests and saves them as an artifact for 30 days. If
`WINGET_TOKEN` is missing, validation still succeeds and submission is skipped
with a warning. Add the secret (see above), then run the workflow manually with
the release tag and *Submit* enabled to open the WinGet PR.

## Checks that run in CI without credentials

The `ci.yml` workflow runs these on every push:

- `scripts/Test-CodeSigning.ps1`: the signing-policy logic.
- `scripts/Test-ReleaseAntivirus.ps1`: the release antivirus verification.
- `scripts/Test-WingetAutomation.ps1`: manifest generation.

None of them uses the network, credentials or trust changes.
