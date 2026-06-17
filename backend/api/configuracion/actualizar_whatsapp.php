<?php

require __DIR__ . '/../_bootstrap.php';

require_method('POST');
require_auth('admin');

$data = request_data();
$whatsapp = preg_replace('/\D+/', '', (string) ($data['whatsapp_admin'] ?? ''));

if (strlen($whatsapp) < 10 || strlen($whatsapp) > 16) {
    json_response(['success' => false, 'message' => 'Ingresa un numero de WhatsApp valido con clave de pais.'], 422);
}

set_config_value('whatsapp_admin', $whatsapp);

json_response(['success' => true, 'message' => 'Numero de WhatsApp actualizado.', 'whatsapp_admin' => $whatsapp]);
