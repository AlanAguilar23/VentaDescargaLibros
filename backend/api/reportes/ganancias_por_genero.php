<?php

require __DIR__ . '/../_bootstrap.php';

require_method('GET');
require_auth('admin');

$stmt = db()->query(
    'SELECT g.id AS genero_id, g.nombre_genero AS genero,
            COUNT(DISTINCT ga.libro_id) AS libros_vendidos,
            COUNT(ga.id) AS total_compras,
            COALESCE(SUM(ga.monto), 0) AS ganancia_total
     FROM generos g
     LEFT JOIN ganancias ga ON ga.genero_id = g.id
     GROUP BY g.id, g.nombre_genero
     ORDER BY ganancia_total DESC, total_compras DESC, g.nombre_genero ASC'
);

json_response(['success' => true, 'reporte' => $stmt->fetchAll()]);
