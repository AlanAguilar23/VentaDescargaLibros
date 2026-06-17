<?php

require __DIR__ . '/../_bootstrap.php';

require_method('GET');

json_response([
    'success' => true,
    'whatsapp_admin' => config_value('whatsapp_admin'),
]);
