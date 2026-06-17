import { BookPlus, Send } from 'lucide-react';
import { useEffect, useState } from 'react';
import Loader from '../../components/Loader';
import { formatDate } from '../../services/formatters';
import {
  crearSolicitudLibro,
  misSolicitudesLibros,
} from '../../services/solicitudesLibrosService';

const initialForm = {
  titulo_solicitado: '',
  autor_sugerido: '',
  genero_sugerido: '',
  anio_sugerido: '',
  mensaje: '',
};

export default function SolicitarLibroCliente() {
  const [form, setForm] = useState(initialForm);
  const [solicitudes, setSolicitudes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function loadSolicitudes() {
    try {
      setSolicitudes(await misSolicitudesLibros());
    } catch (requestError) {
      setError(requestError.message || 'No se pudieron cargar tus solicitudes.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const data = await misSolicitudesLibros();
        if (active) setSolicitudes(data);
      } catch (requestError) {
        if (active) setError(requestError.message || 'No se pudieron cargar tus solicitudes.');
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, []);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setMessage('');

    if (!form.titulo_solicitado.trim()) {
      setError('Escribe el titulo del libro que quieres solicitar.');
      return;
    }

    if (form.anio_sugerido && (Number(form.anio_sugerido) < 1000 || Number(form.anio_sugerido) > 2100)) {
      setError('El anio sugerido no es valido.');
      return;
    }

    setSaving(true);
    try {
      const response = await crearSolicitudLibro(form);
      setMessage(response.message || 'Solicitud enviada al administrador.');
      setForm(initialForm);
      await loadSolicitudes();
    } catch (requestError) {
      setError(requestError.message || 'No se pudo enviar la solicitud.');
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <Loader />;

  return (
    <>
      <header className="panel-header">
        <div>
          <h1>Solicitar libro</h1>
          <p>Pide un PDF que no este en el catalogo y revisa aqui la respuesta del administrador.</p>
        </div>
      </header>

      {error && <div className="alert error">{error}</div>}
      {message && <div className="alert success">{message}</div>}

      <form className="surface pad form-grid" onSubmit={handleSubmit}>
        <label className="field">
          <span>Titulo del libro</span>
          <input
            className="input"
            name="titulo_solicitado"
            value={form.titulo_solicitado}
            onChange={updateField}
            required
          />
        </label>
        <label className="field">
          <span>Autor sugerido</span>
          <input className="input" name="autor_sugerido" value={form.autor_sugerido} onChange={updateField} />
        </label>
        <label className="field">
          <span>Genero sugerido</span>
          <input className="input" name="genero_sugerido" value={form.genero_sugerido} onChange={updateField} />
        </label>
        <label className="field">
          <span>Anio sugerido</span>
          <input
            className="input"
            type="number"
            min="1000"
            max="2100"
            name="anio_sugerido"
            value={form.anio_sugerido}
            onChange={updateField}
          />
        </label>
        <label className="field full">
          <span>Mensaje para el administrador</span>
          <textarea
            className="textarea"
            name="mensaje"
            value={form.mensaje}
            onChange={updateField}
            placeholder="Puedes agregar editorial, tema, enlace de referencia o cualquier dato util."
          />
        </label>
        <div className="full section-actions">
          <button className="btn green" type="submit" disabled={saving}>
            <Send size={18} />
            {saving ? 'Enviando...' : 'Enviar solicitud'}
          </button>
        </div>
      </form>

      <section className="section tight">
        <div className="section-head">
          <div>
            <h2>Mis solicitudes</h2>
            <p>Cuando el administrador responda, veras el mensaje en esta tabla.</p>
          </div>
        </div>

        {solicitudes.length ? (
          <div className="surface table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Libro solicitado</th>
                  <th>Detalles</th>
                  <th>Estado</th>
                  <th>Solicitud</th>
                  <th>Respuesta</th>
                </tr>
              </thead>
              <tbody>
                {solicitudes.map((item) => (
                  <tr key={item.id}>
                    <td>{item.titulo_solicitado}</td>
                    <td>
                      {[item.autor_sugerido, item.genero_sugerido, item.anio_sugerido].filter(Boolean).join(' · ') ||
                        'Sin detalles extra'}
                    </td>
                    <td>
                      <span className={`status ${item.estado}`}>{item.estado}</span>
                    </td>
                    <td>{formatDate(item.fecha_solicitud)}</td>
                    <td>{item.respuesta_admin || 'Esperando respuesta'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">
            <BookPlus size={28} />
            <p>Aun no has solicitado libros fuera del catalogo.</p>
          </div>
        )}
      </section>
    </>
  );
}
