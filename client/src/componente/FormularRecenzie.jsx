import { useState } from 'react';
import { api } from '../api.js';

// Formularul pentru o recenzie noua (RF-15): nota cu stele si un comentariu optional
export default function FormularRecenzie({ carteId, laPublicare }) {
  const [nota, setNota] = useState(0);
  const [comentariu, setComentariu] = useState('');
  const [eroare, setEroare] = useState('');
  const [seTrimite, setSeTrimite] = useState(false);

  async function publica(e) {
    e.preventDefault();
    if (nota === 0) {
      setEroare('Alege o notă de la 1 la 5.');
      return;
    }
    setSeTrimite(true);
    setEroare('');
    try {
      await api.adaugaRecenzie({ carteId, nota, comentariu });
      laPublicare();
    } catch (err) {
      // Regulile (o recenzie pe carte, doar dupa imprumut) sunt verificate pe server
      setEroare(err.message);
      setSeTrimite(false);
    }
  }

  return (
    <form className="formular-recenzie" onSubmit={publica}>
      <div className="alege-nota" role="radiogroup" aria-label="Nota">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            type="button"
            key={n}
            role="radio"
            aria-checked={nota === n}
            aria-label={`${n} din 5`}
            className={n <= nota ? 'stea plina' : 'stea'}
            onClick={() => {
              setNota(n);
              setEroare('');
            }}
          >
            ★
          </button>
        ))}
        <span className="secundar mic">{nota ? `${nota} din 5` : 'Alege nota'}</span>
      </div>
      <textarea
        value={comentariu}
        onChange={(e) => setComentariu(e.target.value)}
        maxLength={2000}
        rows={3}
        placeholder="Ce ți-a plăcut sau nu la această carte? (opțional)"
      />
      {eroare && <div className="mesaj mesaj-eroare">{eroare}</div>}
      <button className="buton" disabled={seTrimite}>
        {seTrimite ? 'Se publică…' : 'Publică recenzia'}
      </button>
    </form>
  );
}
