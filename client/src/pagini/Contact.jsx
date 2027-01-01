import { useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../auth/useAuth.js';

const MAX_MESAJ = 2000;

// Formularul de contact (RF-05): il poate folosi oricine, si fara cont
export default function Contact() {
  const { utilizator } = useAuth();
  // null = camp neatins. Pentru un utilizator autentificat, numele si emailul vin din cont
  // (si dupa un refresh, cand utilizatorul se incarca abia dupa prima afisare a paginii)
  const [date, setDate] = useState({ numeExpeditor: null, emailExpeditor: null, mesaj: '' });
  const nume = date.numeExpeditor ?? utilizator?.numeComplet ?? '';
  const email = date.emailExpeditor ?? utilizator?.email ?? '';
  const [mesaj, setMesaj] = useState(null);
  const [seTrimite, setSeTrimite] = useState(false);

  const schimba = (camp) => (e) => setDate({ ...date, [camp]: e.target.value });

  async function trimite(e) {
    e.preventDefault();
    setSeTrimite(true);
    setMesaj(null);
    try {
      const raspuns = await api.trimiteMesaj({
        numeExpeditor: nume,
        emailExpeditor: email,
        mesaj: date.mesaj,
      });
      setMesaj({ tip: 'succes', text: raspuns.mesaj });
      setDate({ ...date, mesaj: '' });
    } catch (err) {
      setMesaj({ tip: 'eroare', text: err.message });
    } finally {
      setSeTrimite(false);
    }
  }

  return (
    <form className="card formular-lat formular-contact" onSubmit={trimite}>
      <h1>Contact</h1>
      <p className="secundar">
        Ai o întrebare despre o carte, un împrumut sau un eveniment? Scrie-ne și îți răspundem pe
        email.
      </p>
      {mesaj && <div className={`mesaj mesaj-${mesaj.tip}`}>{mesaj.text}</div>}

      <div className="rand-campuri">
        <label className="camp">
          Nume
          <input value={nume} onChange={schimba('numeExpeditor')} required maxLength={100} />
        </label>
        <label className="camp">
          Email
          <input
            type="email"
            value={email}
            onChange={schimba('emailExpeditor')}
            required
            maxLength={150}
          />
        </label>
      </div>
      <label className="camp">
        Mesaj
        <textarea
          value={date.mesaj}
          onChange={schimba('mesaj')}
          required
          maxLength={MAX_MESAJ}
          rows={6}
        />
        <span className="secundar mic">
          {date.mesaj.length} / {MAX_MESAJ} caractere
        </span>
      </label>
      <button className="buton" disabled={seTrimite}>
        {seTrimite ? 'Se trimite…' : 'Trimite mesajul'}
      </button>
    </form>
  );
}
