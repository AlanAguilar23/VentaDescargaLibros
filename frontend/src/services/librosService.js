import api, { publicFileUrl } from './api';
import { sampleBooks, sampleGenres } from './mockData';

export function normalizeBook(book) {
  return {
    ...book,
    genero: book.genero || book.nombre_genero || 'Sin genero',
    precio: Number(book.precio || 0),
    portada_url: book.portada_url || publicFileUrl(book.portada),
  };
}

export async function listarLibros(params = {}) {
  try {
    const response = await api.get('/libros/listar.php', { params });
    return {
      ...response,
      libros: (response.libros || []).map(normalizeBook),
      fromFallback: false,
    };
  } catch (error) {
    return {
      success: true,
      message: 'Catalogo de demostracion. Conecta XAMPP para usar la base de datos.',
      libros: sampleBooks.map(normalizeBook),
      fromFallback: true,
      error,
    };
  }
}

export async function detalleLibro(id) {
  try {
    const response = await api.get('/libros/detalle.php', { params: { id } });
    return { ...response, libro: normalizeBook(response.libro), fromFallback: false };
  } catch (error) {
    const libro = sampleBooks.find((item) => String(item.id) === String(id));
    if (!libro) throw error;
    return {
      success: true,
      libro: normalizeBook(libro),
      fromFallback: true,
      message: 'Detalle de demostracion. Conecta XAMPP para usar la base de datos.',
    };
  }
}

export async function listarGeneros() {
  try {
    const response = await api.get('/generos/listar.php');
    return response.generos || [];
  } catch {
    return sampleGenres;
  }
}

export async function crearLibro(formData) {
  return api.post('/libros/crear.php', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
}

export async function editarLibro(formData) {
  return api.post('/libros/editar.php', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
}

export async function desactivarLibro(id, estado) {
  return api.post('/libros/desactivar.php', { id, estado });
}

export async function obtenerWhatsapp() {
  try {
    const response = await api.get('/configuracion/whatsapp.php');
    return response.whatsapp_admin || '5210000000000';
  } catch {
    return '5210000000000';
  }
}
