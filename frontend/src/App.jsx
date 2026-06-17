import { Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import ClienteLayout from './components/ClienteLayout';
import AdminLayout from './components/AdminLayout';
import Home from './pages/Home';
import Login from './pages/Login';
import Registro from './pages/Registro';
import Catalogo from './pages/Catalogo';
import DetalleLibro from './pages/DetalleLibro';
import PanelCliente from './pages/cliente/PanelCliente';
import MisCompras from './pages/cliente/MisCompras';
import MisDescargas from './pages/cliente/MisDescargas';
import PerfilCliente from './pages/cliente/PerfilCliente';
import SolicitarLibroCliente from './pages/cliente/SolicitarLibroCliente';
import DashboardAdmin from './pages/admin/DashboardAdmin';
import GestionLibros from './pages/admin/GestionLibros';
import SubirLibro from './pages/admin/SubirLibro';
import SolicitudesCompra from './pages/admin/SolicitudesCompra';
import GananciasLibro from './pages/admin/GananciasLibro';
import GananciasGenero from './pages/admin/GananciasGenero';
import DescargasAdmin from './pages/admin/DescargasAdmin';
import ClientesAdmin from './pages/admin/ClientesAdmin';
import SolicitudesLibrosAdmin from './pages/admin/SolicitudesLibrosAdmin';

function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/catalogo" element={<Catalogo />} />
        <Route path="/libro/:id" element={<DetalleLibro />} />

        <Route
          path="/cliente"
          element={
            <ProtectedRoute allowedRole="cliente">
              <ClienteLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/cliente/panel" replace />} />
          <Route path="panel" element={<PanelCliente />} />
          <Route path="compras" element={<MisCompras />} />
          <Route path="descargas" element={<MisDescargas />} />
          <Route path="solicitar-libro" element={<SolicitarLibroCliente />} />
          <Route path="perfil" element={<PerfilCliente />} />
        </Route>

        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRole="admin">
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardAdmin />} />
          <Route path="libros" element={<GestionLibros />} />
          <Route path="subir-libro" element={<SubirLibro />} />
          <Route path="solicitudes" element={<SolicitudesCompra />} />
          <Route path="solicitudes-libros" element={<SolicitudesLibrosAdmin />} />
          <Route path="ganancias-libro" element={<GananciasLibro />} />
          <Route path="ganancias-genero" element={<GananciasGenero />} />
          <Route path="descargas" element={<DescargasAdmin />} />
          <Route path="clientes" element={<ClientesAdmin />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default App;
