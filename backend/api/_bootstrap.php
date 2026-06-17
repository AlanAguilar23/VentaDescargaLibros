<?php

declare(strict_types=1);

ini_set('display_errors', '0');
ini_set('log_errors', '1');
error_reporting(E_ALL);

$appConfig = require dirname(__DIR__) . '/config/config.php';

define('BOOKKSPAYFUN_BACKEND', dirname(__DIR__));
define('BOOKKSPAYFUN_PUBLIC', BOOKKSPAYFUN_BACKEND . '/public');
define('BOOKKSPAYFUN_PDFS', BOOKKSPAYFUN_BACKEND . '/storage/pdfs');

function handle_cors(array $config): void
{
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    if ($origin && in_array($origin, $config['cors_origins'], true)) {
        header("Access-Control-Allow-Origin: {$origin}");
        header('Access-Control-Allow-Credentials: true');
        header('Vary: Origin');
    }
    header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Auth-Token');
    header('Access-Control-Allow-Methods: GET, POST, OPTIONS');

    if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
        http_response_code(204);
        exit;
    }
}

handle_cors($appConfig);

$secureCookie = !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off';
session_set_cookie_params([
    'lifetime' => 0,
    'path' => '/',
    'secure' => $secureCookie,
    'httponly' => true,
    'samesite' => 'Lax',
]);

if (session_status() !== PHP_SESSION_ACTIVE) {
    session_start();
}

function db(): PDO
{
    static $pdo = null;
    global $appConfig;

    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $db = $appConfig['db'];
    $dsn = "mysql:host={$db['host']};dbname={$db['name']};charset={$db['charset']}";
    $pdo = new PDO($dsn, $db['user'], $db['pass'], [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);

    return $pdo;
}

function json_response(array $payload, int $status = 200): void
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($payload, JSON_UNESCAPED_SLASHES);
    exit;
}

function require_method(string $method): void
{
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== strtoupper($method)) {
        json_response(['success' => false, 'message' => 'Metodo no permitido.'], 405);
    }
}

function request_data(): array
{
    $contentType = $_SERVER['CONTENT_TYPE'] ?? '';
    if (stripos($contentType, 'application/json') !== false) {
        $raw = file_get_contents('php://input');
        $decoded = json_decode($raw ?: '{}', true);
        return is_array($decoded) ? $decoded : [];
    }

    if (($_SERVER['REQUEST_METHOD'] ?? '') === 'GET') {
        return $_GET;
    }

    return $_POST;
}

function clean_text(mixed $value, int $max = 255): string
{
    $text = trim(strip_tags((string) $value));
    $text = preg_replace('/[\x00-\x1F\x7F]/', ' ', $text) ?? '';
    $text = preg_replace('/\s+/', ' ', $text) ?? '';
    return substr($text, 0, $max);
}

function clean_long_text(mixed $value, int $max = 5000): string
{
    $text = trim(strip_tags((string) $value));
    $text = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/', ' ', $text) ?? '';
    return substr($text, 0, $max);
}

function current_user(): ?array
{
    $tokenUser = user_from_token();
    if ($tokenUser) {
        return $tokenUser;
    }

    return $_SESSION['user'] ?? null;
}

function bearer_token(): string
{
    $customHeader = $_SERVER['HTTP_X_AUTH_TOKEN'] ?? '';
    if ($customHeader !== '') {
        return trim($customHeader);
    }

    $header = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
    if (stripos($header, 'Bearer ') === 0) {
        return trim(substr($header, 7));
    }

    return '';
}

function user_from_token(): ?array
{
    $token = bearer_token();
    if ($token === '' || !preg_match('/^[a-f0-9]{64}$/i', $token)) {
        return null;
    }

    $hash = hash('sha256', $token);
    $stmt = db()->prepare(
        'SELECT u.*
         FROM sesiones_usuario s
         INNER JOIN usuarios u ON u.id = s.usuario_id
         WHERE s.token_hash = ?
           AND s.revocado = 0
           AND s.fecha_expiracion > NOW()
           AND u.estado = "activo"
         LIMIT 1'
    );
    $stmt->execute([$hash]);
    $user = $stmt->fetch();

    return $user ? public_user($user) : null;
}

function create_auth_token(int $userId): string
{
    $token = bin2hex(random_bytes(32));
    $hash = hash('sha256', $token);
    $stmt = db()->prepare(
        'INSERT INTO sesiones_usuario (usuario_id, token_hash, fecha_expiracion)
         VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 8 HOUR))'
    );
    $stmt->execute([$userId, $hash]);

    return $token;
}

function revoke_current_token(): void
{
    $token = bearer_token();
    if ($token === '') {
        return;
    }

    $stmt = db()->prepare('UPDATE sesiones_usuario SET revocado = 1 WHERE token_hash = ?');
    $stmt->execute([hash('sha256', $token)]);
}

