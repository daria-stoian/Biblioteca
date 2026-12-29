import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { api } from '../api.js';
import CarteCoperta from '../componente/CarteCoperta.jsx';

// Pagina unui autor: biografia si cartile lui din catalog (RF-03)
export default function DetaliiAutor() {
  const { id } = useParams();
  const [incarcat, setIncarcat] = useState({ id: null, autor: null, eroare: '' });

  useEffect(() => {
    api
      .autor(id)
      .then((autor) => setIncarcat({ id, autor, eroare: '' }))
      .catch((err) => setIncarcat({ id, autor: null, eroare: err.message }));
  }, [id]);

  // Datele altui autor (navigare intre pagini) nu se afiseaza cat timp se incarca cele noi
  const { autor, eroare } = incarcat.id === id ? incarcat : { autor: null, eroare: '' };

  if (eroare) return <div className="mesaj mesaj-eroare">{eroare}</div>;
  if (!autor) return <p className="secundar">Se încarcă…</p>;

  return (
    <>
      <p>
        <Link to="/autori">← Toți autorii</Link>
      </p>
      <h1>{autor.numeAutor}</h1>
      <p className="biografie">{autor.biografie || 'Biografia nu a fost adăugată încă.'}</p>

      <h2>Cărți în catalog</h2>
      {autor.carti.length === 0 ? (
        <p className="secundar">Nicio carte în catalog.</p>
      ) : (
        <div className="grila">
          {autor.carti.map((carte) => (
            // Cartile vin fara autor (e acelasi pentru toate); cardul il afiseaza, asa ca il adaugam
            <CarteCoperta key={carte.id} carte={{ ...carte, autor }} />
          ))}
        </div>
      )}
    </>
  );
}
