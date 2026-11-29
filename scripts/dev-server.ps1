param(
    [int]$Port = 5500,
    [string]$Root = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
)

$mimeTypes = @{
    ".html" = "text/html; charset=utf-8"
    ".css"  = "text/css; charset=utf-8"
    ".js"   = "application/javascript; charset=utf-8"
    ".json" = "application/json; charset=utf-8"
    ".svg"  = "image/svg+xml"
    ".png"  = "image/png"
    ".jpg"  = "image/jpeg"
    ".jpeg" = "image/jpeg"
    ".webp" = "image/webp"
    ".ico"  = "image/x-icon"
    ".txt"  = "text/plain; charset=utf-8"
}

$listener = [System.Net.HttpListener]::new()
$prefixLocalhost = "http://localhost:$Port/"
$prefixLoopback = "http://127.0.0.1:$Port/"
$listener.Prefixes.Add($prefixLocalhost)
$listener.Prefixes.Add($prefixLoopback)

try {
    $listener.Start()
} catch {
    Write-Error "Could not bind to $prefixLocalhost or $prefixLoopback. Is port $Port already in use? $_"
    exit 1
}

[Console]::Out.WriteLine("Portfolio dev server running at $prefixLocalhost")
[Console]::Out.WriteLine("Serving root: $Root")
[Console]::Out.WriteLine("Press Ctrl+C in the VS Code terminal to stop.")
[Console]::Out.Flush()

try {
    while ($listener.IsListening) {
        $context = $listener.GetContext()
        $requestPath = $context.Request.Url.AbsolutePath.TrimStart("/")
        if ([string]::IsNullOrWhiteSpace($requestPath)) {
            $requestPath = "index.html"
        }

        $safeRelative = $requestPath -replace "/", "\"
        $fullPath = [System.IO.Path]::GetFullPath((Join-Path $Root $safeRelative))

        if (-not $fullPath.StartsWith($Root, [System.StringComparison]::OrdinalIgnoreCase) -or -not (Test-Path -LiteralPath $fullPath -PathType Leaf)) {
            $context.Response.StatusCode = 404
            $notFound = [System.Text.Encoding]::UTF8.GetBytes("404 Not Found")
            $context.Response.OutputStream.Write($notFound, 0, $notFound.Length)
            $context.Response.Close()
            continue
        }

        $ext = [System.IO.Path]::GetExtension($fullPath).ToLowerInvariant()
        $contentType = if ($mimeTypes.ContainsKey($ext)) { $mimeTypes[$ext] } else { "application/octet-stream" }
        $bytes = [System.IO.File]::ReadAllBytes($fullPath)

        $context.Response.ContentType = $contentType
        $context.Response.Headers.Add("Cache-Control", "no-store")
        $context.Response.ContentLength64 = $bytes.Length
        $context.Response.OutputStream.Write($bytes, 0, $bytes.Length)
        $context.Response.Close()
    }
} finally {
    $listener.Stop()
    $listener.Close()
}
