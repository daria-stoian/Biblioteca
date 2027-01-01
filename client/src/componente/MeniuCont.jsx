import { startTransition, useEffect, useRef, useState } from 'react';
import { NavLink, useNavigate } from 'react-router';
import { useAuth } from '../auth/useAuth.js';
import Avatar from './Avatar.jsx';

// Meniul contului: se deschide la click pe nume si grupeaza paginile personale
export default function MeniuCont() {
  const { utilizator, iesire } = useAuth();
  const navigheaza = useNavigate();
  const [deschis, setDeschis] = useState(false);
  const zona = useRef(null); // butonul + lista, ca sa stim ce inseamna "click in afara"

  // Cat timp e deschis, se inchide la un click in afara lui sau la tasta Escape
  useEffect(() => {
    if (!deschis) return;
    const laClick = (e) => {
      if (!zona.current?.contains(e.target)) setDeschis(false);
    };
    const laTasta = (e) => {
      if (e.key === 'Escape') setDeschis(false);
    };
    document.addEventListener('mousedown', laClick);
    document.addEventListener('keydown', laTasta);
    return () => {
      document.removeEventListener('mousedown', laClick);
      document.removeEventListener('keydown', laTasta);
    };
  }, [deschis]);

  const inchide = () => setDeschis(false);

  function deconectare() {
    inchide();
    navigheaza('/', { replace: true });
    startTransition(iesire);
  }

  return (
    <div className="meniu-cont" ref={zona}>
      <button
        type="button"
        className="nume-utilizator"
        aria-haspopup="menu"
        aria-expanded={deschis}
        onClick={() => setDeschis((d) => !d)}
      >
        <Avatar utilizator={utilizator} marime={24} />
        {utilizator.numeComplet}
        {utilizator.rol === 'Administrator' && (
          <span className="eticheta eticheta-admin">admin</span>
        )}
        <span className="sageata" aria-hidden="true">
          ▾
        </span>
      </button>

      {deschis && (
        <div className="meniu-cont-lista" role="menu">
          <NavLink role="menuitem" to="/profil" onClick={inchide}>
            Profilul meu
          </NavLink>
          <NavLink role="menuitem" to="/imprumuturi" onClick={inchide}>
            Împrumuturile mele
          </NavLink>
          <NavLink role="menuitem" to="/lista-dorinte" onClick={inchide}>
            Lista de dorințe
          </NavLink>
          <hr />
          <button role="menuitem" type="button" onClick={deconectare}>
            Deconectare
          </button>
        </div>
      )}
    </div>
  );
}
