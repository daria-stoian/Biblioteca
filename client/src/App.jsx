import { Link, Route, Routes } from 'react-router';
import Antet from './componente/Antet.jsx';
import RutaProtejata from './auth/RutaProtejata.jsx';
import Start from './pagini/Start.jsx';
import Catalog from './pagini/Catalog.jsx';
import Autori from './pagini/Autori.jsx';
import DetaliiAutor from './pagini/DetaliiAutor.jsx';
import DetaliiCarte from './pagini/DetaliiCarte.jsx';
import Login from './pagini/Login.jsx';
import Inregistrare from './pagini/Inregistrare.jsx';
import ImprumuturileMele from './pagini/ImprumuturileMele.jsx';
import ListaDorinte from './pagini/ListaDorinte.jsx';
import PaginaInexistenta from './pagini/PaginaInexistenta.jsx';
import AdminLayout from './pagini/admin/AdminLayout.jsx';
import AdminCarti from './pagini/admin/AdminCarti.jsx';
import FormularCarte from './pagini/admin/FormularCarte.jsx';
import AdminAutori from './pagini/admin/AdminAutori.jsx';
import AdminCategorii from './pagini/admin/AdminCategorii.jsx';
import AdminImprumuturi from './pagini/admin/AdminImprumuturi.jsx';
import AdminEvenimente from './pagini/admin/AdminEvenimente.jsx';
import FormularEveniment from './pagini/admin/FormularEveniment.jsx';
import Evenimente from './pagini/Evenimente.jsx';
import Profil from './pagini/Profil.jsx';
import Contact from './pagini/Contact.jsx';
import AdminMesaje from './pagini/admin/AdminMesaje.jsx';

export default function App() {
  return (
    <>
      <Antet />
      <main className="continut">
        <Routes>
          <Route path="/" element={<Start />} />
          <Route path="/catalog" element={<Catalog />} />
          <Route path="/autori" element={<Autori />} />
          <Route path="/autori/:id" element={<DetaliiAutor />} />
          <Route path="/evenimente" element={<Evenimente />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/carti/:id" element={<DetaliiCarte />} />
          <Route path="/login" element={<Login />} />
          <Route path="/inregistrare" element={<Inregistrare />} />
          <Route
            path="/imprumuturi"
            element={
              <RutaProtejata>
                <ImprumuturileMele />
              </RutaProtejata>
            }
          />
          <Route
            path="/profil"
            element={
              <RutaProtejata>
                <Profil />
              </RutaProtejata>
            }
          />
          <Route
            path="/lista-dorinte"
            element={
              <RutaProtejata>
                <ListaDorinte />
              </RutaProtejata>
            }
          />
          <Route
            path="/admin"
            element={
              <RutaProtejata rol="Administrator">
                <AdminLayout />
              </RutaProtejata>
            }
          >
            <Route index element={<AdminCarti />} />
            <Route path="carti/noua" element={<FormularCarte />} />
            <Route path="carti/:id" element={<FormularCarte />} />
            <Route path="autori" element={<AdminAutori />} />
            <Route path="categorii" element={<AdminCategorii />} />
            <Route path="imprumuturi" element={<AdminImprumuturi />} />
            <Route path="evenimente" element={<AdminEvenimente />} />
            <Route path="evenimente/nou" element={<FormularEveniment />} />
            <Route path="evenimente/:id" element={<FormularEveniment />} />
            <Route path="mesaje" element={<AdminMesaje />} />
          </Route>

          <Route path="*" element={<PaginaInexistenta />} />
        </Routes>
      </main>
      <footer className="subsol">
        <span>📚 BiblioWeb</span>
        <Link to="/contact">Contact</Link>
      </footer>
    </>
  );
}
