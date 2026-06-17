<?php

require __DIR__ . '/../_bootstrap.php';

require_method('GET');

$stmt = db()->query('SELECT id, nombre_genero, fecha_creacion FROM generos ORDER BY nombre_genero ASC');

json_response(['success' => true, 'generos' => $stmt->fetchAll()]);
