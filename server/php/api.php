<?php
// Klubbrum-API för vanliga webbhotell (PHP 8 + SQLite). Samma API som worker/worker.js:
//   GET    api/sync?since=<cursor>
//   PUT    api/doc   { "path": ..., "data": {...} }
//   DELETE api/doc?path=<path>
//   GET    api/admin                 { claimed, admin }
//   POST   api/admin                 gör anspråk på administratörsrollen med X-Admin-Key
// Rummet anges med headern X-Room-Key. Klubbinfo (club) kräver även X-Admin-Key.
// Servern lagrar bara SHA-256 av nycklarna.
//
// Databasens plats: miljövariabeln ARRANGERA_DATA, en config.php bredvid den här filen
// (<?php return ['data' => '/hem/konto/arrangera-data'];) eller standard server/php/data/.
// Lägg helst databasen utanför webbroten.

declare(strict_types=1);

const KEY_RE = '/^[A-Za-z0-9_-]{22,128}$/';
// Samma regel som validPath i core/core.js.
const PATH_RE = '#^(club|events/[A-Za-z0-9_-]{1,64}(/(checks|people|msgs|log|aar)/[A-Za-z0-9_-]{1,64}|/answers/[A-Za-z0-9_-]{1,64}-[A-Za-z0-9_-]{1,64})?)$#';
const MAX_BYTES = 65536;
const PAGE = 500;

