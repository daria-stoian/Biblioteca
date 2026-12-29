// Poza de profil sau, daca lipseste, initialele numelui
export default function Avatar({ utilizator, marime = 32 }) {
  const initiale = utilizator.numeComplet
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((cuvant) => cuvant[0].toUpperCase())
    .join('');
  const stil = { width: marime, height: marime, fontSize: marime * 0.4 };

  return utilizator.pozaProfil ? (
    <img className="avatar" src={utilizator.pozaProfil} alt="" style={stil} />
  ) : (
    <span className="avatar avatar-initiale" style={stil} aria-hidden="true">
      {initiale}
    </span>
  );
}
