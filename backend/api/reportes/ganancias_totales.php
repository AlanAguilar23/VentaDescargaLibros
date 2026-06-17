<?php

require __DIR__ . '/../_bootstrap.php';

require_method('GET');
require_auth('admin');

$pdo = db();

$totalClientes = (int) $pdo->query('SELECT COUNT(*) FROM usuarios WHERE rol = "cliente"')->fetchColumn();
$totalLibros = (int) $pdo->query('SELECT COUNT(*) FROM libros')->fetchColumn();
$comprasPendientes = (int) $pdo->query('SELECT COUNT(*) FROM compras WHERE estado = "pendiente"')->fetchColumn();
$comprasAutorizadas = (int) $pdo->query('SELECT COUNT(*) FROM compras WHERE estado IN ("autorizada", "descargada")')->fetchColumn();
$gananciaTotal = (float) $pdo->query('SELECT COALESCE(SUM(monto), 0) FROM ganancias')->fetchColumn();
$totalDescargas = (int) $pdo->query('SELECT COUNT(*) FROM descargas')->fetchColumn();

$stmt = $pdo->query(
    'SELECT l.titulo
     FROM compras c
     INNER JOIN libros l ON l.id = c.libro_id
     WHERE c.estado IN ("autorizada", "descargada")
     GROUP BY l.id, l.titulo
     ORDER BY COUNT(*) DESC, l.titulo ASC
     LIMIT 1'
);
$libroMasVendido = $stmt->fetchColumn() ?: 'Sin ventas';

$stmt = $pdo->query(
    'SELECT g.nombre_genero
     FROM compras c
     INNER JOIN libros l ON l.id = c.libro_id
     INNER JOIN generos g ON g.id = l.genero_id
     WHERE c.estado IN ("autorizada", "descargada")
     GROUP BY g.id, g.nombre_genero
     ORDER BY COUNT(*) DESC, g.nombre_genero ASC
     LIMIT 1'
);
$generoMasVendido = $stmt->fetchColumn() ?: 'Sin ventas';

json_response([
    'success' => true,
    'resumen' => [
        'total_clientes' => $totalClientes,
        'total_libros' => $totalLibros,
        'compras_pendientes' => $comprasPendientes,
        'compras_autorizadas' => $comprasAutorizadas,
        'ganancia_total' => $gananciaTotal,
        'total_descargas' => $totalDescargas,
        'libro_mas_vendido' => $libroMasVendido,
        'genero_mas_vendido' => $generoMasVendido,
    ],
]);
