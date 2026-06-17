<?php

require __DIR__ . '/../_bootstrap.php';

require_method('GET');

$sessionUser = require_auth();

$stmt = db()->prepare('SELECT * FROM usuarios WHERE id = ? AND estado = "activo" LIMIT 1');
$stmt->execute([(int) $sessionUser['id']]);
$user = $stmt->fetch();

if (!$user) {
    $_SESSION = [];
    json_response(['success' => false, 'message' => 'La cuenta ya no esta activa.'], 401);
}

$_SESSION['user'] = public_user($user);

json_response(['success' => true, 'user' => $_SESSION['user']]);
