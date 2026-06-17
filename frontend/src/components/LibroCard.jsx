import { Eye, MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function LibroCard({ libro, onSolicitar }) {
  return (
    <article className="book-card">
      <div className="cover">
        {libro.portada_url ? (
          <img src={libro.portada_url} alt={`Portada de ${libro.titulo}`} loading="lazy" />
        ) : (
          <div className="cover-placeholder">
            <span>{libro.titulo}</span>
          </div>
        )}
      </div>
      <div className="book-body">
        <h3>{libro.titulo}</h3>
        <div className="book-meta">
          <span>{libro.autor}</span>
          <span>
            {libro.genero} · {libro.anio_edicion}
          </span>
        </div>
        <div className="price-row">
          <span className="price">${libro.precio} MXN</span>
          <span className={`status ${libro.estado || 'activo'}`}>{libro.estado || 'activo'}</span>
        </div>
        <div className="card-actions">
          <Link className="btn secondary" to={`/libro/${libro.id}`}>
            <Eye size={17} />
            Ver detalles
          </Link>
          <button className="btn green" type="button" onClick={() => onSolicitar?.(libro)}>
            <MessageCircle size={17} />
            Solicitar por WhatsApp
          </button>
        </div>
      </div>
    </article>
  );
}
