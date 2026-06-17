import { useEffect, useState } from 'react';
import Loader from '../../components/Loader';
import { formatMoney } from '../../services/formatters';
import { dashboardAdmin } from '../../services/reportesService';

const cards = [
  ['Total de clientes', 'total_clientes'],
  ['Libros subidos', 'total_libros'],
  ['Compras pendientes', 'compras_pendientes'],
  ['Compras autorizadas', 'compras_autorizadas'],
  ['Ganancia total', 'ganancia_total', 'money'],
  ['Total de descargas', 'total_descargas'],
  ['Libro mas vendido', 'libro_mas_vendido'],
  ['Genero mas vendido', 'genero_mas_vendido'],
];

export default function DashboardAdmin() {
  const [resumen, setResumen] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      try {
        setResumen(await dashboardAdmin());
      } catch (requestError) {
        setError(requestError.message || 'No se pudo cargar el dashboard.');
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
          <h1>Dashboard</h1>
          <p>Resumen general de clientes, compras, ganancias y descargas.</p>
        </div>
      </header>

      {error && <div className="alert error">{error}</div>}

      <div className="stat-grid">
        {cards.map(([label, key, type]) => (
          <div className="stat" key={key}>
            <span>{label}</span>
            <strong>{type === 'money' ? formatMoney(resumen[key]) : resumen[key] || 0}</strong>
          </div>
        ))}
      </div>
    </>
  );
}
