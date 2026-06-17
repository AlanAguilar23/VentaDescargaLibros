import { useEffect, useState } from 'react';
import Loader from '../../components/Loader';
import { reporteDescargas } from '../../services/descargasService';
import { formatDate } from '../../services/formatters';

export default function DescargasAdmin() {
  const [descargas, setDescargas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      try {
        setDescargas(await reporteDescargas());
      } catch (requestError) {
        setError(requestError.message || 'No se pudo cargar el reporte de descargas.');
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
          <h1>Descargas</h1>
          <p>Consulta que cliente descargo cada libro y cuantas veces.</p>
        </div>
      </header>

      {error && <div className="alert error">{error}</div>}

      <div className="surface table-wrap">
        <table>
          <thead>
            <tr>
              <th>Libro</th>
              <th>Cliente</th>
              <th>Correo</th>
              <th>Fecha y hora</th>
              <th>IP</th>
              <th>User agent</th>
            </tr>
          </thead>
          <tbody>
            {descargas.map((item) => (
              <tr key={item.id}>
                <td>{item.titulo}</td>
                <td>{item.cliente}</td>
                <td>{item.correo}</td>
                <td>{formatDate(item.fecha_descarga)}</td>
                <td>{item.ip_descarga}</td>
                <td>{item.user_agent}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
