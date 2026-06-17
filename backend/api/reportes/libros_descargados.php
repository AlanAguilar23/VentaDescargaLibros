<?php

require __DIR__ . '/../_bootstrap.php';

require_method('GET');
require_auth('admin');

$stmt = db()->query(
    'SELECT l.id AS libro_id, l.titulo, l.autor, g.nombre_genero AS genero,
            COUNT(d.id) AS total_descargas,
            MAX(d.fecha_descarga) AS ultima_descarga
     FROM libros l
     INNER JOIN generos g ON g.id = l.genero_id
     LEFT JOIN descargas d ON d.libro_id = l.id
     GROUP BY l.id, l.titulo, l.autor, g.nombre_genero
     ORDER BY total_descargas DESC, l.titulo ASC'
);

json_response(['success' => true, 'reporte' => $stmt->fetchAll()]);
