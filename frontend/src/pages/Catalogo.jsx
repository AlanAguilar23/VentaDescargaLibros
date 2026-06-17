import { Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import LibroCard from '../components/LibroCard';
import Loader from '../components/Loader';
import { getStoredUser } from '../services/authService';
import { solicitarCompra } from '../services/comprasService';
import { listarGeneros, listarLibros } from '../services/librosService';

const defaultFilters = {
  q: '',
  genero: '',
  autor: '',
  anio: '',
  precio_max: '',
};

export default function Catalogo() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [books, setBooks] = useState([]);
  const [genres, setGenres] = useState([]);
  const [filters, setFilters] = useState({
    ...defaultFilters,
    genero: searchParams.get('genero') || '',
  });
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

  const authors = useMemo(() => [...new Set(books.map((book) => book.autor).filter(Boolean))], [books]);
  const years = useMemo(
    () => [...new Set(books.map((book) => book.anio_edicion).filter(Boolean))].sort((a, b) => b - a),
    [books],
  );

  const filteredBooks = useMemo(() => {
    const q = filters.q.trim().toLowerCase();
    return books.filter((book) => {
      const text = `${book.titulo} ${book.autor} ${book.genero} ${book.anio_edicion}`.toLowerCase();
      return (
        (!q || text.includes(q)) &&
        (!filters.genero || String(book.genero_id) === String(filters.genero)) &&
        (!filters.autor || book.autor === filters.autor) &&
        (!filters.anio || String(book.anio_edicion) === String(filters.anio)) &&
        (!filters.precio_max || Number(book.precio) <= Number(filters.precio_max))
      );
    });
  }, [books, filters]);

  function updateFilter(event) {
    const { name, value } = event.target;
    setFilters((current) => ({ ...current, [name]: value }));
  }

  async function handleSolicitar(libro) {
    const user = getStoredUser();
    if (!user) {
      navigate('/login', { state: { from: `/libro/${libro.id}` } });
      return;
    }
    if (user.rol !== 'cliente') {
      setNotice('El administrador no puede solicitar compras como cliente.');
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
    <main className="page">
      <div className="container">
        <div className="page-title">
          <div>
            <h1>Catalogo</h1>
            <p>Busca por titulo, autor, genero, anio o precio.</p>
          </div>
        </div>

        {notice && <div className="alert info">{notice}</div>}

        <div className="filters" aria-label="Filtros del catalogo">
          <label className="field">
            <span>Busqueda</span>
            <span className="input-icon">
              <input
                className="input"
                name="q"
                value={filters.q}
                onChange={updateFilter}
                placeholder="Titulo, autor o genero"
              />
            </span>
          </label>
          <label className="field">
            <span>Genero</span>
            <select className="select" name="genero" value={filters.genero} onChange={updateFilter}>
              <option value="">Todos</option>
              {genres.map((genre) => (
                <option key={genre.id} value={genre.id}>
                  {genre.nombre_genero}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Autor</span>
            <select className="select" name="autor" value={filters.autor} onChange={updateFilter}>
              <option value="">Todos</option>
              {authors.map((author) => (
                <option key={author} value={author}>
                  {author}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Anio</span>
            <select className="select" name="anio" value={filters.anio} onChange={updateFilter}>
              <option value="">Todos</option>
              {years.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Precio max.</span>
            <select className="select" name="precio_max" value={filters.precio_max} onChange={updateFilter}>
              <option value="">Todos</option>
              <option value="20">Hasta $20</option>
              <option value="30">Hasta $30</option>
              <option value="40">Hasta $40</option>
              <option value="50">Hasta $50</option>
            </select>
          </label>
        </div>

        {loading ? (
          <Loader />
        ) : filteredBooks.length ? (
          <div className="grid book-grid">
            {filteredBooks.map((libro) => (
              <LibroCard key={libro.id} libro={libro} onSolicitar={handleSolicitar} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <Search size={28} />
            <p>No hay libros que coincidan con los filtros actuales.</p>
          </div>
        )}
      </div>
    </main>
  );
}
