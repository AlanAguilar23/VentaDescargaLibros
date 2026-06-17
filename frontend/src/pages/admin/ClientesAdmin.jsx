import { useEffect, useState } from 'react';
import Loader from '../../components/Loader';
import { formatDate } from '../../services/formatters';
import { clientesRegistrados } from '../../services/reportesService';

export default function ClientesAdmin() {
  const [clientes, setClientes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      try {
        setClientes(await clientesRegistrados());
      } catch (requestError) {
        setError(requestError.message || 'No se pudieron cargar los clientes.');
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
          <h1>Clientes registrados</h1>
          <p>Consulta datos de contacto, compras y descargas.</p>
        </div>
      </header>

      {error && <div className="alert error">{error}</div>}

      <div className="surface table-wrap">
        <table>
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Correo</th>
              <th>Telefono</th>
              <th>Registro</th>
              <th>Compras</th>
              <th>Descargas</th>
            </tr>
          </thead>
          <tbody>
            {clientes.map((cliente) => (
              <tr key={cliente.id}>
                <td>{cliente.nombre_completo}</td>
                <td>{cliente.correo}</td>
                <td>{cliente.telefono}</td>
                <td>{formatDate(cliente.fecha_registro)}</td>
                <td>{cliente.compras_realizadas}</td>
                <td>{cliente.descargas_realizadas}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
