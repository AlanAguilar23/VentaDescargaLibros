import { useEffect, useState } from 'react';
import Loader from '../../components/Loader';
import { formatMoney } from '../../services/formatters';
import { gananciasPorLibro } from '../../services/reportesService';

export default function GananciasLibro() {
  const [reporte, setReporte] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      try {
        setReporte(await gananciasPorLibro());
      } catch (requestError) {
        setError(requestError.message || 'No se pudo cargar el reporte.');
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
          <h1>Ganancias por libro</h1>
          <p>Solo se suman compras autorizadas o descargadas.</p>
        </div>
      </header>

      {error && <div className="alert error">{error}</div>}

      <div className="surface table-wrap">
        <table>
          <thead>
            <tr>
              <th>Libro</th>
              <th>Autor</th>
              <th>Genero</th>
              <th>Precio</th>
              <th>Ventas</th>
              <th>Ganancia</th>
            </tr>
          </thead>
          <tbody>
            {reporte.map((item) => (
              <tr key={item.libro_id}>
                <td>{item.titulo}</td>
                <td>{item.autor}</td>
                <td>{item.genero}</td>
                <td>{formatMoney(item.precio)}</td>
                <td>{item.ventas}</td>
                <td>{formatMoney(item.ganancia_total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
