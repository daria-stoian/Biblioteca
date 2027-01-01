import { Link, NavLink } from 'react-router';
import { useAuth } from '../auth/useAuth.js';
import MeniuCont from './MeniuCont.jsx';

export default function Antet() {
  const { utilizator } = useAuth();

  return (
    <header className="antet">
      <div className="antet-continut">
        <Link to="/" className="logo">
          📚 BiblioWeb
        </Link>

        {/* In bara raman paginile pentru toata lumea; cele personale sunt in meniul contului */}
        <nav className="meniu">
          <NavLink to="/catalog">Catalog</NavLink>
          <NavLink to="/autori">Autori</NavLink>
          <NavLink to="/evenimente">Evenimente</NavLink>
          {utilizator?.rol === 'Administrator' && <NavLink to="/admin">Administrare</NavLink>}
        </nav>

        <div className="utilizator">
          {utilizator ? (
            <MeniuCont />
          ) : (
            <>
              <Link to="/login">Autentificare</Link>
              <Link to="/inregistrare" className="buton buton-secundar buton-mic">
                Cont nou
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
