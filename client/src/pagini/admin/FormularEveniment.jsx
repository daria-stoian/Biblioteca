import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { api } from '../../api.js';

const gol = { titluEveniment: '', descriere: '', dataOra: '', locatie: '', locuriDisponibile: '' };

// Campul datetime-local lucreaza cu ora locala, fara fus orar: "2027-02-18T18:00"
function pentruCamp(iso) {
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

// Adaugarea si modificarea unui eveniment (RF-22)
export default function FormularEveniment() {
  const { id } = useParams();
  const esteEditare = Boolean(id);
  const navigheaza = useNavigate();
  const [date, setDate] = useState(gol);
  const [rezervate, setRezervate] = useState(0);
  const [incarcat, setIncarcat] = useState(!esteEditare);
  const [eroare, setEroare] = useState('');
  const [seSalveaza, setSeSalveaza] = useState(false);

  useEffect(() => {
    if (!esteEditare) return;
    api
      .eveniment(id)
      .then((e) => {
        setDate({
          titluEveniment: e.titluEveniment,
          descriere: e.descriere ?? '',
          dataOra: pentruCamp(e.dataOra),
          locatie: e.locatie ?? '',
          locuriDisponibile: String(e.locuriDisponibile),
        });
        setRezervate(e.locuriRezervate);
        setIncarcat(true);
      })
      .catch((err) => setEroare(err.message));
  }, [id, esteEditare]);

  const schimba = (camp) => (e) => setDate({ ...date, [camp]: e.target.value });

  async function salveaza(e) {
    e.preventDefault();
    setEroare('');
    setSeSalveaza(true);
    // Serverul primeste data cu fusul orar inclus (ISO), ca ora sa nu se schimbe pe drum
    const corp = { ...date, dataOra: date.dataOra ? new Date(date.dataOra).toISOString() : '' };
    try {
      const salvat = esteEditare
        ? await api.admin.modificaEveniment(id, corp)
        : await api.admin.adaugaEveniment(corp);
      navigheaza('/admin/evenimente', {
        state: {
          mesaj: {
            tip: 'succes',
            text: `„${salvat.titluEveniment}” a fost ${esteEditare ? 'modificat' : 'adăugat'}.`,
          },
        },
      });
    } catch (err) {
      setEroare(err.message);
      setSeSalveaza(false);
    }
  }

  if (!incarcat)
    return eroare ? (
      <div className="mesaj mesaj-eroare">{eroare}</div>
    ) : (
      <p className="secundar">Se încarcă…</p>
    );

  return (
    <form className="card formular-lat" onSubmit={salveaza}>
      <h2>{esteEditare ? 'Editează evenimentul' : 'Eveniment nou'}</h2>
      {eroare && <div className="mesaj mesaj-eroare">{eroare}</div>}

      <label className="camp">
        Titlu *
        <input
          value={date.titluEveniment}
          onChange={schimba('titluEveniment')}
          required
          maxLength={200}
        />
      </label>
      <div className="rand-campuri">
        <label className="camp">
          Data și ora *
          <input
            type="datetime-local"
            value={date.dataOra}
            onChange={schimba('dataOra')}
            required
          />
        </label>
        <label className="camp">
          Locație
          <input
            value={date.locatie}
            onChange={schimba('locatie')}
            maxLength={200}
            placeholder="Sala de lectură"
          />
        </label>
        <label className="camp">
          Număr de locuri *
          <input
            type="number"
            min={Math.max(1, rezervate)}
            value={date.locuriDisponibile}
            onChange={schimba('locuriDisponibile')}
            required
          />
          {rezervate > 0 && <span className="secundar mic">Rezervate deja: {rezervate}</span>}
        </label>
      </div>
      <label className="camp">
        Descriere
        <textarea
          value={date.descriere}
          onChange={schimba('descriere')}
          rows={4}
          maxLength={2000}
        />
      </label>

      <div className="actiuni-rand">
        <Link to="/admin/evenimente" className="buton buton-secundar">
          Renunță
        </Link>
        <button className="buton" disabled={seSalveaza}>
          {seSalveaza ? 'Se salvează…' : 'Salvează'}
        </button>
      </div>
    </form>
  );
}
