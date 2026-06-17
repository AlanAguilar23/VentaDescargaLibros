import { UserPlus } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { registro } from '../services/authService';

const initialForm = {
  nombre_completo: '',
  correo: '',
  telefono: '',
  password: '',
  confirmar_password: '',
};

export default function Registro() {
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function validate() {
    if (Object.values(form).some((value) => !value.trim())) return 'No permitimos campos vacios.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.correo)) return 'Ingresa un correo valido.';
    if (form.password.length < 8) return 'La contrasena debe tener minimo 8 caracteres.';
    if (form.password !== form.confirmar_password) return 'Las contrasenas no coinciden.';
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

    setLoading(true);
    try {
      const response = await registro(form);
      setMessage(response.message || 'Tu cuenta fue creada correctamente. Ahora puedes iniciar sesion.');
      setForm(initialForm);
      setTimeout(() => navigate('/login'), 900);
    } catch (requestError) {
      setError(requestError.message || 'No se pudo completar el registro.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-box">
        <h1>Crear cuenta</h1>
        <p>Registrate como cliente para solicitar compras y descargar tus PDFs autorizados.</p>
        {error && <div className="alert error">{error}</div>}
        {message && <div className="alert success">{message}</div>}
        <form className="auth-form" onSubmit={handleSubmit}>
          <label className="field">
            <span>Nombre completo</span>
            <input className="input" name="nombre_completo" value={form.nombre_completo} onChange={updateField} required />
          </label>
          <label className="field">
            <span>Correo electronico</span>
            <input className="input" type="email" name="correo" value={form.correo} onChange={updateField} required />
          </label>
          <label className="field">
            <span>Telefono</span>
            <input className="input" name="telefono" value={form.telefono} onChange={updateField} required />
          </label>
          <label className="field">
            <span>Contrasena</span>
            <input className="input" type="password" name="password" value={form.password} onChange={updateField} required />
          </label>
          <label className="field">
            <span>Confirmar contrasena</span>
            <input
              className="input"
              type="password"
              name="confirmar_password"
              value={form.confirmar_password}
              onChange={updateField}
              required
            />
          </label>
          <button className="btn" type="submit" disabled={loading}>
            <UserPlus size={18} />
            {loading ? 'Creando...' : 'Registrarme'}
          </button>
        </form>
        <p className="footer-note">
          Ya tienes cuenta? <Link to="/login">Inicia sesion</Link>
        </p>
      </section>
    </main>
  );
}
