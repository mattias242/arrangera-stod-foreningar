<?php
// Router för PHP:s inbyggda server (php -S), för test och lokal provkörning.
// På ett riktigt webbhotell gör .htaccess samma jobb.
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
if ($path === '/api/sync' || $path === '/api/doc' || $path === '/api/admin') {
    $_GET['route'] = basename($path);
    require __DIR__ . '/api.php';
    return true;
}
if ($path === '/' || $path === '') { header('Location: /ui/'); http_response_code(302); return true; }
if ($path === '/ui/') { header('Content-Type: text/html; charset=utf-8'); readfile(__DIR__ . '/../../ui/index.html'); return true; }
if (preg_match('#^/(ui|core|store|packs)/[A-Za-z0-9_\-/.]+$#', $path) && !str_contains($path, '..')) {
    $file = realpath(__DIR__ . '/../..' . $path);
    if ($file && is_file($file)) {
        $types = ['js' => 'text/javascript; charset=utf-8', 'css' => 'text/css; charset=utf-8', 'html' => 'text/html; charset=utf-8',
            'json' => 'application/json', 'svg' => 'image/svg+xml', 'woff2' => 'font/woff2', 'png' => 'image/png', 'webp' => 'image/webp'];
        $ext = pathinfo($file, PATHINFO_EXTENSION);
        if (isset($types[$ext])) { header("Content-Type: {$types[$ext]}"); readfile($file); return true; }
    }
}
http_response_code(404);
echo 'Hittades inte';
return true;
