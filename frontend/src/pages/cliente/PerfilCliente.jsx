import { useEffect, useState } from 'react';
import Loader from '../../components/Loader';
import { getStoredUser, perfil } from '../../services/authService';
import { formatDate } from '../../services/formatters';

export default function PerfilCliente() {
  const [user, setUser] = useState(getStoredUser());
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const response = await perfil();
        setUser(response.user);
      } catch (error) {
        setNotice(error.message || 'Mostrando el perfil guardado localmente.');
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
          <h1>Mi perfil</h1>
          <p>Datos de registro usados para identificar tus compras por WhatsApp.</p>
        </div>
      </header>

      {notice && <div className="alert info">{notice}</div>}

      <section className="surface pad">
        <div className="meta-list">
          <div className="meta-box">
            <span>Nombre</span>
            <strong>{user?.nombre_completo}</strong>
          </div>
          <div className="meta-box">
            <span>Correo</span>
            <strong>{user?.correo}</strong>
          </div>
          <div className="meta-box">
            <span>Telefono</span>
            <strong>{user?.telefono || 'Sin telefono'}</strong>
          </div>
          <div className="meta-box">
            <span>Fecha de registro</span>
            <strong>{formatDate(user?.fecha_registro)}</strong>
          </div>
        </div>
      </section>
    </>
  );
}
