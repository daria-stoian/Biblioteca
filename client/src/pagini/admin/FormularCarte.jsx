import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router';
import { api } from '../../api.js';

const gol = {
  titlu: '',
  autorId: '',
  categorieId: '',
  anPublicare: '',
  numarPagini: '',
  isbn: '',
  descriere: '',
  imagineCoperta: '',
  status: 'Disponibil',
};

const MB = 1024 * 1024;
// Aceleasi limite ca pe server; verificate si aici, ca sa nu se trimita degeaba un fisier prea mare
const LIMITE = { coperta: 5 * MB, pdf: 50 * MB };

export default function FormularCarte() {
  const { id } = useParams();
  const esteEditare = Boolean(id);
  const navigheaza = useNavigate();
  const locatie = useLocation();

  const [date, setDate] = useState(gol);
  const [optiuni, setOptiuni] = useState(null); // { autori, categorii, coperti }
  // Eroarea poate veni si de la pagina anterioara (cartea noua salvata, dar fisierul neincarcat)
  const [eroare, setEroare] = useState(locatie.state?.eroare ?? '');
  const [seSalveaza, setSeSalveaza] = useState(false);
  const [fisiere, setFisiere] = useState({ coperta: null, pdf: null }); // alese, inca netrimise
  const [arePdf, setArePdf] = useState(false);

  // Previzualizarea imaginii alese, inainte de incarcare; adresa temporara se elibereaza la schimbare
  const copertaNoua = useMemo(
    () => (fisiere.coperta ? URL.createObjectURL(fisiere.coperta) : null),
    [fisiere.coperta],
  );
  useEffect(() => () => copertaNoua && URL.revokeObjectURL(copertaNoua), [copertaNoua]);

  // Listele pentru campurile de selectie si, la editare, datele cartii
  useEffect(() => {
    Promise.all([
      api.autori(),
      api.categorii(),
      api.admin.coperti(),
      esteEditare ? api.carte(id) : null,
    ])
      .then(([autori, categorii, coperti, carte]) => {
        setOptiuni({ autori, categorii, coperti });
        if (carte) {
          setDate({
            titlu: carte.titlu,
            autorId: carte.autor.id,
            categorieId: carte.categorie.id,
            anPublicare: carte.anPublicare,
            numarPagini: carte.numarPagini,
            isbn: carte.isbn ?? '',
            descriere: carte.descriere ?? '',
            imagineCoperta: carte.imagineCoperta ?? '',
            status: carte.status,
          });
          setArePdf(carte.arePdf);
        }
      })
      .catch((err) => setEroare(err.message));
  }, [id, esteEditare]);

  const schimba = (camp) => (e) => setDate({ ...date, [camp]: e.target.value });

  const alegeFisier = (tip) => (e) => {
    const fisier = e.target.files[0] ?? null;
    if (fisier && fisier.size > LIMITE[tip]) {
      setEroare(`Fișierul ales este prea mare (maximum ${LIMITE[tip] / MB} MB).`);
      e.target.value = '';
      return;
    }
    setEroare('');
    setFisiere((f) => ({ ...f, [tip]: fisier }));
  };

  async function stergePdful() {
    if (!window.confirm('Ștergi versiunea PDF a acestei cărți?')) return;
    try {
      await api.admin.stergePdf(id);
      setArePdf(false);
    } catch (err) {
      setEroare(err.message);
    }
  }

  function arataEroarea(text) {
    setEroare(text);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function salveaza(e) {
    e.preventDefault();
    setEroare('');
    setSeSalveaza(true);

    // 1. Datele cartii (validarea completa se face pe server)
    let salvata;
    try {
      salvata = esteEditare
        ? await api.admin.modificaCarte(id, date)
        : await api.admin.adaugaCarte(date);
    } catch (err) {
      arataEroarea(err.message);
      setSeSalveaza(false);
      return;
    }

    // 2. Fisierele, separat: au nevoie de id-ul cartii, care la o carte noua exista abia acum
    try {
      if (fisiere.coperta) await api.admin.incarcaCoperta(salvata.id, fisiere.coperta);
      if (fisiere.pdf) await api.admin.incarcaPdf(salvata.id, fisiere.pdf);
    } catch (err) {
      const text = `Cartea a fost salvată, dar fișierul nu a putut fi încărcat: ${err.message}`;
      setSeSalveaza(false);
      arataEroarea(text);
      // O carte noua exista deja: continuarea (alt fisier, Salveaza din nou) se face ca editare
      if (!esteEditare)
        navigheaza(`/admin/carti/${salvata.id}`, { replace: true, state: { eroare: text } });
      return;
    }

    navigheaza('/admin', {
      state: {
        mesaj: {
          tip: 'succes',
          text: `„${salvata.titlu}” a fost ${esteEditare ? 'modificată' : 'adăugată'}.`,
        },
      },
    });
  }

  if (!optiuni)
    return eroare ? (
      <div className="mesaj mesaj-eroare">{eroare}</div>
    ) : (
      <p className="secundar">Se încarcă…</p>
    );

  return (
    <form className="card formular-lat" onSubmit={salveaza}>
      <h2>{esteEditare ? 'Editează cartea' : 'Carte nouă'}</h2>
      {eroare && <div className="mesaj mesaj-eroare">{eroare}</div>}

      <div className="formular-coloane">
        <div>
          <label className="camp">
            Titlu *
            <input value={date.titlu} onChange={schimba('titlu')} required maxLength={200} />
          </label>
          <div className="rand-campuri">
            <label className="camp">
              Autor *
              <select value={date.autorId} onChange={schimba('autorId')} required>
                <option value="">Alege…</option>
                {optiuni.autori.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.numeAutor}
                  </option>
                ))}
              </select>
            </label>
            <label className="camp">
              Categorie *
              <select value={date.categorieId} onChange={schimba('categorieId')} required>
                <option value="">Alege…</option>
                {optiuni.categorii.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.numeCategorie}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="rand-campuri">
            <label className="camp">
              An publicare *
              <input
                type="number"
                value={date.anPublicare}
                onChange={schimba('anPublicare')}
                required
              />
            </label>
            <label className="camp">
              Număr pagini *
              <input
                type="number"
                min={1}
                value={date.numarPagini}
                onChange={schimba('numarPagini')}
                required
              />
            </label>
            <label className="camp">
              ISBN
              <input value={date.isbn} onChange={schimba('isbn')} maxLength={20} />
            </label>
          </div>
          <label className="camp">
            Descriere
            <textarea
              rows={4}
              value={date.descriere}
              onChange={schimba('descriere')}
              maxLength={2000}
            />
          </label>
          <div className="rand-campuri">
            <label className="camp">
              Copertă existentă
              <select
                value={date.imagineCoperta}
                onChange={schimba('imagineCoperta')}
                disabled={Boolean(fisiere.coperta)}
              >
                <option value="">Fără copertă</option>
                {optiuni.coperti.map((c) => (
                  <option key={c} value={c}>
                    {c.replace('/coperti/', '')}
                  </option>
                ))}
              </select>
            </label>
            <label className="camp">
              Status
              <select value={date.status} onChange={schimba('status')}>
                <option value="Disponibil">Disponibilă</option>
                <option value="Indisponibil">Indisponibilă</option>
              </select>
            </label>
          </div>
          <div className="rand-campuri">
            <label className="camp">
              sau încarcă o copertă nouă
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={alegeFisier('coperta')}
              />
              <span className="secundar mic">PNG, JPG sau WEBP, cel mult 5 MB</span>
            </label>
            <label className="camp">
              Versiunea PDF {arePdf && !fisiere.pdf && '(există deja)'}
              <input type="file" accept="application/pdf" onChange={alegeFisier('pdf')} />
              <span className="secundar mic">
                Cel mult 50 MB. Doar cititorii care au cartea împrumutată o pot citi.{' '}
                {arePdf && (
                  <button type="button" className="buton-link" onClick={stergePdful}>
                    Șterge PDF-ul existent
                  </button>
                )}
              </span>
            </label>
          </div>
        </div>

        <div className="previzualizare">
          {copertaNoua || date.imagineCoperta ? (
            <img
              className="coperta"
              src={copertaNoua || date.imagineCoperta}
              alt="Previzualizare copertă"
            />
          ) : (
            <div className="coperta" />
          )}
        </div>
      </div>

      <div className="actiuni-rand">
        <button className="buton" disabled={seSalveaza}>
          {seSalveaza ? 'Se salvează…' : 'Salvează'}
        </button>
        <Link to="/admin" className="buton buton-secundar">
          Renunță
        </Link>
      </div>
    </form>
  );
}
