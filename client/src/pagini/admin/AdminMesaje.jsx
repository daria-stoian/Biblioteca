import { useCallback, useEffect, useState } from 'react';
import { api } from '../../api.js';
import { formatDataOra, textStatus } from '../../format.js';

// Mesajele primite prin formularul de contact (RF-23)
export default function AdminMesaje() {
  const [status, setStatus] = useState('toate');
  const [rezultat, setRezultat] = useState(null); // { mesaje, necitite }
  const [mesaj, setMesaj] = useState(null);

  const incarca = useCallback(() => {
    api.admin
      .mesaje(status)
      .then(setRezultat)
      .catch((err) => setMesaj({ tip: 'eroare', text: err.message }));
  }, [status]);

  useEffect(incarca, [incarca]);

  async function schimbaStatus(m, nou) {
    try {
      await api.admin.statusMesaj(m.id, nou);
      incarca();
    } catch (err) {
      setMesaj({ tip: 'eroare', text: err.message });
    }
  }

  // Raspunsul se scrie in programul de email; mesajul e marcat apoi ca avand raspuns
  function raspunde(m) {
    const subiect = encodeURIComponent('Re: mesajul tău către BiblioWeb');
    const corp = encodeURIComponent(`\n\n---\n${m.numeExpeditor} a scris:\n${m.mesaj}`);
    window.location.href = `mailto:${m.emailExpeditor}?subject=${subiect}&body=${corp}`;
    schimbaStatus(m, 'Raspuns_Trimis');
  }

  async function sterge(m) {
    if (!window.confirm(`Ștergi mesajul de la ${m.numeExpeditor}?`)) return;
    try {
      await api.admin.stergeMesaj(m.id);
      setMesaj({ tip: 'succes', text: 'Mesajul a fost șters.' });
      incarca();
    } catch (err) {
      setMesaj({ tip: 'eroare', text: err.message });
    }
  }

  return (
    <>
      <div className="bara-actiuni">
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status">
          <option value="toate">Toate mesajele</option>
          <option value="Necitit">Necitite</option>
          <option value="Citit">Citite</option>
          <option value="Raspuns_Trimis">Cu răspuns trimis</option>
        </select>
        {rezultat && <span className="secundar">Necitite: {rezultat.necitite}</span>}
      </div>

      {mesaj && <div className={`mesaj mesaj-${mesaj.tip}`}>{mesaj.text}</div>}
      {!rezultat && <p className="secundar">Se încarcă…</p>}
      {rezultat?.mesaje.length === 0 && <p className="secundar">Niciun mesaj.</p>}

      <div className="lista-mesaje">
        {rezultat?.mesaje.map((m) => (
          <article
            key={m.id}
            className={`card mesaj-contact ${m.status === 'Necitit' ? 'necitit' : ''}`}
          >
            <div className="mesaj-contact-antet">
              <strong>{m.numeExpeditor}</strong>
              <a href={`mailto:${m.emailExpeditor}`}>{m.emailExpeditor}</a>
              {m.utilizator && (
                <span className="secundar mic">(cont: {m.utilizator.numeComplet})</span>
              )}
              <span className="secundar mic">{formatDataOra(m.dataTrimitere)}</span>
              <span className={`eticheta eticheta-${m.status}`}>{textStatus[m.status]}</span>
            </div>
            <p className="mesaj-contact-text">{m.mesaj}</p>
            <div className="actiuni-rand">
              {m.status === 'Necitit' ? (
                <button
                  className="buton buton-secundar buton-mic"
                  onClick={() => schimbaStatus(m, 'Citit')}
                >
                  Marchează ca citit
                </button>
              ) : (
                <button
                  className="buton buton-secundar buton-mic"
                  onClick={() => schimbaStatus(m, 'Necitit')}
                >
                  Marchează ca necitit
                </button>
              )}
              <button className="buton buton-mic" onClick={() => raspunde(m)}>
                Răspunde prin email
              </button>
              <button className="buton buton-pericol buton-mic" onClick={() => sterge(m)}>
                Șterge
              </button>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
