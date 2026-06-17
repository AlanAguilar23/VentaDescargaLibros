import { ArrowRight, LockKeyhole, MessageCircle, ShieldCheck } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import LibroCard from '../components/LibroCard';
import Loader from '../components/Loader';
import { getStoredUser } from '../services/authService';
import { solicitarCompra } from '../services/comprasService';
import { listarGeneros, listarLibros } from '../services/librosService';

export default function Home() {
  const navigate = useNavigate();
  const [books, setBooks] = useState([]);
  const [genres, setGenres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    async function load() {
      const [booksResponse, genresResponse] = await Promise.all([listarLibros(), listarGeneros()]);
      setBooks(booksResponse.libros || []);
      setGenres(genresResponse || []);
      if (booksResponse.fromFallback) setNotice(booksResponse.message);
      setLoading(false);
    }

    load();
  }, []);

  const featured = useMemo(() => books.filter((book) => book.destacado).slice(0, 3), [books]);

  async function handleSolicitar(libro) {
    const user = getStoredUser();
    if (!user) {
      navigate('/login', { state: { from: `/libro/${libro.id}` } });
      return;
    }
    if (user.rol !== 'cliente') {
      setNotice('Solo los clientes pueden registrar solicitudes de compra.');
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

  return (
    <>
      <section className="hero">
        <div className="container">
          <div className="hero-content">
            <span className="eyebrow">
              <ShieldCheck size={18} />
              PDFs economicos con descarga protegida
            </span>
            <h1>BooKKSPayFun</h1>
            <p>Compra, descarga y disfruta libros digitales a precios accesibles.</p>
            <div className="hero-actions">
              <Link className="btn green" to="/catalogo">
                Ver catalogo
                <ArrowRight size={18} />
              </Link>
              <Link className="btn secondary" to="/login">
                Iniciar sesion
              </Link>
              <Link className="btn violet" to="/registro">
                Registrarme
              </Link>
            </div>
            <div className="trust-row">
              <div className="trust-item">
                <strong>$10 a $50 MXN</strong>
                <span>Libros PDF de bajo costo para lectura inmediata.</span>
              </div>
              <div className="trust-item">
                <strong>WhatsApp</strong>
                <span>Solicitud con mensaje automatico para continuar el pago.</span>
              </div>
              <div className="trust-item">
                <strong>Seguro</strong>
                <span>Descarga solo con compra autorizada por el administrador.</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section tight">
        <div className="container">
          {notice && <div className="alert info">{notice}</div>}
          <div className="section-head">
            <div>
              <h2>Libros destacados</h2>
              <p>Lecturas listas para solicitar por WhatsApp y descargar desde tu cuenta.</p>
            </div>
            <Link className="btn secondary" to="/catalogo">
              Catalogo completo
            </Link>
          </div>
          {loading ? (
            <Loader />
          ) : (
            <div className="grid book-grid">
              {(featured.length ? featured : books.slice(0, 3)).map((libro) => (
                <LibroCard key={libro.id} libro={libro} onSolicitar={handleSolicitar} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="section info-band">
        <div className="container">
          <div className="section-head">
            <div>
              <h2>Como funciona</h2>
              <p>El pago se confirma fuera del sistema y la descarga se libera desde el panel.</p>
            </div>
          </div>
          <div className="steps">
            <div className="step">
              <MessageCircle size={22} />
              <strong>Solicita</strong>
              <span>Elige un libro y envia el mensaje automatico por WhatsApp.</span>
            </div>
            <div className="step">
              <LockKeyhole size={22} />
              <strong>Espera</strong>
              <span>Tu solicitud queda pendiente mientras el administrador revisa el pago.</span>
            </div>
            <div className="step">
              <ShieldCheck size={22} />
              <strong>Autoriza</strong>
              <span>El administrador aprueba o rechaza desde su panel privado.</span>
            </div>
            <div className="step">
              <ArrowRight size={22} />
              <strong>Descarga</strong>
              <span>Cuando se autoriza, el PDF aparece protegido en Mis compras.</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <h2>Generos populares</h2>
              <p>Filtra el catalogo por genero, autor, anio o precio.</p>
            </div>
          </div>
          <div className="grid genre-grid">
            {genres.slice(0, 8).map((genre) => (
              <Link className="genre-pill" key={genre.id} to={`/catalogo?genero=${genre.id}`}>
                {genre.nombre_genero}
                <ArrowRight size={18} />
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
