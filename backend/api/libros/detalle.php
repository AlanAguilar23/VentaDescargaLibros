<?php

require __DIR__ . '/../_bootstrap.php';

require_method('GET');

$id = (int) ($_GET['id'] ?? 0);
if ($id <= 0) {
    json_response(['success' => false, 'message' => 'ID de libro no valido.'], 422);
}

$user = current_user();
$sql = 'SELECT l.id, l.titulo, l.sinopsis, l.autor, l.genero_id, g.nombre_genero AS genero,
               l.anio_edicion, l.precio, l.portada, l.estado, l.fecha_subida
        FROM libros l
        INNER JOIN generos g ON g.id = l.genero_id
        WHERE l.id = ?';
$params = [$id];

if (($user['rol'] ?? '') !== 'admin') {
    $sql .= ' AND l.estado = "activo"';
}

$stmt = db()->prepare($sql);
$stmt->execute($params);
$libro = $stmt->fetch();

if (!$libro) {
    json_response(['success' => false, 'message' => 'Libro no encontrado.'], 404);
}

json_response(['success' => true, 'libro' => $libro]);
