import { MessageCircle, ShieldCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Loader from '../components/Loader';
import { getStoredUser } from '../services/authService';
import { solicitarCompra } from '../services/comprasService';
import { formatMoney } from '../services/formatters';
import { detalleLibro } from '../services/librosService';

export default function DetalleLibro() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [libro, setLibro] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const response = await detalleLibro(id);
        setLibro(response.libro);
        if (response.fromFallback) setNotice(response.message);
      } catch (error) {
        setNotice(error.message || 'No se encontro el libro solicitado.');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  async function handleSolicitar() {
    const user = getStoredUser();
    if (!user) {
      navigate('/login', { state: { from: `/libro/${id}` } });
      return;
    }
    if (user.rol !== 'cliente') {
      setNotice('Solo una cuenta de cliente puede solicitar compras.');
      return;
    }

    try {
      const response = await solicitarCompra(libro.id);
      setNotice(response.message || 'Tu solicitud de compra fue registrada.');
      if (response.whatsapp_url) window.open(response.whatsapp_url, '_blank', 'noopener,noreferrer');
    } catch (error) {
      setNotice(error.message || 'No se pudo registrar la solicitud.');
    }
  }

  if (loading) return <Loader />;

  if (!libro) {
    return (
      <main className="page">
        <div className="container">
          <div className="alert error">{notice}</div>
        </div>
      </main>
    );
  }

  return (
    <main className="page">
      <div className="container">
        {notice && <div className="alert info">{notice}</div>}
        <div className="detail-layout">
          <div className="detail-cover">
            <div className="cover">
              {libro.portada_url ? (
                <img src={libro.portada_url} alt={`Portada de ${libro.titulo}`} />
              ) : (
                <div className="cover-placeholder">
                  <span>{libro.titulo}</span>
                </div>
              )}
            </div>
          </div>

          <section className="detail-content">
            <span className={`status ${libro.estado || 'activo'}`}>{libro.estado || 'activo'}</span>
            <h1>{libro.titulo}</h1>
            <p>{libro.sinopsis}</p>

            <div className="meta-list">
              <div className="meta-box">
                <span>Autor</span>
                <strong>{libro.autor}</strong>
              </div>
              <div className="meta-box">
                <span>Genero</span>
                <strong>{libro.genero}</strong>
              </div>
              <div className="meta-box">
                <span>Anio de edicion</span>
                <strong>{libro.anio_edicion}</strong>
              </div>
              <div className="meta-box">
                <span>Precio</span>
                <strong>{formatMoney(libro.precio)}</strong>
              </div>
            </div>

            <button className="btn green" type="button" onClick={handleSolicitar}>
              <MessageCircle size={18} />
              Solicitar compra por WhatsApp
            </button>
            <div className="alert success">
              <ShieldCheck size={18} />
              El PDF se descarga solo desde una compra autorizada y registrada en tu cuenta.
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
