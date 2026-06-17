<?php

require __DIR__ . '/../_bootstrap.php';

require_method('GET');
require_auth('admin');

$stmt = db()->query(
    'SELECT l.id AS libro_id, l.titulo, l.autor, g.nombre_genero AS genero, l.precio,
            COUNT(ga.id) AS ventas,
            COALESCE(SUM(ga.monto), 0) AS ganancia_total
     FROM libros l
     INNER JOIN generos g ON g.id = l.genero_id
     LEFT JOIN ganancias ga ON ga.libro_id = l.id
     GROUP BY l.id, l.titulo, l.autor, g.nombre_genero, l.precio
     ORDER BY ganancia_total DESC, ventas DESC, l.titulo ASC'
);

json_response(['success' => true, 'reporte' => $stmt->fetchAll()]);
