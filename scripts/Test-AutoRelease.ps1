$ErrorActionPreference = 'Stop'
$scriptPath = Join-Path $PSScriptRoot 'Prepare-AutoRelease.ps1'
$root = Join-Path ([IO.Path]::GetTempPath()) "d25desk-auto-release-$([guid]::NewGuid())"
New-Item -ItemType Directory -Path $root | Out-Null

try {
    $cargo = @'
[workspace.package]
version = "0.1.44"
'@
    $changelog = @'
# Changelog

## [Unreleased]

### English

- Existing English note.

### Español

- Nota existente.

## [0.1.44]

### English

- Previous release note.
'@
    Set-Content -LiteralPath (Join-Path $root 'Cargo.toml') -Value $cargo -Encoding UTF8
    Set-Content -LiteralPath (Join-Path $root 'CHANGELOG.md') -Value $changelog -Encoding UTF8

    $release = & $scriptPath -RepoRoot $root -CommitSubject 'Add OZI as the default mascot' `
        -CommitSha '0123456789abcdef0123456789abcdef01234567'
    if ($release.Version -cne '0.1.45' -or $release.PreviousVersion -cne '0.1.44') {
        throw 'The automatic release did not increment the patch version.'
    }
    $updated = [System.IO.File]::ReadAllText((Join-Path $root 'CHANGELOG.md'))
    foreach ($expected in @(
        '## [Unreleased]',
        '## [0.1.45]',
        '- Existing English note.',
        '- Nota existente.',
        '- Add OZI as the default mascot (commit `0123456789ab`).',
        '- Compilación automática del commit `0123456789ab`: Add OZI as the default mascot.'
    )) {
        if (-not $updated.Contains($expected)) { throw "Missing expected auto-release changelog content: $expected" }
    }
    Write-Host 'PASS: patch version increments and bilingual unreleased notes are versioned with commit details'

    Set-Content -LiteralPath (Join-Path $root 'Cargo.toml') -Value "[workspace.package]`nversion = `"0.0.0`"" -Encoding UTF8
    Set-Content -LiteralPath (Join-Path $root 'CHANGELOG.md') -Value "# Changelog`n`n## [Unreleased]`n" -Encoding UTF8
    $emptyRelease = & $scriptPath -RepoRoot $root -CommitSubject 'Another update' `
        -CommitSha 'abcdef0123456789abcdef0123456789abcdef01'
    if ($emptyRelease.Version -cne '0.0.1') { throw 'An empty Unreleased section did not get a first patch version.' }
    $emptyNotes = [System.IO.File]::ReadAllText((Join-Path $root 'CHANGELOG.md'))
    if (-not $emptyNotes.Contains('### English') -or -not $emptyNotes.Contains('### Español')) {
        throw 'An empty Unreleased section did not receive bilingual headings.'
    }
    Write-Host 'PASS: empty Unreleased sections receive bilingual headings'
} finally {
    if (Test-Path -LiteralPath $root) { Remove-Item -LiteralPath $root -Recurse -Force }
}
