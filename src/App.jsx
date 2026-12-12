import { Navigate, NavLink, Outlet, Route, Routes, useNavigate } from 'react-router-dom';
import { useAuth } from './Autenticador.jsx';
import Autenticacion from './pages/Validacion.jsx';
import { DetalleConfiguracion, EditorConfiguracion, ListaConfiguraciones } from './pages/Configs.jsx';
import { Modulos, Registros, Usuarios } from './pages/Admin.jsx';
function RutaProtegida({ soloAdministrador, children }) {
  const { user: usuario } = useAuth();
  if (!usuario) return <Navigate to="/login" replace />;
  if (soloAdministrador && usuario.rol !== 'Administrador') return <Navigate to="/" replace />;
  return children;
}
function Estructura() {
  const { user: usuario, logout: cerrarSesion } = useAuth();
  const navegar = useNavigate();
  const esAdministrador = usuario.rol === 'Administrador';
  return (
    <>
      <header className="top">
        <span className="marca">Charged Client</span>
        <nav>
          <NavLink to="/" end>{esAdministrador ? 'Configuraciones' : 'Mis configuraciones'}</NavLink>
          <NavLink to="/modulos">Módulos</NavLink>
          {esAdministrador && (
            <>
              <NavLink to="/admin/usuarios">Usuarios</NavLink>
              <NavLink to="/admin/registros">Registros</NavLink>
            </>
          )}
        </nav>
        <div className="yo">
          <span>{usuario.nombre}</span>
          <button className="btn small" onClick={() => { cerrarSesion(); navegar('/login'); }}>Salir</button>
        </div>
      </header>
      <main><Outlet /></main>
    </>
  );
}
export default function Aplicacion() {
  return (
    <Routes>
      <Route path="/login" element={<Autenticacion />} />
      <Route path="/registro" element={<Autenticacion registro />} />
      <Route element={<RutaProtegida><Estructura /></RutaProtegida>}>
        <Route index element={<ListaConfiguraciones />} />
        <Route path="configs/ver/:id" element={<RutaProtegida soloAdministrador><DetalleConfiguracion /></RutaProtegida>} />
        <Route path="configs/:id" element={<EditorConfiguracion />} />
        <Route path="modulos" element={<Modulos />} />
        <Route path="admin/modulos" element={<Navigate to="/modulos" replace />} />
        <Route path="admin/usuarios" element={<RutaProtegida soloAdministrador><Usuarios /></RutaProtegida>} />
        <Route path="admin/registros" element={<RutaProtegida soloAdministrador><Registros /></RutaProtegida>} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}