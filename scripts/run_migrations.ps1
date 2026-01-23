param(
    [string]$DatabaseUrl = $env:DATABASE_URL,
    [switch]$DryRun
)

if (-not $DatabaseUrl) {
    Write-Error "DATABASE_URL not provided. Set the DATABASE_URL environment variable or pass it as the -DatabaseUrl parameter."
    exit 2
}

$scriptRoot = Split-Path -Parent $MyInvocation.MyCommand.Definition

$files = @(
    "sql/00_extensions.sql",
    "sql/01_core_schema.sql",
    "sql/02_feature_schema.sql",
    "sql/03_views.sql",
    "sql/04_functions.sql",
    "sql/05_triggers.sql",
    "sql/06_indexes.sql",
    "sql/07_spin_match.sql",
    "sql/08_video_calls.sql",
    "sql/09_seed.sql",
    "sql/10_media.sql",
    "sql/11_migrate_photos.sql",
    "sql/12_finalize_media.sql",
    "sql/13_media_quality.sql",
    "sql/14_media_jobs.sql",
    "sql/15_media_transcode_enforce.sql",
    "sql/16_rbac_support.sql",
    "sql/17_storage_policies.sql",
    "sql/18_auto_create_profile.sql",
    "sql/19_fix_media_rls.sql",
    "sql/20_stories.sql",
    "sql/21_story_replies.sql",
    "sql/22_notifications.sql",
    "sql/23_matches_rls.sql",
    "sql/23_message_media.sql",
    "sql/24_enable_realtime.sql",
    "sql/25_advisor_chat.sql"
)

function Run-Command($exe, $args) {
    $psi = New-Object System.Diagnostics.ProcessStartInfo
    $psi.FileName = $exe
    $psi.Arguments = $args
    $psi.RedirectStandardOutput = $true
    $psi.RedirectStandardError = $true
    $psi.UseShellExecute = $false
    $p = New-Object System.Diagnostics.Process
    $p.StartInfo = $psi
    $p.Start() | Out-Null
    $stdout = $p.StandardOutput.ReadToEnd()
    $stderr = $p.StandardError.ReadToEnd()
    $p.WaitForExit()
    return @{ ExitCode = $p.ExitCode; StdOut = $stdout; StdErr = $stderr }
}

if ($DryRun) {
    Write-Host "Performing dry-run: running all migrations inside a transaction and rolling back."
    $runAll = Join-Path $scriptRoot "run_all.sql"
    "BEGIN;" | Out-File -FilePath $runAll -Encoding utf8
    foreach ($f in $files) {
        $line = "\\i '$f'"
        $line | Out-File -FilePath $runAll -Append -Encoding utf8
    }
    "ROLLBACK;" | Out-File -FilePath $runAll -Append -Encoding utf8

    $res = Run-Command "psql" "$DatabaseUrl -v ON_ERROR_STOP=1 -f `"$runAll`""
    Write-Host $res.StdOut
    if ($res.ExitCode -ne 0) {
        Write-Error "Dry-run failed:`n$res.StdErr"
        Remove-Item $runAll -ErrorAction SilentlyContinue
        exit $res.ExitCode
    }
    Remove-Item $runAll -ErrorAction SilentlyContinue
    Write-Host "Dry-run completed successfully (changes rolled back)."
    exit 0
}

foreach ($f in $files) {
    $filePath = Join-Path $scriptRoot $f
    if (-not (Test-Path $filePath)) {
        Write-Error "Migration file not found: $filePath"
        exit 3
    }
    Write-Host "Applying $f"
    $res = Run-Command "psql" "$DatabaseUrl -v ON_ERROR_STOP=1 -f `"$filePath`""
    Write-Host $res.StdOut
    if ($res.ExitCode -ne 0) {
        Write-Error "Migration failed on $f:`n$res.StdErr"
        exit $res.ExitCode
    }
}

Write-Host "All migrations applied successfully."
