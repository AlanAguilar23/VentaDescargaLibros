import { LogIn } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { login } from '../services/authService';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ correo: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (!form.correo || !form.password) {
      setError('Completa correo y contrasena.');
      return;
    }

    setLoading(true);
    try {
      const response = await login(form);
      const destination =
        location.state?.from ||
        (response.user?.rol === 'admin' ? '/admin/dashboard' : '/cliente/panel');
      navigate(destination, { replace: true });
    } catch (requestError) {
      setError(requestError.message || 'Correo o contrasena incorrectos.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-box">
        <h1>Iniciar sesion</h1>
        <p>Entra como cliente o administrador para continuar.</p>
        {error && <div className="alert error">{error}</div>}
        <form className="auth-form" onSubmit={handleSubmit}>
          <label className="field">
            <span>Correo electronico</span>
            <input
              className="input"
              type="email"
              name="correo"
              value={form.correo}
              onChange={updateField}
              autoComplete="email"
              required
            />
          </label>
          <label className="field">
            <span>Contrasena</span>
            <input
              className="input"
              type="password"
              name="password"
              value={form.password}
              onChange={updateField}
              autoComplete="current-password"
              required
            />
          </label>
          <button className="btn" type="submit" disabled={loading}>
            <LogIn size={18} />
            {loading ? 'Validando...' : 'Entrar'}
          </button>
        </form>
        <p className="footer-note">
          No tienes cuenta? <Link to="/registro">Registrate aqui</Link>
        </p>
      </section>
    </main>
  );
}
