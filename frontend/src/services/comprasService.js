import api, { API_BASE_URL } from './api';
import { getAuthToken } from './authService';

export async function solicitarCompra(libroId) {
  return api.post('/compras/solicitar.php', { libro_id: libroId });
}

export async function misCompras() {
  const response = await api.get('/compras/mis_compras.php');
  return response.compras || [];
}

export async function listarComprasAdmin() {
  const response = await api.get('/compras/listar_admin.php');
  return response.compras || [];
}

export async function autorizarCompra(id) {
  return api.post('/compras/autorizar.php', { id });
}

export async function rechazarCompra(id, motivo_rechazo = '') {
  return api.post('/compras/rechazar.php', { id, motivo_rechazo });
}

export function downloadUrl(compraId) {
  return `${API_BASE_URL}/descargas/descargar.php?compra_id=${encodeURIComponent(compraId)}`;
}

export async function descargarCompra(compraId, filename = 'libro.pdf') {
  const token = getAuthToken();
  const response = await fetch(downloadUrl(compraId), {
    credentials: 'include',
    headers: token ? { Authorization: `Bearer ${token}`, 'X-Auth-Token': token } : {},
  });

  if (!response.ok) {
    let message = 'No se pudo descargar el PDF.';
    try {
      const payload = await response.json();
      message = payload.message || message;
    } catch {
      message = await response.text();
    }
    throw new Error(message);
  }

  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
