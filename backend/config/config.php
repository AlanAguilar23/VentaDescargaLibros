<?php

return [
    'db' => [
        'host' => '127.0.0.1',
        'name' => 'bookkspayfun',
        'user' => 'root',
        'pass' => '',
        'charset' => 'utf8mb4',
    ],
    'cors_origins' => [
        'http://localhost:5173',
        'http://127.0.0.1:5173',
        'http://localhost:4173',
        'http://127.0.0.1:4173',
    ],
    'uploads' => [
        'cover_max_bytes' => 4 * 1024 * 1024,
        'pdf_max_bytes' => 25 * 1024 * 1024,
    ],
    'defaults' => [
        'whatsapp_admin' => '525571215229',
        'nombre_sitio' => 'BooKKSPayFun',
    ],
];
