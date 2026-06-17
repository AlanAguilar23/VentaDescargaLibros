import api from './api';

export async function misDescargas() {
  const response = await api.get('/descargas/mis_descargas.php');
  return response.descargas || [];
}

export async function reporteDescargas() {
  const response = await api.get('/descargas/reporte_admin.php');
  return response.descargas || [];
}
