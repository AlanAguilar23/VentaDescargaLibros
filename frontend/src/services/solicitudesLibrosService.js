import api from './api';

export async function crearSolicitudLibro(data) {
  return api.post('/solicitudes_libros/crear.php', data);
}

export async function misSolicitudesLibros() {
  const response = await api.get('/solicitudes_libros/mis_solicitudes.php');
  return response.solicitudes || [];
}

export async function listarSolicitudesLibrosAdmin() {
  const response = await api.get('/solicitudes_libros/listar_admin.php');
  return response.solicitudes || [];
}

export async function responderSolicitudLibro(id, respuesta_admin, estado = 'respondida') {
  return api.post('/solicitudes_libros/responder.php', {
    id,
    respuesta_admin,
    estado,
  });
}
