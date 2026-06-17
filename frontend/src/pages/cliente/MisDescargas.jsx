import { Download } from 'lucide-react';
import { useEffect, useState } from 'react';
import Loader from '../../components/Loader';
import { misDescargas } from '../../services/descargasService';
import { formatDate } from '../../services/formatters';

export default function MisDescargas() {
  const [descargas, setDescargas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      try {
        setDescargas(await misDescargas());
      } catch (requestError) {
        setError(requestError.message || 'No se pudo cargar el historial de descargas.');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) return <Loader />;

  return (
    <>
      <header className="panel-header">
        <div>
          <h1>Mis descargas</h1>
          <p>Historial de archivos PDF descargados desde tu cuenta.</p>
        </div>
      </header>

      {error && <div className="alert error">{error}</div>}

      {descargas.length ? (
        <div className="surface table-wrap">
          <table>
            <thead>
              <tr>
                <th>Libro</th>
                <th>Ultima descarga</th>
                <th>Numero de descargas</th>
              </tr>
            </thead>
            <tbody>
              {descargas.map((item) => (
                <tr key={`${item.libro_id}-${item.compra_id}`}>
                  <td>{item.titulo}</td>
                  <td>{formatDate(item.ultima_descarga || item.fecha_descarga)}</td>
                  <td>{item.total_descargas || 1}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty-state">
          <Download size={28} />
          <p>No hay descargas registradas todavia.</p>
        </div>
      )}
    </>
  );
}