function require_auth(?string $role = null): array
{
    $user = current_user();
    if (!$user) {
        json_response(['success' => false, 'message' => 'Debes iniciar sesion.'], 401);
    }

    if ($role !== null && ($user['rol'] ?? '') !== $role) {
        json_response(['success' => false, 'message' => 'No tienes permisos para esta accion.'], 403);
    }

    return $user;
}

function public_user(array $user): array
{
    return [
        'id' => (int) $user['id'],
        'nombre_completo' => $user['nombre_completo'],
        'correo' => $user['correo'],
        'telefono' => $user['telefono'] ?? '',
        'rol' => $user['rol'],
        'fecha_registro' => $user['fecha_registro'] ?? null,
        'estado' => $user['estado'] ?? 'activo',
    ];
}

function config_value(string $key): string
{
    global $appConfig;

    $stmt = db()->prepare('SELECT valor FROM configuracion WHERE clave = ? LIMIT 1');
    $stmt->execute([$key]);
    $value = $stmt->fetchColumn();

    if ($value !== false) {
        return (string) $value;
    }

    return (string) ($appConfig['defaults'][$key] ?? '');
}

function set_config_value(string $key, string $value): void
{
    $stmt = db()->prepare(
        'INSERT INTO configuracion (clave, valor) VALUES (?, ?)
         ON DUPLICATE KEY UPDATE valor = VALUES(valor)'
    );
    $stmt->execute([$key, $value]);
}

function ensure_directory(string $path): void
{
    if (!is_dir($path)) {
        mkdir($path, 0775, true);
    }
}

function store_upload(
    string $field,
    string $targetDir,
    string $relativePrefix,
    array $allowedExtensions,
    array $allowedMimes,
    int $maxBytes,
    bool $required = true
): ?string {
    if (!isset($_FILES[$field]) || ($_FILES[$field]['error'] ?? UPLOAD_ERR_NO_FILE) === UPLOAD_ERR_NO_FILE) {
        if ($required) {
            json_response(['success' => false, 'message' => "El archivo {$field} es obligatorio."], 422);
        }
        return null;
    }

    $file = $_FILES[$field];
    if (($file['error'] ?? UPLOAD_ERR_OK) !== UPLOAD_ERR_OK) {
        json_response(['success' => false, 'message' => "No se pudo subir {$field}."], 422);
    }

    if (($file['size'] ?? 0) > $maxBytes) {
        json_response(['success' => false, 'message' => "El archivo {$field} excede el tamano permitido."], 422);
    }

    $extension = strtolower(pathinfo((string) $file['name'], PATHINFO_EXTENSION));
    if (!in_array($extension, $allowedExtensions, true)) {
        json_response(['success' => false, 'message' => "Extension no permitida para {$field}."], 422);
    }

    $finfo = finfo_open(FILEINFO_MIME_TYPE);
    $mime = finfo_file($finfo, (string) $file['tmp_name']);
    finfo_close($finfo);

    if (!in_array($mime, $allowedMimes, true)) {
        json_response(['success' => false, 'message' => "Tipo de archivo no permitido para {$field}."], 422);
    }

    if ($extension === 'pdf') {
        $handle = fopen((string) $file['tmp_name'], 'rb');
        $signature = $handle ? fread($handle, 5) : '';
        if ($handle) {
            fclose($handle);
        }
        if ($signature !== '%PDF-') {
            json_response(['success' => false, 'message' => 'El archivo PDF no tiene una firma valida.'], 422);
        }
    }

    ensure_directory($targetDir);
    $filename = bin2hex(random_bytes(16)) . '.' . $extension;
    $destination = rtrim($targetDir, '/\\') . DIRECTORY_SEPARATOR . $filename;

    if (!move_uploaded_file((string) $file['tmp_name'], $destination)) {
        json_response(['success' => false, 'message' => "No se pudo guardar {$field}."], 500);
    }

    return trim($relativePrefix, '/\\') . '/' . $filename;
}

function validate_book_payload(array $data): array
{
    $titulo = clean_text($data['titulo'] ?? '', 180);
    $sinopsis = clean_long_text($data['sinopsis'] ?? '', 5000);
    $autor = clean_text($data['autor'] ?? '', 150);
    $generoId = (int) ($data['genero_id'] ?? 0);
    $anio = (int) ($data['anio_edicion'] ?? 0);
    $precio = (float) ($data['precio'] ?? 0);
    $estado = clean_text($data['estado'] ?? 'activo', 20);

    if ($titulo === '' || $sinopsis === '' || $autor === '' || $generoId <= 0) {
        json_response(['success' => false, 'message' => 'Completa titulo, sinopsis, autor y genero.'], 422);
    }
    if ($anio < 1900 || $anio > 2100) {
        json_response(['success' => false, 'message' => 'El anio de edicion no es valido.'], 422);
    }
    if ($precio < 10 || $precio > 50) {
        json_response(['success' => false, 'message' => 'El precio debe estar entre $10 y $50 MXN.'], 422);
    }
    if (!in_array($estado, ['activo', 'inactivo'], true)) {
        $estado = 'activo';
    }

    return [$titulo, $sinopsis, $autor, $generoId, $anio, $precio, $estado];
}
