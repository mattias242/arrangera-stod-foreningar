<?php
// Router för PHP:s inbyggda server (php -S), för test och lokal provkörning.
// På ett riktigt webbhotell gör .htaccess samma jobb.
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
if ($path === '/api/sync' || $path === '/api/doc') {
    $_GET['route'] = basename($path);
    require __DIR__ . '/api.php';
    return true;
}
if ($path === '/' || $path === '') { header('Location: /ui/'); http_response_code(302); return true; }
if ($path === '/ui/') { header('Content-Type: text/html; charset=utf-8'); readfile(__DIR__ . '/../../ui/index.html'); return true; }
if (preg_match('#^/(ui|core|store|packs)/[A-Za-z0-9_\-/.]+$#', $path) && !str_contains($path, '..')) {
    $file = realpath(__DIR__ . '/../..' . $path);
    if ($file && is_file($file)) {
        $types = ['js' => 'text/javascript', 'css' => 'text/css', 'html' => 'text/html', 'json' => 'application/json', 'svg' => 'image/svg+xml'];
        $ext = pathinfo($file, PATHINFO_EXTENSION);
        if (isset($types[$ext])) { header("Content-Type: {$types[$ext]}; charset=utf-8"); readfile($file); return true; }
    }
}
http_response_code(404);
echo 'Hittades inte';
return true;
