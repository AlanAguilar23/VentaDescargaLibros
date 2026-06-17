import { BookPlus, Pencil, Power } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Loader from '../../components/Loader';
import { formatMoney } from '../../services/formatters';
import { desactivarLibro, listarLibros } from '../../services/librosService';

export default function GestionLibros() {
  const [libros, setLibros] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  async function refresh(showLoading = true) {
    if (showLoading) setLoading(true);
    try {
      const response = await listarLibros({ todos: 1 });
      setLibros(response.libros || []);
      if (response.fromFallback) setMessage(response.message);
    } catch (error) {
      setMessage(error.message || 'No se pudieron cargar los libros.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;

    async function loadInitial() {
      try {
        const response = await listarLibros({ todos: 1 });
        if (!active) return;
        setLibros(response.libros || []);
        if (response.fromFallback) setMessage(response.message);
      } catch (error) {
        if (active) setMessage(error.message || 'No se pudieron cargar los libros.');
      } finally {
        if (active) setLoading(false);
      }
    }

    loadInitial();
    return () => {
      active = false;
    };
  }, []);

  async function toggleEstado(libro) {
    const next = libro.estado === 'activo' ? 'inactivo' : 'activo';
    try {
      const response = await desactivarLibro(libro.id, next);
      setMessage(response.message || 'Estado actualizado.');
      refresh();
    } catch (error) {
      setMessage(error.message || 'No se pudo cambiar el estado.');
    }
  }

  if (loading) return <Loader />;

  return (
    <>
      <header className="panel-header">
        <div>
          <h1>Gestion de libros</h1>
          <p>Activa, desactiva o edita los libros disponibles en el catalogo.</p>
        </div>
        <Link className="btn green" to="/admin/subir-libro">
          <BookPlus size={18} />
          Subir libro
        </Link>
      </header>

      {message && <div className="alert info">{message}</div>}

      <div className="surface table-wrap">
        <table>
          <thead>
            <tr>
              <th>Titulo</th>
              <th>Autor</th>
              <th>Genero</th>
              <th>Anio</th>
              <th>Precio</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {libros.map((libro) => (
              <tr key={libro.id}>
                <td>{libro.titulo}</td>
                <td>{libro.autor}</td>
                <td>{libro.genero}</td>
                <td>{libro.anio_edicion}</td>
                <td>{formatMoney(libro.precio)}</td>
                <td>
                  <span className={`status ${libro.estado}`}>{libro.estado}</span>
                </td>
                <td>
                  <div className="row-actions">
                    <Link className="btn secondary small" to={`/admin/subir-libro?edit=${libro.id}`}>
                      <Pencil size={16} />
                      Editar
                    </Link>
                    <button className="btn ghost small" type="button" onClick={() => toggleEstado(libro)}>
                      <Power size={16} />
                      {libro.estado === 'activo' ? 'Desactivar' : 'Activar'}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
