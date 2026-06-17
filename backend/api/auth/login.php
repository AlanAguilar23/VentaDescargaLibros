<?php

require __DIR__ . '/../_bootstrap.php';

require_method('POST');

$data = request_data();
$correo = strtolower(clean_text($data['correo'] ?? '', 180));
$password = (string) ($data['password'] ?? '');

if ($correo === '' || $password === '') {
    json_response(['success' => false, 'message' => 'Completa correo y contrasena.'], 422);
}

$stmt = db()->prepare('SELECT * FROM usuarios WHERE correo = ? AND estado = "activo" LIMIT 1');
$stmt->execute([$correo]);
$user = $stmt->fetch();

if (!$user || !password_verify($password, $user['password'])) {
    json_response(['success' => false, 'message' => 'Correo o contrasena incorrectos.'], 401);
}

session_regenerate_id(true);
$_SESSION['user'] = public_user($user);
$token = create_auth_token((int) $user['id']);

json_response([
    'success' => true,
    'message' => 'Inicio de sesion correcto.',
    'user' => $_SESSION['user'],
    'token' => $token,
]);
