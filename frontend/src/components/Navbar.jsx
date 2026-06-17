import { BookOpen, LayoutDashboard, LogIn, LogOut, UserPlus } from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import { getStoredUser, logout } from '../services/authService';

export default function Navbar() {
  const navigate = useNavigate();
  const user = getStoredUser();

  async function handleLogout() {
    await logout();
    navigate('/');
  }

  return (
    <header className="navbar">
      <div className="container nav-inner">
        <NavLink className="brand" to="/">
          <span className="brand-mark">
            <BookOpen size={21} />
          </span>
          <span>BooKKSPayFun</span>
        </NavLink>

        <nav className="nav-links" aria-label="Navegacion principal">
          <NavLink className="nav-link" to="/catalogo">
            Catalogo
          </NavLink>
          {user ? (
            <>
              <NavLink
                className="nav-link"
                to={user.rol === 'admin' ? '/admin/dashboard' : '/cliente/panel'}
              >
                <LayoutDashboard size={18} />
                Panel
              </NavLink>
              <button className="btn ghost small" type="button" onClick={handleLogout}>
                <LogOut size={17} />
                Salir
              </button>
            </>
          ) : (
            <>
              <NavLink className="btn secondary small" to="/login">
                <LogIn size={17} />
                Entrar
              </NavLink>
              <NavLink className="btn small" to="/registro">
                <UserPlus size={17} />
                Registrarme
              </NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
