import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { api } from '../api.js';
import { useAuth } from '../auth/useAuth.js';
import Coperta from '../componente/Coperta.jsx';
import ButonPdf from '../componente/ButonPdf.jsx';
import FormularRecenzie from '../componente/FormularRecenzie.jsx';
import { formatData, textStatus } from '../format.js';

const stele = (nota) => '★'.repeat(nota) + '☆'.repeat(5 - nota);

export default function DetaliiCarte() {
  const { id } = useParams();
  const { utilizator } = useAuth();
  const [incarcat, setIncarcat] = useState({ id: null, carte: null, eroare: '' });
  const [mesaj, setMesaj] = useState(null);
  const [seTrimite, setSeTrimite] = useState(false);
  const [versiune, setVersiune] = useState(0); // crește după o recenzie adăugată sau ștearsă => reîncărcare
  const [imprumutate, setImprumutate] = useState(null); // id-urile cărților împrumutate vreodată
  const [inLista, setInLista] = useState(null); // cartea e în lista de dorințe? (null = încă nu se știe)

  useEffect(() => {
    api
      .carte(id)
      .then((carte) => setIncarcat({ id, carte, eroare: '' }))
      .catch((err) => setIncarcat({ id, carte: null, eroare: err.message }));
  }, [id, versiune]);

  // Recenzia se poate scrie doar pentru o carte împrumutată cel puțin o dată (verificat și pe server)
  useEffect(() => {
    if (!utilizator) return;
    api
      .imprumuturileMele()
      .then((lista) => setImprumutate(new Set(lista.map((i) => i.carte.id))))
      .catch(() => setImprumutate(new Set()));
  }, [utilizator]);

  useEffect(() => {
    if (!utilizator) return;
    api
      .listaDorinte()
      .then((lista) => setInLista(lista.some((element) => element.carte.id === Number(id))))
      .catch(() => setInLista(null));
  }, [utilizator, id]);

  async function schimbaLista() {
    try {
      if (inLista) await api.eliminaDinLista(carte.id);
      else await api.adaugaInLista(carte.id);
      setInLista(!inLista);
    } catch (err) {
      setMesaj({ tip: 'eroare', text: err.message });
    }
  }

  const esteCurent = incarcat.id === id;
  const carte = esteCurent ? incarcat.carte : null;
  const eroare = esteCurent ? incarcat.eroare : '';

  async function imprumutaCartea() {
    setSeTrimite(true);
    setMesaj(null);
    try {
      const imprumut = await api.imprumuta(carte.id);
      setMesaj({
        tip: 'succes',
        text: `Carte împrumutată! Termen de returnare: ${formatData(imprumut.dataScadenta)}.`,
      });
      setImprumutate((ids) => new Set(ids).add(carte.id));
    } catch (err) {
      // Regulile sunt verificate pe server
      setMesaj({ tip: 'eroare', text: err.message });
    } finally {
      setSeTrimite(false);
    }
  }

  async function stergeRecenzia(recenzie) {
    if (!window.confirm('Ștergi această recenzie?')) return;
    try {
      await api.stergeRecenzie(recenzie.id);
      setVersiune((v) => v + 1);
    } catch (err) {
      setMesaj({ tip: 'eroare', text: err.message });
    }
  }

  if (eroare) return <div className="mesaj mesaj-eroare">{eroare}</div>;
  if (!carte) return <p className="secundar">Se încarcă…</p>;

  const areRecenzie = carte.recenzii.some((r) => r.utilizator.id === utilizator?.id);
  const poateSterge = (r) =>
    r.utilizator.id === utilizator?.id || utilizator?.rol === 'Administrator';

  return (
    <>
      <p>
        <Link to="/">← Înapoi la catalog</Link>
      </p>

      <div className="detalii">
        <Coperta src={carte.imagineCoperta} titlu={carte.titlu} />

        <div>
          <h1>{carte.titlu}</h1>
          <p className="secundar">
            <Link to={`/autori/${carte.autor.id}`}>{carte.autor.numeAutor}</Link>
          </p>
          <span className={`eticheta eticheta-${carte.status}`}>{textStatus[carte.status]}</span>
          {utilizator?.rol === 'Administrator' && (
            <Link
              to={`/admin/carti/${carte.id}`}
              className="buton buton-secundar buton-mic"
              style={{ marginLeft: '0.75rem' }}
            >
              Editează
            </Link>
          )}

          <dl className="date-carte">
            <dt>Categorie</dt>
            <dd>{carte.categorie.numeCategorie}</dd>
            <dt>An publicare</dt>
            <dd>{carte.anPublicare}</dd>
            <dt>Pagini</dt>
            <dd>{carte.numarPagini}</dd>
            <dt>Format</dt>
            <dd>{carte.arePdf ? 'tipărit și PDF' : 'tipărit'}</dd>
            {carte.isbn && (
              <>
                <dt>ISBN</dt>
                <dd>{carte.isbn}</dd>
              </>
            )}
            <dt>Recenzii</dt>
            <dd>
              {carte.numarRecenzii === 0
                ? 'încă nu există'
                : `${carte.notaMedie} / 5 (${carte.numarRecenzii})`}
            </dd>
          </dl>

          {carte.descriere && <p>{carte.descriere}</p>}

          {mesaj && (
            <div className={`mesaj mesaj-${mesaj.tip}`}>
              {mesaj.text}{' '}
              {mesaj.tip === 'succes' && <Link to="/imprumuturi">Vezi împrumuturile tale</Link>}
            </div>
          )}

          {utilizator ? (
            <div className="butoane-carte">
              <button
                className="buton"
                onClick={imprumutaCartea}
                disabled={!carte.disponibila || seTrimite}
              >
                {seTrimite ? 'Se împrumută…' : 'Împrumută pentru 14 zile'}
              </button>
              {inLista !== null && (
                <button type="button" className="buton buton-secundar" onClick={schimbaLista}>
                  {inLista ? '♥ Scoate din lista de dorințe' : '♡ Adaugă în lista de dorințe'}
                </button>
              )}
              {carte.arePdf && (
                <ButonPdf
                  carteId={carte.id}
                  laEroare={(text) => setMesaj({ tip: 'eroare', text })}
                />
              )}
            </div>
          ) : (
            <p>
              <Link to="/login" state={{ dinPagina: `/carti/${carte.id}` }}>
                Autentifică-te
              </Link>{' '}
              pentru a împrumuta această carte.
            </p>
          )}
        </div>
      </div>

      <section className="card" style={{ marginTop: '2rem' }}>
        <h2>Recenzii</h2>

        {utilizator &&
          !areRecenzie &&
          imprumutate &&
          (imprumutate.has(carte.id) ? (
            <FormularRecenzie carteId={carte.id} laPublicare={() => setVersiune((v) => v + 1)} />
          ) : (
            <p className="secundar">Poți scrie o recenzie după ce împrumuți această carte.</p>
          ))}

        {carte.recenzii.length === 0 && <p className="secundar">Nicio recenzie încă.</p>}
        {carte.recenzii.map((r) => (
          <div className="recenzie" key={r.id}>
            <div className="recenzie-antet">
              <span className="stele" aria-label={`${r.nota} din 5`}>
                {stele(r.nota)}
              </span>
              <strong>{r.utilizator.numeComplet}</strong>
              <span className="secundar">· {formatData(r.dataPostare)}</span>
              {poateSterge(r) && (
                <button type="button" className="buton-link" onClick={() => stergeRecenzia(r)}>
                  Șterge
                </button>
              )}
            </div>
            {r.comentariu && <p>{r.comentariu}</p>}
          </div>
        ))}
      </section>
    </>
  );
}
