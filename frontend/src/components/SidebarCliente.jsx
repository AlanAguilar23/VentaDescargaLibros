import { BookPlus, Download, Home, ReceiptText, UserRound } from 'lucide-react';
import { NavLink } from 'react-router-dom';

export default function SidebarCliente() {
  return (
    <aside className="sidebar">
      <div className="sidebar-title">Panel del cliente</div>
      <nav className="side-nav" aria-label="Menu cliente">
        <NavLink to="/cliente/panel">
          <Home size={18} />
          Inicio
        </NavLink>
        <NavLink to="/cliente/compras">
          <ReceiptText size={18} />
          Mis compras
        </NavLink>
        <NavLink to="/cliente/descargas">
          <Download size={18} />
          Mis descargas
        </NavLink>
        <NavLink to="/cliente/solicitar-libro">
          <BookPlus size={18} />
          Solicitar libro
        </NavLink>
        <NavLink to="/cliente/perfil">
          <UserRound size={18} />
          Mi perfil
        </NavLink>
      </nav>
    </aside>
  );
}
