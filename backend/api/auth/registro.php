<?php

require __DIR__ . '/../_bootstrap.php';

require_method('POST');

$data = request_data();
$nombre = clean_text($data['nombre_completo'] ?? '', 160);
$correo = strtolower(clean_text($data['correo'] ?? '', 180));
$telefono = clean_text($data['telefono'] ?? '', 30);
$password = (string) ($data['password'] ?? '');
$confirmar = (string) ($data['confirmar_password'] ?? '');

if ($nombre === '' || $correo === '' || $telefono === '' || $password === '' || $confirmar === '') {
    json_response(['success' => false, 'message' => 'No permitimos campos vacios.'], 422);
}

if (!filter_var($correo, FILTER_VALIDATE_EMAIL)) {
    json_response(['success' => false, 'message' => 'Ingresa un correo valido.'], 422);
}

if (strlen($password) < 8) {
    json_response(['success' => false, 'message' => 'La contrasena debe tener minimo 8 caracteres.'], 422);
}

if ($password !== $confirmar) {
    json_response(['success' => false, 'message' => 'Las contrasenas no coinciden.'], 422);
}

$stmt = db()->prepare('SELECT id FROM usuarios WHERE correo = ? LIMIT 1');
$stmt->execute([$correo]);
if ($stmt->fetch()) {
    json_response(['success' => false, 'message' => 'El correo ya esta registrado.'], 409);
}

$hash = password_hash($password, PASSWORD_DEFAULT);
$stmt = db()->prepare(
    'INSERT INTO usuarios (nombre_completo, correo, password, telefono, rol, estado)
     VALUES (?, ?, ?, ?, "cliente", "activo")'
);
$stmt->execute([$nombre, $correo, $hash, $telefono]);

json_response([
    'success' => true,
    'message' => 'Tu cuenta fue creada correctamente. Ahora puedes iniciar sesion.',
], 201);
