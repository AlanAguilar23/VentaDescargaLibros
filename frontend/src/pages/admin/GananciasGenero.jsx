import { useEffect, useState } from 'react';
import Loader from '../../components/Loader';
import { formatMoney } from '../../services/formatters';
import { gananciasPorGenero } from '../../services/reportesService';

export default function GananciasGenero() {
  const [reporte, setReporte] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      try {
        setReporte(await gananciasPorGenero());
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
          <h1>Ganancias por genero</h1>
          <p>Resumen acumulado por categoria de libros.</p>
        </div>
      </header>

      {error && <div className="alert error">{error}</div>}

      <div className="surface table-wrap">
        <table>
          <thead>
            <tr>
              <th>Genero</th>
              <th>Libros vendidos</th>
              <th>Total de compras</th>
              <th>Ganancia</th>
            </tr>
          </thead>
          <tbody>
            {reporte.map((item) => (
              <tr key={item.genero_id}>
                <td>{item.genero}</td>
                <td>{item.libros_vendidos}</td>
                <td>{item.total_compras}</td>
                <td>{formatMoney(item.ganancia_total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
