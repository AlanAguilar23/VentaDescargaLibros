import { MessageSquareReply } from 'lucide-react';
import { useEffect, useState } from 'react';
import Loader from '../../components/Loader';
import { formatDate } from '../../services/formatters';
import {
  listarSolicitudesLibrosAdmin,
  responderSolicitudLibro,
} from '../../services/solicitudesLibrosService';

export default function SolicitudesLibrosAdmin() {
  const [solicitudes, setSolicitudes] = useState([]);
  const [respuestas, setRespuestas] = useState({});
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  async function refresh(showLoading = true) {
    if (showLoading) setLoading(true);
    try {
      setSolicitudes(await listarSolicitudesLibrosAdmin());
    } catch (requestError) {
      setMessage(requestError.message || 'No se pudieron cargar las solicitudes de libros.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const data = await listarSolicitudesLibrosAdmin();
        if (active) setSolicitudes(data);
      } catch (requestError) {
        if (active) setMessage(requestError.message || 'No se pudieron cargar las solicitudes de libros.');
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, []);

  async function handleResponder(id, estado = 'respondida') {
    const respuesta = respuestas[id]?.trim();
    if (!respuesta) {
      setMessage('Escribe una respuesta antes de enviarla.');
      return;
    }

    try {
      const response = await responderSolicitudLibro(id, respuesta, estado);
      setMessage(response.message || 'Respuesta enviada.');
      setRespuestas((current) => ({ ...current, [id]: '' }));
      refresh(false);
    } catch (requestError) {
      setMessage(requestError.message || 'No se pudo enviar la respuesta.');
    }
  }

  if (loading) return <Loader />;

  return (
    <>
      <header className="panel-header">
        <div>
          <h1>Solicitudes de libros</h1>
          <p>Revisa los libros que piden los clientes y responde desde el panel.</p>
        </div>
      </header>

      {message && <div className="alert info">{message}</div>}

      {solicitudes.length ? (
        <div className="surface table-wrap">
          <table>
            <thead>
              <tr>
                <th>Cliente</th>
                <th>Contacto</th>
                <th>Libro solicitado</th>
                <th>Mensaje</th>
                <th>Estado</th>
                <th>Fecha</th>
                <th>Respuesta</th>
              </tr>
            </thead>
            <tbody>
              {solicitudes.map((item) => (
                <tr key={item.id}>
                  <td>{item.cliente}</td>
                  <td>
                    {item.correo}
                    <br />
                    {item.telefono}
                  </td>
                  <td>
                    <strong>{item.titulo_solicitado}</strong>
                    <br />
                    {[item.autor_sugerido, item.genero_sugerido, item.anio_sugerido].filter(Boolean).join(' · ') ||
                      'Sin detalles extra'}
                  </td>
                  <td>{item.mensaje || 'Sin mensaje adicional'}</td>
                  <td>
                    <span className={`status ${item.estado}`}>{item.estado}</span>
                  </td>
                  <td>{formatDate(item.fecha_solicitud)}</td>
                  <td>
                    {item.estado === 'pendiente' ? (
                      <div className="response-box">
                        <textarea
                          className="textarea compact"
                          value={respuestas[item.id] || ''}
                          onChange={(event) =>
                            setRespuestas((current) => ({ ...current, [item.id]: event.target.value }))
                          }
                          placeholder="Respuesta para el cliente"
                        />
                        <div className="row-actions">
                          <button className="btn green small" type="button" onClick={() => handleResponder(item.id)}>
                            <MessageSquareReply size={16} />
                            Responder
                          </button>
                          <button
                            className="btn secondary small"
                            type="button"
                            onClick={() => handleResponder(item.id, 'cerrada')}
                          >
                            Cerrar
                          </button>
                        </div>
                      </div>
                    ) : (
                      <span>{item.respuesta_admin}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty-state">
          <MessageSquareReply size={28} />
          <p>No hay solicitudes de libros registradas.</p>
        </div>
      )}
    </>
  );
}
