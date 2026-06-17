import { Outlet } from 'react-router-dom';
import SidebarCliente from './SidebarCliente';

export default function ClienteLayout() {
  return (
    <main className="private-layout">
      <SidebarCliente />
      <section className="private-content">
        <Outlet />
      </section>
    </main>
  );
}
