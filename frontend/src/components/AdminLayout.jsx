import { Outlet } from 'react-router-dom';
import SidebarAdmin from './SidebarAdmin';

export default function AdminLayout() {
  return (
    <main className="private-layout">
      <SidebarAdmin />
      <section className="private-content">
        <Outlet />
      </section>
    </main>
  );
}
