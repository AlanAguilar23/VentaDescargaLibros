import { Download, MessageCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import Loader from '../../components/Loader';
import { descargarCompra, misCompras } from '../../services/comprasService';
import { formatDate, formatMoney } from '../../services/formatters';

export default function MisCompras() {
  const [compras, setCompras] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    async function load() {
      try {
        setCompras(await misCompras());
      } catch (requestError) {
        setError(requestError.message || 'No se pudieron cargar tus compras.');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function handleDownload(compra) {
    setError('');
    setNotice('');
    try {
      await descargarCompra(compra.id, `${compra.titulo}.pdf`);
      setNotice('Descarga iniciada correctamente.');
    } catch (requestError) {
      setError(requestError.message || 'No se pudo descargar el PDF.');
    }
  }

  function renderAction(compra) {
    if (['autorizada', 'descargada'].includes(compra.estado)) {
      return (
        <button className="btn green small" type="button" onClick={() => handleDownload(compra)}>
          <Download size={16} />
          Descargar PDF
        </button>
      );
    }
    if (compra.estado === 'pendiente') return <span>Esperando autorizacion</span>;
    return <span>Contacta al administrador</span>;
  }

  if (loading) return <Loader />;

  return (
    <>
      <header className="panel-header">
        <div>
          <h1>Mis compras</h1>
          <p>Las descargas se habilitan solo cuando el administrador autoriza el pago.</p>
        </div>
      </header>

      {error && <div className="alert error">{error}</div>}
      {notice && <div className="alert success">{notice}</div>}

      {compras.length ? (
        <div className="surface table-wrap">
          <table>
            <thead>
              <tr>
                <th>Libro</th>
                <th>Precio</th>
                <th>Solicitud</th>
                <th>Estado</th>
                <th>Autorizacion</th>
                <th>Accion</th>
              </tr>
            </thead>
            <tbody>
              {compras.map((compra) => (
                <tr key={compra.id}>
                  <td>{compra.titulo}</td>
                  <td>{formatMoney(compra.precio)}</td>
                  <td>{formatDate(compra.fecha_solicitud)}</td>
                  <td>
                    <span className={`status ${compra.estado}`}>{compra.estado}</span>
                  </td>
                  <td>{formatDate(compra.fecha_autorizacion)}</td>
                  <td>{renderAction(compra)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty-state">
          <MessageCircle size={28} />
          <p>Aun no tienes compras registradas.</p>
        </div>
      )}
    </>
  );
}
