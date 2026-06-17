import {
  BarChart3,
  BookPlus,
  Download,
  Gauge,
  Inbox,
  Library,
  ReceiptText,
  Tags,
  Users,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';

export default function SidebarAdmin() {
  return (
    <aside className="sidebar">
      <div className="sidebar-title">Panel administrativo</div>
      <nav className="side-nav" aria-label="Menu administrador">
        <NavLink to="/admin/dashboard">
          <Gauge size={18} />
          Dashboard
        </NavLink>
        <NavLink to="/admin/libros">
          <Library size={18} />
          Libros
        </NavLink>
        <NavLink to="/admin/subir-libro">
          <BookPlus size={18} />
          Subir libro
        </NavLink>
        <NavLink to="/admin/solicitudes">
          <ReceiptText size={18} />
          Solicitudes
        </NavLink>
        <NavLink to="/admin/solicitudes-libros">
          <Inbox size={18} />
          Solicitudes libros
        </NavLink>
        <NavLink to="/admin/ganancias-libro">
          <BarChart3 size={18} />
          Por libro
        </NavLink>
        <NavLink to="/admin/ganancias-genero">
          <Tags size={18} />
          Por genero
        </NavLink>
        <NavLink to="/admin/descargas">
          <Download size={18} />
          Descargas
        </NavLink>
        <NavLink to="/admin/clientes">
          <Users size={18} />
          Clientes
        </NavLink>
      </nav>
    </aside>
  );
}
