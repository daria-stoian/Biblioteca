import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { api } from '../api.js';
import { useAuth } from '../auth/useAuth.js';
import { formatDataOra, textStatus } from '../format.js';

// Evenimentele bibliotecii (RF-04), rezervarea unui loc (RF-16) si rezervarile proprii (RF-17)
export default function Evenimente() {
  const { utilizator } = useAuth();
  const [perioada, setPerioada] = useState('viitoare');
  const [evenimente, setEvenimente] = useState(null);
  const [rezervari, setRezervari] = useState([]);
  const [mesaj, setMesaj] = useState(null);
  const [versiune, setVersiune] = useState(0); // creste dupa o rezervare sau o anulare => reincarcare
  const [seTrimite, setSeTrimite] = useState(null); // id-ul evenimentului sau al rezervarii in lucru

  useEffect(() => {
    api
      .evenimente(perioada)
      .then(setEvenimente)
      .catch((err) => setMesaj({ tip: 'eroare', text: err.message }));
  }, [perioada, versiune]);

  useEffect(() => {
    if (!utilizator) return;
    api
      .rezervarileMele()
      .then(setRezervari)
      .catch(() => setRezervari([]));
  }, [utilizator, versiune]);

  const rezervareActiva = (eveniment) =>
    rezervari.find((r) => r.evenimentId === eveniment.id && r.status === 'Activa');

  async function rezerva(eveniment) {
    setSeTrimite(eveniment.id);
    try {
      await api.rezerva(eveniment.id);
      setMesaj({
        tip: 'succes',
        text: `Loc rezervat la „${eveniment.titluEveniment}”. Te așteptăm pe ${formatDataOra(eveniment.dataOra)}.`,
      });
      setVersiune((v) => v + 1);
    } catch (err) {
      setMesaj({ tip: 'eroare', text: err.message });
    } finally {
      setSeTrimite(null);
    }
  }

  async function anuleaza(rezervare) {
    if (!window.confirm(`Anulezi rezervarea la „${rezervare.eveniment.titluEveniment}”?`)) return;
    setSeTrimite(`r${rezervare.id}`);
    try {
      await api.anuleazaRezervare(rezervare.id);
      setMesaj({ tip: 'succes', text: 'Rezervarea a fost anulată.' });
      setVersiune((v) => v + 1);
    } catch (err) {
      setMesaj({ tip: 'eroare', text: err.message });
    } finally {
      setSeTrimite(null);
    }
  }

  return (
    <>
      <h1>Evenimente</h1>
      {mesaj && <div className={`mesaj mesaj-${mesaj.tip}`}>{mesaj.text}</div>}

      {utilizator && rezervari.length > 0 && (
        <section className="card rezervarile-mele">
          <h2>Rezervările mele</h2>
          <table className="tabel">
            <tbody>
              {rezervari.map((r) => (
                <tr key={r.id}>
                  <td>{r.eveniment.titluEveniment}</td>
                  <td>{formatDataOra(r.eveniment.dataOra)}</td>
                  <td>
                    <span className={`eticheta eticheta-${r.status}`}>{textStatus[r.status]}</span>
                  </td>
                  <td>
                    {r.status === 'Activa' && (
                      <button
                        className="buton buton-secundar buton-mic"
                        onClick={() => anuleaza(r)}
                        disabled={seTrimite === `r${r.id}`}
                      >
                        Anulează
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      <div className="file">
        <button
          type="button"
          className={perioada === 'viitoare' ? 'active' : ''}
          onClick={() => setPerioada('viitoare')}
        >
          Evenimente viitoare
        </button>
        <button
          type="button"
          className={perioada === 'trecute' ? 'active' : ''}
          onClick={() => setPerioada('trecute')}
        >
          Evenimente trecute
        </button>
      </div>

      {!evenimente && !mesaj && <p className="secundar">Se încarcă…</p>}
      {evenimente?.length === 0 && (
        <p className="secundar">
          {perioada === 'viitoare'
            ? 'Niciun eveniment programat deocamdată.'
            : 'Niciun eveniment trecut.'}
        </p>
      )}

      <div className="lista-evenimente">
        {evenimente?.map((e) => {
          const data = new Date(e.dataOra);
          const rezervare = rezervareActiva(e);
          return (
            <article className="eveniment" key={e.id}>
              <div className="eveniment-data" aria-hidden="true">
                <span className="zi">{data.getDate()}</span>
                <span className="luna">{data.toLocaleDateString('ro-RO', { month: 'short' })}</span>
              </div>
              <div className="eveniment-info">
                <h3>{e.titluEveniment}</h3>
                <p className="secundar">
                  {formatDataOra(e.dataOra)}
                  {e.locatie && ` · ${e.locatie}`}
                </p>
                {e.descriere && <p>{e.descriere}</p>}
              </div>
              {perioada === 'viitoare' && (
                <div className="eveniment-locuri">
                  <span className="secundar">
                    Locuri libere: {e.locuriLibere} din {e.locuriDisponibile}
                  </span>
                  {!utilizator ? (
                    <Link to="/login" state={{ dinPagina: '/evenimente' }}>
                      Autentifică-te pentru a rezerva
                    </Link>
                  ) : rezervare ? (
                    <span className="eticheta eticheta-Activa">Ai un loc rezervat</span>
                  ) : e.locuriLibere === 0 ? (
                    <span className="eticheta eticheta-Indisponibil">Complet</span>
                  ) : (
                    <button
                      className="buton buton-mic"
                      onClick={() => rezerva(e)}
                      disabled={seTrimite === e.id}
                    >
                      {seTrimite === e.id ? 'Se rezervă…' : 'Rezervă un loc'}
                    </button>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </>
  );
}
