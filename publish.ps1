$ErrorActionPreference = 'Stop'
function Invoke-SiteGit {
  $result = & git @args
  if ($LASTEXITCODE -ne 0) { throw "Git failed: $args" }
  return $result
}

Push-Location $PSScriptRoot
try {
  Invoke-SiteGit fetch origin main
  $source = Invoke-SiteGit rev-parse origin/main
  $assets = Invoke-SiteGit rev-parse "${source}:assets"
  $entries = Invoke-SiteGit ls-tree "${source}:web" | Where-Object { $_ -notmatch "\tassets$" }
  $tree = @($entries; "040000 tree $assets`tassets") | git mktree
  if ($LASTEXITCODE -ne 0) { throw 'Failed to build Pages tree' }
  $parent = @()
  if (Invoke-SiteGit ls-remote --heads origin gh-pages) {
    Invoke-SiteGit fetch origin gh-pages
    $parent = @('-p', (Invoke-SiteGit rev-parse origin/gh-pages))
  }
  $commit = Invoke-SiteGit commit-tree $tree @parent -m "Publish site from $source"
  Invoke-SiteGit push origin "${commit}:refs/heads/gh-pages"
} finally {
  Pop-Location
}
