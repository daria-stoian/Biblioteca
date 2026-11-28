import { useState } from 'react';
import { api } from '../api.js';

// Deschide PDF-ul unei carti intr-un tab nou (RF-13). Dreptul de citire il verifica serverul.
export default function ButonPdf({ carteId, laEroare, className = 'buton buton-secundar' }) {
  const [seDeschide, setSeDeschide] = useState(false);

  async function deschide() {
    // Tab-ul se deschide imediat, la click: deschis dupa await, browserul l-ar bloca drept pop-up
    const tab = window.open('', '_blank');
    setSeDeschide(true);
    try {
      const pdf = await api.pdf(carteId);
      const adresa = URL.createObjectURL(pdf);
      if (tab) tab.location.href = adresa;
      else window.location.href = adresa;
      setTimeout(() => URL.revokeObjectURL(adresa), 60_000); // elibereaza memoria dupa un minut
    } catch (err) {
      tab?.close();
      laEroare(err.message);
    } finally {
      setSeDeschide(false);
    }
  }

  return (
    <button type="button" className={className} onClick={deschide} disabled={seDeschide}>
      {seDeschide ? 'Se deschide…' : 'Citește PDF'}
    </button>
  );
}
