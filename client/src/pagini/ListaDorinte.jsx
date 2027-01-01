import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { api } from '../api.js';
import CarteCoperta from '../componente/CarteCoperta.jsx';

// Lista de dorinte a cititorului (RF-14)
export default function ListaDorinte() {
  const [carti, setCarti] = useState(null);
  const [eroare, setEroare] = useState('');

  useEffect(() => {
    api
      .listaDorinte()
      .then((lista) => setCarti(lista.map((element) => element.carte)))
      .catch((err) => setEroare(err.message));
  }, []);

  async function elimina(carte) {
    try {
      await api.eliminaDinLista(carte.id);
      setCarti((lista) => lista.filter((c) => c.id !== carte.id));
    } catch (err) {
      setEroare(err.message);
    }
  }

  return (
    <>
      <h1>Lista de dorințe</h1>
      {eroare && <div className="mesaj mesaj-eroare">{eroare}</div>}

      {!carti ? (
        !eroare && <p className="secundar">Se încarcă…</p>
      ) : carti.length === 0 ? (
        <p className="secundar">
          Lista e goală. În pagina unei cărți, apasă „Adaugă în lista de dorințe”.{' '}
          <Link to="/">Mergi la catalog</Link>
        </p>
      ) : (
        <div className="grila">
          {carti.map((carte) => (
            <div className="element-lista" key={carte.id}>
              <CarteCoperta carte={carte} />
              <button
                type="button"
                className="buton-scoate"
                onClick={() => elimina(carte)}
                title="Scoate din lista de dorințe"
                aria-label={`Scoate „${carte.titlu}” din lista de dorințe`}
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
