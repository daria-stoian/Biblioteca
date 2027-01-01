import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { api } from '../api.js';

// Lista autorilor, cu cautare dupa nume (RF-03)
export default function Autori() {
  const [text, setText] = useState('');
  const [cautare, setCautare] = useState('');
  const [autori, setAutori] = useState(null);
  const [eroare, setEroare] = useState('');

  useEffect(() => {
    let anulat = false;
    api
      .autori(cautare)
      .then((lista) => !anulat && setAutori(lista))
      .catch((err) => !anulat && setEroare(err.message));
    return () => {
      anulat = true;
    };
  }, [cautare]);

  function cauta(e) {
    e.preventDefault();
    setCautare(text.trim());
  }

  return (
    <>
      <h1>Autori</h1>
      <form className="filtre" onSubmit={cauta} role="search">
        <input
          type="search"
          placeholder="Caută după nume…"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button className="buton">Caută</button>
      </form>

      {eroare && <div className="mesaj mesaj-eroare">{eroare}</div>}
      {!autori && !eroare && <p className="secundar">Se încarcă…</p>}
      {autori?.length === 0 && <p className="secundar">Niciun autor găsit.</p>}

      {autori?.length > 0 && (
        <ul className="lista-autori">
          {autori.map((a) => (
            <li key={a.id}>
              <Link to={`/autori/${a.id}`}>{a.numeAutor}</Link>
              <span className="secundar">Cărți: {a._count.carti}</span>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
