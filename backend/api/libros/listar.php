<?php

require __DIR__ . '/../_bootstrap.php';

require_method('GET');

$data = request_data();
$where = [];
$params = [];

$user = current_user();
$todos = isset($data['todos']) && (string) $data['todos'] === '1' && ($user['rol'] ?? '') === 'admin';
if (!$todos) {
    $where[] = 'l.estado = "activo"';
}

$q = clean_text($data['q'] ?? '', 120);
if ($q !== '') {
    $where[] = '(l.titulo LIKE ? OR l.autor LIKE ? OR g.nombre_genero LIKE ? OR l.anio_edicion LIKE ?)';
    $like = "%{$q}%";
    array_push($params, $like, $like, $like, $like);
}

if (!empty($data['genero'])) {
    $where[] = 'l.genero_id = ?';
    $params[] = (int) $data['genero'];
}

if (!empty($data['autor'])) {
    $where[] = 'l.autor = ?';
    $params[] = clean_text($data['autor'], 150);
}

if (!empty($data['anio'])) {
    $where[] = 'l.anio_edicion = ?';
    $params[] = (int) $data['anio'];
}

if (!empty($data['precio_max'])) {
    $where[] = 'l.precio <= ?';
    $params[] = (float) $data['precio_max'];
}

$sql = 'SELECT l.id, l.titulo, l.sinopsis, l.autor, l.genero_id, g.nombre_genero AS genero,
               l.anio_edicion, l.precio, l.portada, l.estado, l.fecha_subida,
               CASE WHEN l.fecha_subida >= DATE_SUB(NOW(), INTERVAL 45 DAY) THEN 1 ELSE 0 END AS destacado
        FROM libros l
        INNER JOIN generos g ON g.id = l.genero_id';

if ($where) {
    $sql .= ' WHERE ' . implode(' AND ', $where);
}

$sql .= ' ORDER BY l.fecha_subida DESC, l.titulo ASC';

$stmt = db()->prepare($sql);
$stmt->execute($params);

json_response(['success' => true, 'libros' => $stmt->fetchAll()]);
