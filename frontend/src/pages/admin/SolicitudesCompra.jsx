import { CheckCircle2, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import Loader from '../../components/Loader';
import { autorizarCompra, listarComprasAdmin, rechazarCompra } from '../../services/comprasService';
import { formatDate, formatMoney } from '../../services/formatters';

export default function SolicitudesCompra() {
  const [compras, setCompras] = useState([]);
  const [motivos, setMotivos] = useState({});
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  async function refresh(showLoading = true) {
    if (showLoading) setLoading(true);
    try {
      setCompras(await listarComprasAdmin());
    } catch (error) {
      setMessage(error.message || 'No se pudieron cargar las solicitudes.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;

    async function loadInitial() {
      try {
        const data = await listarComprasAdmin();
        if (active) setCompras(data);
      } catch (error) {
        if (active) setMessage(error.message || 'No se pudieron cargar las solicitudes.');
      } finally {
        if (active) setLoading(false);
      }
    }

    loadInitial();
    return () => {
      active = false;
    };
  }, []);

  async function handleAutorizar(id) {
    try {
      const response = await autorizarCompra(id);
      setMessage(response.message || 'Compra autorizada.');
      refresh();
    } catch (error) {
      setMessage(error.message || 'No se pudo autorizar la compra.');
    }
  }

  async function handleRechazar(id) {
    try {
      const response = await rechazarCompra(id, motivos[id] || '');
      setMessage(response.message || 'Compra rechazada.');
      refresh();
    } catch (error) {
      setMessage(error.message || 'No se pudo rechazar la compra.');
    }
  }

  if (loading) return <Loader />;

  return (
    <>
      <header className="panel-header">
        <div>
          <h1>Solicitudes de compra</h1>
          <p>Autoriza manualmente cuando el pago haya sido confirmado por fuera del sistema.</p>
        </div>
      </header>

      {message && <div className="alert info">{message}</div>}

      <div className="surface table-wrap">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Cliente</th>
              <th>Correo</th>
              <th>Telefono</th>
              <th>Libro</th>
              <th>Precio</th>
              <th>Solicitud</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {compras.map((compra) => (
              <tr key={compra.id}>
                <td>{compra.id}</td>
                <td>{compra.cliente}</td>
                <td>{compra.correo}</td>
                <td>{compra.telefono}</td>
                <td>{compra.titulo}</td>
                <td>{formatMoney(compra.precio)}</td>
                <td>{formatDate(compra.fecha_solicitud)}</td>
                <td>
                  <span className={`status ${compra.estado}`}>{compra.estado}</span>
                </td>
                <td>
                  {compra.estado === 'pendiente' ? (
                    <div className="row-actions">
                      <button className="btn green small" type="button" onClick={() => handleAutorizar(compra.id)}>
                        <CheckCircle2 size={16} />
                        Autorizar
                      </button>
                      <input
                        className="input"
                        placeholder="Motivo opcional"
                        value={motivos[compra.id] || ''}
                        onChange={(event) => setMotivos((current) => ({ ...current, [compra.id]: event.target.value }))}
                      />
                      <button className="btn red small" type="button" onClick={() => handleRechazar(compra.id)}>
                        <XCircle size={16} />
                        Rechazar
                      </button>
                    </div>
                  ) : (
                    <span>{compra.motivo_rechazo || 'Sin acciones'}</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
