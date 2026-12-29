import { startTransition } from 'react';
import { Link, NavLink, useNavigate } from 'react-router';
import { useAuth } from '../auth/useAuth.js';
import Avatar from './Avatar.jsx';

export default function Antet() {
  const { utilizator, iesire } = useAuth();
  const navigheaza = useNavigate();

  function deconectare() {
    navigheaza('/', { replace: true });
    startTransition(iesire);
  }

  return (
    <header className="antet">
      <div className="antet-continut">
        <Link to="/" className="logo">📚 BiblioWeb</Link>

        <nav className="meniu">
          <NavLink to="/catalog">Catalog</NavLink>
          <NavLink to="/autori">Autori</NavLink>
          <NavLink to="/evenimente">Evenimente</NavLink>
          {utilizator && <NavLink to="/imprumuturi">Împrumuturile mele</NavLink>}
          {utilizator && <NavLink to="/lista-dorinte">Lista de dorințe</NavLink>}
          {utilizator?.rol === 'Administrator' && <NavLink to="/admin">Administrare</NavLink>}
        </nav>

        <div className="utilizator">
          {utilizator ? (
            <>
            <Link to="/profil" className="nume-utilizator" title="Profilul meu">
                <Avatar utilizator={utilizator} marime={24} />
                {utilizator.numeComplet}
                {utilizator.rol === 'Administrator' && <span className="eticheta eticheta-admin">admin</span>}
              </Link>
              <button className="buton buton-secundar buton-mic" onClick={deconectare}>Deconectare</button>
            </>
          ) : (
            <>
              <Link to="/login">Autentificare</Link>
              <Link to="/inregistrare" className="buton buton-secundar buton-mic">Cont nou</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
