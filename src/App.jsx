import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

import Login              from './pages/auth/Login';
import Register           from './pages/auth/Register';
import CreerAssociation   from './pages/auth/CreerAssociation';
import DashboardLayout    from './components/layout/DashboardLayout';
import TableauDeBord      from './pages/dashboard/TableauDeBord';
import MesAssociations    from './pages/associations/MesAssociations';
import Membres            from './pages/membres/Membres';
import Seances            from './pages/seances/Seances';
import Tontines           from './pages/tontines/Tontines';
import TontineDetail      from './pages/tontines/TontineDetail';
import Cotisations        from './pages/cotisations/Cotisations';
import Credits            from './pages/credits/Credits';
import Journal            from './pages/journal/Journal';
import Reglement          from './pages/reglement/Reglement';
import Epargne            from './pages/epargne/Epargne';
import CatalogueAmendes   from './pages/amendes/CatalogueAmendes';
import CasseAnnuelle from './pages/casse/CasseAnnuelle';
import Notifications from './pages/notifications/Notifications';
import Profil from './pages/profil/Profil';

const RouteProtegee = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/connexion" replace />;
  return children;
};

function AppRoutes() {
  return (
    <Routes>
      <Route path="/connexion"         element={<Login />} />
      <Route path="/inscription"       element={<Register />} />
      <Route path="/creer-association" element={<RouteProtegee><CreerAssociation /></RouteProtegee>} />

      <Route element={<RouteProtegee><DashboardLayout /></RouteProtegee>}>
        <Route path="/tableau-de-bord"     element={<TableauDeBord />} />
        <Route path="/associations"        element={<MesAssociations />} />
        <Route path="/membres"             element={<Membres />} />
        <Route path="/seances"             element={<Seances />} />
        <Route path="/tontines"            element={<Tontines />} />
        <Route path="/tontines/:tontineId" element={<TontineDetail />} />
        <Route path="/cotisations"         element={<Cotisations />} />
        <Route path="/credits"             element={<Credits />} />
        <Route path="/journal"             element={<Journal />} />
        <Route path="/reglement"           element={<Reglement />} />
        <Route path="/epargne"             element={<Epargne />} />
        <Route path="/catalogue-amendes"   element={<CatalogueAmendes />} />
        <Route path="/casse" element={<CasseAnnuelle />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/profil" element={<Profil />} />
      </Route>

      <Route path="/"  element={<Navigate to="/tableau-de-bord" replace />} />
      <Route path="*"  element={<Navigate to="/tableau-de-bord" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;