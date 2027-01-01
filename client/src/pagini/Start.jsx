import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { api } from '../api.js';
import CarteCoperta from '../componente/CarteCoperta.jsx';

// Un rand de carti cu titlu; nu apare deloc daca lista e goala (de exemplu, nicio recenzie inca)
function Sectiune({ titlu, carti, extra }) {
  if (!carti?.length) return null;
  return (
    <section className="sectiune-start">
      <h2>{titlu}</h2>
      <div className="grila">
        {carti.map((carte) => (
          <CarteCoperta key={carte.id} carte={carte} extra={extra?.(carte)} />
        ))}
      </div>
    </section>
  );
}

// Pagina de start: cautare rapida, categorii si recomandari
export default function Start() {
  const navigheaza = useNavigate();
  const [text, setText] = useState('');
  const [categorii, setCategorii] = useState([]);
  const [recomandari, setRecomandari] = useState(null);
  const [eroare, setEroare] = useState('');

  useEffect(() => {
    api
      .categorii()
      .then(setCategorii)
      .catch(() => setCategorii([]));
    api
      .recomandari()
      .then(setRecomandari)
      .catch((err) => setEroare(err.message));
  }, []);

  function cauta(e) {
    e.preventDefault();
    const cautare = text.trim();
    navigheaza(cautare ? `/catalog?cautare=${encodeURIComponent(cautare)}` : '/catalog');
  }

  return (
    <>
      <section className="erou">
        <h1>Bine ai venit la BiblioWeb</h1>
        <p>
          Caută cărți, împrumută-le online pentru 14 zile și citește versiunea PDF cât timp le ai.
        </p>
        <form className="filtre" onSubmit={cauta} role="search">
          <input
            type="search"
            placeholder="Caută după titlu…"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <button className="buton">Caută</button>
        </form>
        {categorii.length > 0 && (
          <div className="categorii-start">
            {categorii.map((c) => (
              <Link key={c.id} to={`/catalog?categorieId=${c.id}`} className="categorie-start">
                {c.numeCategorie} <span>{c._count.carti}</span>
              </Link>
            ))}
          </div>
        )}
      </section>

      {eroare && <div className="mesaj mesaj-eroare">{eroare}</div>}
      {!recomandari && !eroare && <p className="secundar">Se încarcă…</p>}

      {recomandari && (
        <>
          <Sectiune
            titlu="Cele mai apreciate"
            carti={recomandari.celeMaiBineNotate}
            extra={(c) => `★ ${c.notaMedie} (${c.numarRecenzii})`}
          />
          <Sectiune
            titlu="Cele mai împrumutate"
            carti={recomandari.celeMaiImprumutate}
            extra={(c) => `Împrumuturi: ${c.numarImprumuturi}`}
          />
          <Sectiune titlu="Adăugate recent" carti={recomandari.celeMaiNoi} />
          <p>
            <Link to="/catalog">Vezi tot catalogul →</Link>
          </p>
        </>
      )}
    </>
  );
}
