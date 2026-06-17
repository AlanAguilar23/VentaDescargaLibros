import { BookOpen, BookPlus, Download, ReceiptText, UserRound } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Loader from '../../components/Loader';
import { getStoredUser } from '../../services/authService';
import { misCompras } from '../../services/comprasService';
import { misDescargas } from '../../services/descargasService';

export default function PanelCliente() {
  const user = getStoredUser();
  const [stats, setStats] = useState({ compras: 0, autorizadas: 0, pendientes: 0, descargas: 0 });
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const [compras, descargas] = await Promise.all([misCompras(), misDescargas()]);
        setStats({
          compras: compras.length,
          autorizadas: compras.filter((item) => ['autorizada', 'descargada'].includes(item.estado)).length,
          pendientes: compras.filter((item) => item.estado === 'pendiente').length,
          descargas: descargas.reduce((total, item) => total + Number(item.total_descargas || 1), 0),
        });
      } catch (error) {
        setNotice(error.message || 'Conecta XAMPP e inicia sesion para ver tus datos reales.');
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
          <h1>Hola, {user?.nombre_completo}</h1>
          <p>Desde aqui puedes revisar compras, descargas y tus datos de cuenta.</p>
        </div>
        <Link className="btn green" to="/catalogo">
          <BookOpen size={18} />
          Ver catalogo
        </Link>
      </header>

      {notice && <div className="alert info">{notice}</div>}

      <div className="stat-grid">
        <div className="stat">
          <span>Compras solicitadas</span>
          <strong>{stats.compras}</strong>
        </div>
        <div className="stat">
          <span>Autorizadas</span>
          <strong>{stats.autorizadas}</strong>
        </div>
        <div className="stat">
          <span>Pendientes</span>
          <strong>{stats.pendientes}</strong>
        </div>
        <div className="stat">
          <span>Descargas</span>
          <strong>{stats.descargas}</strong>
        </div>
      </div>

      <section className="surface pad">
        <div className="grid genre-grid">
          <Link className="genre-pill" to="/cliente/perfil">
            <UserRound size={20} />
            Mi perfil
          </Link>
          <Link className="genre-pill" to="/cliente/compras">
            <ReceiptText size={20} />
            Mis compras
          </Link>
          <Link className="genre-pill" to="/cliente/descargas">
            <Download size={20} />
            Mis descargas
          </Link>
          <Link className="genre-pill" to="/cliente/solicitar-libro">
            <BookPlus size={20} />
            Solicitar libro
          </Link>
        </div>
      </section>
    </>
  );
}
