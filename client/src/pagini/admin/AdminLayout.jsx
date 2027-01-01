import { NavLink, Outlet } from 'react-router';

export default function AdminLayout() {
  return (
    <>
      <h1>Administrare</h1>
      <nav className="file">
        <NavLink to="/admin" end>
          Cărți
        </NavLink>
        <NavLink to="/admin/autori">Autori</NavLink>
        <NavLink to="/admin/categorii">Categorii</NavLink>
        <NavLink to="/admin/imprumuturi">Împrumuturi active</NavLink>
        <NavLink to="/admin/evenimente">Evenimente</NavLink>
        <NavLink to="/admin/mesaje">Mesaje</NavLink>
      </nav>
      <Outlet />
    </>
  );
}
