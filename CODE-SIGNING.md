# Code signing and release publishing

This is the maintainer guide for signing Muelle's Windows binaries and
publishing to WinGet. The public policy (who may commit, review and approve)
is at [muelle.crafter.run/code-signing-policy](https://muelle.crafter.run/code-signing-policy),
built from `muelle/src/data/policies.ts`.

Free code signing is provided by [SignPath.io](https://signpath.io), with a
certificate from the SignPath Foundation.

## Signing modes

`scripts/Get-ReleaseSigningMode.ps1` chooses one of three modes before
anything is built:

| Trigger | Condition | Mode | Result |
|---|---|---|---|
| Tag push `vX.Y.Z` | SignPath is not configured | **Unsigned** | Builds an unsigned draft for review only. Do not publish it for general users. If the updater key is also absent, the draft contains manual-download assets only and no `latest.json`. |
| Tag push `vX.Y.Z` | SignPath is configured | **Production** | Uses the `release-signing` policy. The certificate thumbprint must match `SIGNPATH_PRODUCTION_CERTIFICATE_THUMBPRINT`. |
| Actions > Release > *Run workflow* | SignPath is configured | **Test** | Uses the `test-signing` policy. This is an isolated build: it never creates a GitHub release and never uses the updater key. |

The tag must match the workspace version in `Cargo.toml`, or the workflow
stops.

Publishing a draft requires the release notes to confirm that production
Authenticode signatures were verified. Unsigned drafts are blocked by
`scripts/New-Release.ps1 -Publish`.

## Repository configuration

| Name | Kind | Purpose |
|---|---|---|
| `SIGNPATH_ORGANIZATION_ID` | variable | SignPath organization. When it is unset, tag pushes stay unsigned. |
| `SIGNPATH_PROJECT_SLUG` | variable | SignPath project. |
| `SIGNPATH_SIGNING_POLICY_SLUG` | variable | Must be `release-signing` for public releases. |
| `SIGNPATH_PRODUCTION_CERTIFICATE_THUMBPRINT` | variable | 40-hex SHA-1 thumbprint of the production certificate, as confirmed in SignPath. |
| `SIGNPATH_API_TOKEN` | secret | API token for submitting signing requests. |
| `TAURI_SIGNING_PRIVATE_KEY`, `TAURI_SIGNING_PRIVATE_KEY_PASSWORD` | secrets | Minisign key for the auto-updater signature (`.sig`). The public key is in `apps/settings/src-tauri/tauri.conf.json`. |
| `WINGET_TOKEN` | secret | **Classic** GitHub token with `public_repo` scope, used by WinGetCreate. Fine-grained tokens are not supported. |

## What a signed release does

`.github/workflows/release.yml` sends two signing requests, and each one is
approved by hand in SignPath:

1. **`binaries`** (`.signpath/binaries.xml`): `muelle.exe` and
   `muelle-settings.exe`. `scripts/Assert-Authenticode.ps1` then verifies
   both.
2. **`installer`** (`.signpath/installer.xml`): `Muelle-Setup.exe`, rebuilt
   around the signed programs.

The installer must be signed **before** the updater `.sig` is created. If it
isn't, the auto-updater rejects the update. Each request waits up to one hour
for approval. Native crash symbols (`.pdb`) are kept as a separate 90-day
artifact and are never published.

The updater signature and `latest.json` are attached only when
`TAURI_SIGNING_PRIVATE_KEY` is configured and the build produces the matching
`.sig`. Without that key, releases contain the installer, stable download name
and SBOM; users must update by downloading each new installer manually.

The artifact configurations in `.signpath/` are copies. To change them, go to
SignPath > Project > Artifact configurations > Edit, using the same slug.

## SBOM and build provenance

Each release attaches `Muelle_<version>_sbom.cdx.json`, a CycloneDX SBOM of
the packages it is built from: the Rust crates in `Cargo.lock` and the
settings app's `pnpm-lock.yaml` (#149). The `sbom` job makes it with Syft
from those two files only.

The installer also gets two Sigstore attestations: build provenance (which
workflow and commit built it) and the SBOM. Anyone can check a download:

```
gh attestation verify Muelle-Setup.exe --repo crafter-station/Muelle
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
