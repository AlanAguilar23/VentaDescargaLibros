import api from './api';

export async function dashboardAdmin() {
  const response = await api.get('/reportes/ganancias_totales.php');
  return response.resumen || {};
}

export async function gananciasPorLibro() {
  const response = await api.get('/reportes/ganancias_por_libro.php');
  return response.reporte || [];
}

export async function gananciasPorGenero() {
  const response = await api.get('/reportes/ganancias_por_genero.php');
  return response.reporte || [];
}

export async function librosDescargados() {
  const response = await api.get('/reportes/libros_descargados.php');
  return response.reporte || [];
}

export async function clientesRegistrados() {
  const response = await api.get('/reportes/clientes.php');
  return response.clientes || [];
}
