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
  # Avoid CRLF in filenames when piping text to git mktree on Windows.
  $proc = New-Object System.Diagnostics.Process
  $proc.StartInfo.FileName = 'git'
  $proc.StartInfo.Arguments = 'mktree'
  $proc.StartInfo.WorkingDirectory = $PSScriptRoot
  $proc.StartInfo.UseShellExecute = $false
  $proc.StartInfo.CreateNoWindow = $true
  $proc.StartInfo.RedirectStandardInput = $true
  $proc.StartInfo.RedirectStandardOutput = $true
  [void]$proc.Start()
  $proc.StandardInput.NewLine = "`n"
  foreach ($entry in $entries) { $proc.StandardInput.WriteLine($entry) }
  $proc.StandardInput.WriteLine("040000 tree $assets`tassets")
  $proc.StandardInput.Close()
  $tree = $proc.StandardOutput.ReadToEnd().Trim()
  $proc.WaitForExit()
  if ($proc.ExitCode -ne 0) { throw 'Failed to build Pages tree' }
  Invoke-SiteGit cat-file -e "${tree}:index.html"
  Invoke-SiteGit cat-file -e "${tree}:assets/logo.jpeg"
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
