import { Save, Upload } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Loader from '../../components/Loader';
import { crearLibro, detalleLibro, editarLibro, listarGeneros } from '../../services/librosService';

const initialForm = {
  titulo: '',
  sinopsis: '',
  autor: '',
  genero_id: '',
  anio_edicion: new Date().getFullYear(),
  precio: 10,
  estado: 'activo',
};

export default function SubirLibro() {
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('edit');
  const editing = Boolean(editId);
  const [form, setForm] = useState(initialForm);
  const [generos, setGeneros] = useState([]);
  const [portada, setPortada] = useState(null);
  const [archivoPdf, setArchivoPdf] = useState(null);
  const [loading, setLoading] = useState(Boolean(editId));
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const title = useMemo(() => (editing ? 'Editar libro' : 'Subir libro'), [editing]);

  useEffect(() => {
    async function load() {
      try {
        setGeneros(await listarGeneros());
        if (editId) {
          const response = await detalleLibro(editId);
          const libro = response.libro;
          setForm({
            titulo: libro.titulo || '',
            sinopsis: libro.sinopsis || '',
            autor: libro.autor || '',
            genero_id: libro.genero_id || '',
            anio_edicion: libro.anio_edicion || new Date().getFullYear(),
            precio: libro.precio || 10,
            estado: libro.estado || 'activo',
          });
        }
      } catch (requestError) {
        setError(requestError.message || 'No se pudo preparar el formulario.');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [editId]);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function validate() {
    if (!form.titulo.trim() || !form.sinopsis.trim() || !form.autor.trim() || !form.genero_id) {
      return 'Completa titulo, sinopsis, autor y genero.';
    }
    if (Number(form.precio) < 10 || Number(form.precio) > 50) {
      return 'El precio debe estar entre $10 y $50 MXN.';
    }
    if (!editing && !portada) return 'Selecciona una portada JPG, PNG o WEBP.';
    if (!editing && !archivoPdf) return 'Selecciona un archivo PDF.';
    if (portada && !/\.(jpe?g|png|webp)$/i.test(portada.name)) return 'La portada debe ser JPG, JPEG, PNG o WEBP.';
    if (archivoPdf && !/\.pdf$/i.test(archivoPdf.name)) return 'El archivo del libro debe ser PDF.';
    return '';
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setMessage('');

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    const payload = new FormData();
    if (editing) payload.append('id', editId);
    Object.entries(form).forEach(([key, value]) => payload.append(key, value));
    if (portada) payload.append('portada', portada);
    if (archivoPdf) payload.append('archivo_pdf', archivoPdf);

    setSaving(true);
    try {
      const response = editing ? await editarLibro(payload) : await crearLibro(payload);
      setMessage(response.message || 'Libro guardado correctamente.');
      if (!editing) {
        setForm(initialForm);
        setPortada(null);
        setArchivoPdf(null);
        event.target.reset();
      }
    } catch (requestError) {
      setError(requestError.message || 'No se pudo guardar el libro.');
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <Loader />;

  return (
    <>
      <header className="panel-header">
        <div>
          <h1>{title}</h1>
          <p>Registra libros PDF con precio controlado y archivos validados.</p>
        </div>
      </header>

      {error && <div className="alert error">{error}</div>}
      {message && <div className="alert success">{message}</div>}

      <form className="surface pad form-grid" onSubmit={handleSubmit}>
        <label className="field">
          <span>Titulo</span>
          <input className="input" name="titulo" value={form.titulo} onChange={updateField} required />
        </label>
        <label className="field">
          <span>Autor</span>
          <input className="input" name="autor" value={form.autor} onChange={updateField} required />
        </label>
        <label className="field full">
          <span>Sinopsis</span>
          <textarea className="textarea" name="sinopsis" value={form.sinopsis} onChange={updateField} required />
        </label>
        <label className="field">
          <span>Genero</span>
          <select className="select" name="genero_id" value={form.genero_id} onChange={updateField} required>
            <option value="">Selecciona un genero</option>
            {generos.map((genero) => (
              <option key={genero.id} value={genero.id}>
                {genero.nombre_genero}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Anio de edicion</span>
          <input
            className="input"
            type="number"
            min="1900"
            max="2100"
            name="anio_edicion"
            value={form.anio_edicion}
            onChange={updateField}
            required
          />
        </label>
        <label className="field">
          <span>Precio MXN</span>
          <input className="input" type="number" min="10" max="50" name="precio" value={form.precio} onChange={updateField} required />
        </label>
        <label className="field">
          <span>Estado</span>
          <select className="select" name="estado" value={form.estado} onChange={updateField}>
            <option value="activo">Activo</option>
            <option value="inactivo">Inactivo</option>
          </select>
        </label>
        <label className="field">
          <span>Portada</span>
          <input className="input" type="file" accept=".jpg,.jpeg,.png,.webp" onChange={(event) => setPortada(event.target.files[0])} />
          <small className="file-note">JPG, JPEG, PNG o WEBP. Maximo definido por backend.</small>
        </label>
        <label className="field">
          <span>Archivo PDF</span>
          <input className="input" type="file" accept="application/pdf,.pdf" onChange={(event) => setArchivoPdf(event.target.files[0])} />
          <small className="file-note">El PDF se guarda fuera de acceso publico directo.</small>
        </label>
        <div className="full section-actions">
          <button className="btn green" type="submit" disabled={saving}>
            {editing ? <Save size={18} /> : <Upload size={18} />}
            {saving ? 'Guardando...' : 'Guardar libro'}
          </button>
        </div>
      </form>
    </>
  );
}
