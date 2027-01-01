import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { api } from '../../api.js';
import { formatDataOra } from '../../format.js';

// Administrarea evenimentelor (RF-22)
export default function AdminEvenimente() {
  const locatie = useLocation();
  const [perioada, setPerioada] = useState('viitoare');
  const [evenimente, setEvenimente] = useState(null);
  const [mesaj, setMesaj] = useState(locatie.state?.mesaj ?? null);

  const incarca = useCallback(() => {
    api
      .evenimente(perioada)
      .then(setEvenimente)
      .catch((err) => setMesaj({ tip: 'eroare', text: err.message }));
  }, [perioada]);

  useEffect(incarca, [incarca]);

  async function sterge(e) {
    if (!window.confirm(`Ștergi evenimentul „${e.titluEveniment}”?`)) return;
    try {
      await api.admin.stergeEveniment(e.id);
      setMesaj({ tip: 'succes', text: `„${e.titluEveniment}” a fost șters.` });
      incarca();
    } catch (err) {
      // De exemplu: eveniment viitor cu rezervari active (409)
      setMesaj({ tip: 'eroare', text: err.message });
    }
  }

  return (
    <>
      <div className="bara-actiuni">
        <select
          value={perioada}
          onChange={(e) => setPerioada(e.target.value)}
          aria-label="Perioada"
        >
          <option value="viitoare">Evenimente viitoare</option>
          <option value="trecute">Evenimente trecute</option>
        </select>
        <Link to="/admin/evenimente/nou" className="buton">
          + Adaugă eveniment
        </Link>
      </div>

      {mesaj && <div className={`mesaj mesaj-${mesaj.tip}`}>{mesaj.text}</div>}
      {!evenimente && <p className="secundar">Se încarcă…</p>}

      {evenimente && (
        <table className="tabel">
          <thead>
            <tr>
              <th>Eveniment</th>
              <th>Data și ora</th>
              <th>Locație</th>
              <th>Rezervări</th>
              <th aria-label="Acțiuni" />
            </tr>
          </thead>
          <tbody>
            {evenimente.map((e) => (
              <tr key={e.id}>
                <td>{e.titluEveniment}</td>
                <td>{formatDataOra(e.dataOra)}</td>
                <td>{e.locatie ?? '–'}</td>
                <td>
                  {e.locuriRezervate} / {e.locuriDisponibile}
                </td>
                <td>
                  <div className="actiuni-rand">
                    <Link
                      to={`/admin/evenimente/${e.id}`}
                      className="buton buton-secundar buton-mic"
                    >
                      Editează
                    </Link>
                    <button className="buton buton-pericol buton-mic" onClick={() => sterge(e)}>
                      Șterge
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {evenimente?.length === 0 && <p className="secundar">Niciun eveniment.</p>}
    </>
  );
}