function reply(int $status, $body): void {
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    echo json_encode($body, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function data_dir(): string {
    $env = getenv('ARRANGERA_DATA');
    if ($env) return $env;
    $cfg = __DIR__ . '/config.php';
    if (is_file($cfg)) { $c = require $cfg; if (!empty($c['data'])) return $c['data']; }
    return __DIR__ . '/data';
}

function db(): PDO {
    $dir = data_dir();
    if (!is_dir($dir)) mkdir($dir, 0700, true);
    if (!is_file("$dir/.htaccess")) file_put_contents("$dir/.htaccess", "Require all denied\n");
    $pdo = new PDO("sqlite:$dir/klubbrum.sqlite", null, null, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
    $pdo->exec('PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 5000;');
    $pdo->exec('CREATE TABLE IF NOT EXISTS rooms (room TEXT PRIMARY KEY, seq INTEGER NOT NULL DEFAULT 0);
      CREATE TABLE IF NOT EXISTS docs (room TEXT NOT NULL, path TEXT NOT NULL, data TEXT, deleted INTEGER NOT NULL DEFAULT 0,
        seq INTEGER NOT NULL, PRIMARY KEY (room, path));
      CREATE INDEX IF NOT EXISTS docs_room_seq ON docs (room, seq);
      CREATE TABLE IF NOT EXISTS admins (room TEXT PRIMARY KEY, admin TEXT NOT NULL);');
    return $pdo;
}

function write_doc(PDO $pdo, string $room, string $path, ?string $data, int $deleted): int {
    $pdo->beginTransaction();
    $pdo->prepare('INSERT INTO rooms (room, seq) VALUES (?, 1) ON CONFLICT(room) DO UPDATE SET seq = seq + 1')->execute([$room]);
    $st = $pdo->prepare('SELECT seq FROM rooms WHERE room = ?');
    $st->execute([$room]);
    $seq = (int)$st->fetchColumn();
    $pdo->prepare('INSERT INTO docs (room, path, data, deleted, seq) VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(room, path) DO UPDATE SET data = excluded.data, deleted = excluded.deleted, seq = excluded.seq')
        ->execute([$room, $path, $data, $deleted, $seq]);
    $pdo->commit();
    return $seq;
}

try {
    $key = $_SERVER['HTTP_X_ROOM_KEY'] ?? '';
    if (!preg_match(KEY_RE, $key)) reply(401, ['error' => 'Saknar giltig klubbrumsnyckel']);
    $room = hash('sha256', $key);
    $route = $_GET['route'] ?? basename(parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH));
    $method = $_SERVER['REQUEST_METHOD'];
    $adminKey = $_SERVER['HTTP_X_ADMIN_KEY'] ?? '';
    $adminHash = preg_match(KEY_RE, $adminKey) ? hash('sha256', $adminKey) : null;
    $storedAdmin = function () use ($room) {
        $st = db()->prepare('SELECT admin FROM admins WHERE room = ?');
        $st->execute([$room]);
        $v = $st->fetchColumn();
        return $v === false ? null : $v;
    };
    $isAdmin = fn() => $adminHash !== null && $storedAdmin() === $adminHash;
    // Samma regel som needsAdmin i core/core.js.
    $needsAdmin = fn(string $p) => $p === 'club';

    if ($route === 'admin' && $method === 'GET') {
        $s = $storedAdmin();
        reply(200, ['claimed' => $s !== null, 'admin' => $s !== null && $s === $adminHash]);
    }

    if ($route === 'admin' && $method === 'POST') {
        if ($adminHash === null) reply(400, ['error' => 'Saknar giltig adminnyckel']);
        db()->prepare('INSERT INTO admins (room, admin) VALUES (?, ?) ON CONFLICT(room) DO NOTHING')->execute([$room, $adminHash]);
        if ($isAdmin()) reply(200, ['ok' => true, 'admin' => true]);
        reply(403, ['error' => 'Klubbrummet har redan en administratör']);
    }

    if ($route === 'sync' && $method === 'GET') {
        $since = max(0, (int)($_GET['since'] ?? 0));
        $st = db()->prepare('SELECT path, data, deleted, seq FROM docs WHERE room = ? AND seq > ? ORDER BY seq LIMIT ' . PAGE);
        $st->execute([$room, $since]);
        $docs = [];
        foreach ($st->fetchAll(PDO::FETCH_ASSOC) as $r) {
            $docs[] = ['path' => $r['path'], 'data' => $r['deleted'] ? null : json_decode($r['data']),
                'deleted' => (bool)$r['deleted'], 'seq' => (int)$r['seq']];
        }
        reply(200, ['docs' => $docs, 'cursor' => $docs ? end($docs)['seq'] : $since, 'more' => count($docs) === PAGE]);
    }

    if ($route === 'doc' && $method === 'PUT') {
        $text = file_get_contents('php://input', false, null, 0, MAX_BYTES + 1);
        if (strlen($text) > MAX_BYTES) reply(413, ['error' => 'För stort dokument']);
        $body = json_decode($text, true);
        if (!is_array($body) || !is_string($body['path'] ?? null) || !preg_match(PATH_RE, $body['path']) || strlen($body['path']) > 200) {
            reply(400, ['error' => 'Ogiltig sökväg']);
        }
        if (!isset($body['data']) || !is_array($body['data']) || array_is_list($body['data']) && $body['data'] !== []) {
            reply(400, ['error' => 'data måste vara ett objekt']);
        }
        if ($needsAdmin($body['path']) && !$isAdmin()) reply(403, ['error' => 'Kräver adminlänken']);
        $data = json_encode((object)$body['data'], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        reply(200, ['ok' => true, 'seq' => write_doc(db(), $room, $body['path'], $data, 0)]);
    }

    if ($route === 'doc' && $method === 'DELETE') {
        $path = $_GET['path'] ?? '';
        if (!is_string($path) || !preg_match(PATH_RE, $path)) reply(400, ['error' => 'Ogiltig sökväg']);
        if ($needsAdmin($path) && !$isAdmin()) reply(403, ['error' => 'Kräver adminlänken']);
        reply(200, ['ok' => true, 'seq' => write_doc(db(), $room, $path, null, 1)]);
    }

    reply(404, ['error' => 'Hittades inte']);
} catch (Throwable $e) {
    reply(500, ['error' => 'Serverfel']);
}
