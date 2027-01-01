import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../auth/useAuth.js';
import { formatData } from '../format.js';
import Avatar from '../componente/Avatar.jsx';

const MB = 1024 * 1024;
const golParola = { parolaCurenta: '', parolaNoua: '', confirmare: '' };

// Profilul utilizatorului (RF-08): datele contului, poza de profil si schimbarea parolei
export default function Profil() {
  const { actualizeazaUtilizator } = useAuth();
  const [profil, setProfil] = useState(null);
  const [date, setDate] = useState({ numeComplet: '', telefon: '', adresa: '' });
  const [parole, setParole] = useState(golParola);
  const [mesajDate, setMesajDate] = useState(null); // { tip, text }
  const [mesajParola, setMesajParola] = useState(null);
  const [seSalveaza, setSeSalveaza] = useState(false);

  useEffect(() => {
    api
      .profil()
      .then((p) => {
        setProfil(p);
        setDate({ numeComplet: p.numeComplet, telefon: p.telefon ?? '', adresa: p.adresa ?? '' });
      })
      .catch((err) => setMesajDate({ tip: 'eroare', text: err.message }));
  }, []);

  // Profilul nou ajunge si in pagina, si in antet
  function aplica(p) {
    setProfil(p);
    actualizeazaUtilizator({
      numeComplet: p.numeComplet,
      pozaProfil: p.pozaProfil,
      telefon: p.telefon,
      adresa: p.adresa,
    });
  }

  const schimba = (camp) => (e) => setDate({ ...date, [camp]: e.target.value });
  const schimbaParolaCamp = (camp) => (e) => setParole({ ...parole, [camp]: e.target.value });

  async function salveazaDatele(e) {
    e.preventDefault();
    setSeSalveaza(true);
    setMesajDate(null);
    try {
      aplica(await api.modificaProfil(date));
      setMesajDate({ tip: 'succes', text: 'Datele au fost salvate.' });
    } catch (err) {
      setMesajDate({ tip: 'eroare', text: err.message });
    } finally {
      setSeSalveaza(false);
    }
  }

  async function alegePoza(e) {
    const fisier = e.target.files[0];
    e.target.value = ''; // aceeasi imagine poate fi aleasa din nou
    if (!fisier) return;
    if (fisier.size > 5 * MB) {
      setMesajDate({ tip: 'eroare', text: 'Poza poate avea cel mult 5 MB.' });
      return;
    }
    try {
      aplica(await api.incarcaPoza(fisier));
      setMesajDate({ tip: 'succes', text: 'Poza a fost schimbată.' });
    } catch (err) {
      setMesajDate({ tip: 'eroare', text: err.message });
    }
  }

  async function stergePoza() {
    try {
      aplica(await api.stergePoza());
      setMesajDate(null);
    } catch (err) {
      setMesajDate({ tip: 'eroare', text: err.message });
    }
  }

  async function salveazaParola(e) {
    e.preventDefault();
    if (parole.parolaNoua !== parole.confirmare) {
      setMesajParola({ tip: 'eroare', text: 'Parola nouă și confirmarea nu coincid.' });
      return;
    }
    try {
      await api.schimbaParola({
        parolaCurenta: parole.parolaCurenta,
        parolaNoua: parole.parolaNoua,
      });
      setParole(golParola);
      setMesajParola({ tip: 'succes', text: 'Parola a fost schimbată.' });
    } catch (err) {
      setMesajParola({ tip: 'eroare', text: err.message });
    }
  }

  if (!profil) {
    return mesajDate ? (
      <div className="mesaj mesaj-eroare">{mesajDate.text}</div>
    ) : (
      <p className="secundar">Se încarcă…</p>
    );
  }

  return (
    <div className="pagina-profil">
      <h1>Profilul meu</h1>

      <form className="card" onSubmit={salveazaDatele}>
        <h2>Datele contului</h2>
        {mesajDate && <div className={`mesaj mesaj-${mesajDate.tip}`}>{mesajDate.text}</div>}

        <div className="profil-poza">
          <Avatar utilizator={profil} marime={88} />
          <div>
            <label className="buton buton-secundar buton-mic">
              {profil.pozaProfil ? 'Schimbă poza' : 'Adaugă o poză'}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={alegePoza}
                hidden
              />
            </label>{' '}
            {profil.pozaProfil && (
              <button type="button" className="buton-link" onClick={stergePoza}>
                Șterge poza
              </button>
            )}
            <p className="secundar mic">PNG, JPG sau WEBP, cel mult 5 MB</p>
          </div>
        </div>

        <label className="camp">
          Nume complet
          <input
            value={date.numeComplet}
            onChange={schimba('numeComplet')}
            required
            maxLength={150}
          />
        </label>
        <label className="camp">
          Email
          <input value={profil.email} disabled />
          <span className="secundar mic">Emailul identifică contul și nu se poate schimba.</span>
        </label>
        <div className="rand-campuri">
          <label className="camp">
            Telefon
            <input
              type="tel"
              value={date.telefon}
              onChange={schimba('telefon')}
              maxLength={20}
              placeholder="0722 123 456"
            />
          </label>
          <label className="camp">
            Adresă
            <input value={date.adresa} onChange={schimba('adresa')} maxLength={250} />
          </label>
        </div>
        <p className="secundar mic">
          Cont {profil.rol === 'Administrator' ? 'de administrator' : 'de cititor'}, creat pe{' '}
          {formatData(profil.dataCreare)}
        </p>
        <button className="buton" disabled={seSalveaza}>
          {seSalveaza ? 'Se salvează…' : 'Salvează'}
        </button>
      </form>

      <form className="card" onSubmit={salveazaParola}>
        <h2>Schimbă parola</h2>
        {mesajParola && <div className={`mesaj mesaj-${mesajParola.tip}`}>{mesajParola.text}</div>}
        <label className="camp">
          Parola curentă
          <input
            type="password"
            value={parole.parolaCurenta}
            onChange={schimbaParolaCamp('parolaCurenta')}
            required
            autoComplete="current-password"
          />
        </label>
        <div className="rand-campuri">
          <label className="camp">
            Parola nouă
            <input
              type="password"
              value={parole.parolaNoua}
              onChange={schimbaParolaCamp('parolaNoua')}
              required
              minLength={6}
              autoComplete="new-password"
              placeholder="minim 6 caractere"
            />
          </label>
          <label className="camp">
            Confirmă parola nouă
            <input
              type="password"
              value={parole.confirmare}
              onChange={schimbaParolaCamp('confirmare')}
              required
              minLength={6}
              autoComplete="new-password"
            />
          </label>
        </div>
        <button className="buton">Schimbă parola</button>
      </form>
    </div>
  );
}
