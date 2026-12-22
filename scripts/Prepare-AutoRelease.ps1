[CmdletBinding()]
param(
    [string]$RepoRoot = '',
    [Parameter(Mandatory)][string]$CommitSubject,
    [Parameter(Mandatory)][string]$CommitSha
)

$ErrorActionPreference = 'Stop'

$root = if ($RepoRoot) { (Resolve-Path -LiteralPath $RepoRoot).Path } else {
    (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
}
$cargoPath = Join-Path $root 'Cargo.toml'
$changelogPath = Join-Path $root 'CHANGELOG.md'
if (-not (Test-Path -LiteralPath $cargoPath)) { throw "Missing Cargo.toml at $cargoPath." }
if (-not (Test-Path -LiteralPath $changelogPath)) { throw "Missing CHANGELOG.md at $changelogPath." }

$cargo = [System.IO.File]::ReadAllText($cargoPath)
$versionPattern = '(?ms)(\[workspace\.package\]\r?\n(?:[^\[]*?^\s*version\s*=\s*"))([^"]+)(")'
$cargoMatch = [regex]::Match($cargo, $versionPattern)
if (-not $cargoMatch.Success) { throw "Could not find [workspace.package] version in $cargoPath." }
$currentVersion = $cargoMatch.Groups[2].Value
$semverMatch = [regex]::Match($currentVersion, '\A(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)\z')
if (-not $semverMatch.Success) {
    throw "Invalid workspace version '$currentVersion'; expected stable X.Y.Z."
}
if ($CommitSha -cnotmatch '\A[0-9a-fA-F]{7,40}\z') { throw 'CommitSha must be a hexadecimal commit ID.' }

$major = [long]$semverMatch.Groups[1].Value
$minor = [long]$semverMatch.Groups[2].Value
$patch = [long]$semverMatch.Groups[3].Value
if ($patch -eq [long]::MaxValue) { throw 'Workspace patch version cannot be incremented.' }
$nextVersion = '{0}.{1}.{2}' -f $major, $minor, ($patch + 1)
$releaseHeading = "## [$nextVersion]"

$lines = [System.Collections.Generic.List[string]]::new()
[System.IO.File]::ReadAllLines($changelogPath) | ForEach-Object { $lines.Add($_) }
$unreleasedIndexes = @(
    for ($index = 0; $index -lt $lines.Count; $index++) {
        if ($lines[$index] -ceq '## [Unreleased]') { $index }
    }
)
if ($unreleasedIndexes.Count -ne 1) { throw 'CHANGELOG.md must contain exactly one ## [Unreleased] section.' }
if ($lines -ccontains $releaseHeading) { throw "CHANGELOG.md already contains '$releaseHeading'." }

$sectionStart = $unreleasedIndexes[0] + 1
$sectionEnd = $lines.Count
for ($index = $sectionStart; $index -lt $lines.Count; $index++) {
    if ($lines[$index] -match '^## \[') {
        $sectionEnd = $index
        break
    }
}

$body = [System.Collections.Generic.List[string]]::new()
for ($index = $sectionStart; $index -lt $sectionEnd; $index++) { $body.Add($lines[$index]) }
while ($body.Count -gt 0 -and -not $body[0].Trim()) { $body.RemoveAt(0) }
while ($body.Count -gt 0 -and -not $body[$body.Count - 1].Trim()) { $body.RemoveAt($body.Count - 1) }

$englishIndexes = @(
    for ($index = 0; $index -lt $body.Count; $index++) {
        if ($body[$index] -ceq '### English') { $index }
    }
)
$spanishIndexes = @(
    for ($index = 0; $index -lt $body.Count; $index++) {
        if ($body[$index] -ceq '### Español') { $index }
    }
)
if ($body.Count -eq 0) {
    $body.Add('### English')
    $body.Add('')
    $body.Add('### Español')
    $englishIndexes = @(0)
    $spanishIndexes = @(2)
}
if ($englishIndexes.Count -ne 1 -or $spanishIndexes.Count -ne 1) {
    throw 'The Unreleased section must contain exactly one ### English and one ### Español heading.'
}
$spanishIndex = $spanishIndexes[0]
if ($englishIndexes[0] -ge $spanishIndex) { throw 'The Unreleased section must put ### English before ### Español.' }

$shortSha = $CommitSha.Substring(0, [Math]::Min(12, $CommitSha.Length))
$subject = ($CommitSubject -replace '[\r\n]+', ' ').Trim()
if (-not $subject) { $subject = "Updates from commit $shortSha" }

$englishEnd = $spanishIndex
while ($englishEnd -gt 0 -and -not $body[$englishEnd - 1].Trim()) { $englishEnd-- }
$spanishBody = [System.Collections.Generic.List[string]]::new()
for ($index = $spanishIndex; $index -lt $body.Count; $index++) { $spanishBody.Add($body[$index]) }
while ($spanishBody.Count -gt 0 -and -not $spanishBody[$spanishBody.Count - 1].Trim()) {
    $spanishBody.RemoveAt($spanishBody.Count - 1)
}

$releaseBody = [System.Collections.Generic.List[string]]::new()
for ($index = 0; $index -lt $englishEnd; $index++) { $releaseBody.Add($body[$index]) }
$releaseBody.Add('')
$releaseBody.Add("- $subject (commit ``$shortSha``).")
$releaseBody.Add('')
foreach ($line in $spanishBody) { $releaseBody.Add($line) }
$releaseBody.Add('')
$releaseBody.Add("- Compilación automática del commit ``$shortSha``: $subject.")

$updatedLines = [System.Collections.Generic.List[string]]::new()
for ($index = 0; $index -lt $unreleasedIndexes[0]; $index++) { $updatedLines.Add($lines[$index]) }
$updatedLines.Add('## [Unreleased]')
$updatedLines.Add('')
$updatedLines.Add('### English')
$updatedLines.Add('')
$updatedLines.Add('### Español')
$updatedLines.Add('')
$updatedLines.Add($releaseHeading)
$updatedLines.Add('')
foreach ($line in $releaseBody) { $updatedLines.Add($line) }
for ($index = $sectionEnd; $index -lt $lines.Count; $index++) { $updatedLines.Add($lines[$index]) }

[System.IO.File]::WriteAllLines(
    $changelogPath,
    $updatedLines,
    [System.Text.UTF8Encoding]::new($false)
)

[pscustomobject]@{
    Version = $nextVersion
    PreviousVersion = $currentVersion
    Commit = $shortSha
}
