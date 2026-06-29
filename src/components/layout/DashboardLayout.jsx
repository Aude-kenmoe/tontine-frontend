import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useState, useEffect } from 'react';
import api from '../../api/axios';

const NAV_LINKS = [
  { to: '/tableau-de-bord',   label: 'Tableau de bord',   icon: '🏠', roles: ['president','tresorier','secretaire','commissaire'] },
  { to: '/associations',      label: 'Mes associations',   icon: '🏛️', roles: ['president','tresorier','secretaire','commissaire'] },
  { to: '/seances',           label: 'Séances',            icon: '📋', roles: ['president','tresorier','secretaire'] },
  { to: '/membres',           label: 'Membres',            icon: '👥', roles: ['president','tresorier','secretaire','commissaire'] },
  { to: '/tontines',          label: 'Tontines',           icon: '💰', roles: ['president','tresorier'] },
  { to: '/cotisations',       label: 'Cotisations',        icon: '✅', roles: ['president','tresorier'] },
  { to: '/epargne',           label: 'Épargne',            icon: '🐷', roles: ['president','tresorier'] },
  { to: '/journal',           label: 'Journal de caisse',  icon: '📒', roles: ['president','tresorier','secretaire','commissaire'] },
  { to: '/credits',           label: 'Crédits',            icon: '🏦', roles: ['president','tresorier'] },
  { to: '/catalogue-amendes', label: 'Catalogue amendes',  icon: '⚠️', roles: ['president','secretaire'] },
  { to: '/casse',             label: 'Casse annuelle',     icon: '🎯', roles: ['president'] },
  { to: '/reglement',         label: 'Règlement',          icon: '⚙️', roles: ['president'] },
];

const DashboardLayout = () => {
  const { user, associationActive, deconnecter } = useAuth();
  const monRole = associationActive?.mon_role;
  const linksVisibles = NAV_LINKS.filter(l => !monRole || l.roles.includes(monRole));
  const [nonLues, setNonLues] = useState(0);

  useEffect(() => {
    const chargerNotifs = async () => {
      try {
        const { data } = await api.get('/notifications/non-lues');
        setNonLues(data.data.total);
      } catch {}
    };
    chargerNotifs();
    const interval = setInterval(chargerNotifs, 30000); // toutes les 30s
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen flex bg-background">
      <aside className="hidden md:flex md:flex-col md:w-64 bg-primary-800 text-white shrink-0">
        <div className="flex items-center gap-2.5 px-6 py-5 border-b border-white/10">
          <div className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center font-bold text-sm">T</div>
          <span className="font-semibold">Tontine Manager</span>
        </div>

        {associationActive && (
          <div className="px-6 py-3 border-b border-white/10">
            <p className="text-xs text-primary-200">Association active</p>
            <p className="text-sm font-semibold truncate">{associationActive.nom}</p>
            <span className="text-xs text-primary-200 capitalize">{monRole}</span>
          </div>
        )}

        <nav className="flex-1 px-3 mt-3 flex flex-col gap-1 overflow-y-auto">
          {linksVisibles.map((link) => (
            <NavLink key={link.to} to={link.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive ? 'bg-white/15 text-white' : 'text-primary-100 hover:bg-white/10 hover:text-white'
                }`}>
              <span>{link.icon}</span>
              {link.label}
            </NavLink>
          ))}

          {/* Lien notifications avec badge */}
          <NavLink to="/notifications"
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive ? 'bg-white/15 text-white' : 'text-primary-100 hover:bg-white/10 hover:text-white'
              }`}>
            <span>🔔</span>
            <span className="flex-1">Notifications</span>
            {nonLues > 0 && (
              <span className="px-1.5 py-0.5 bg-amber-500 text-white rounded-full text-xs font-bold">
                {nonLues}
              </span>
            )}
          </NavLink>
        </nav>
        <NavLink to="/profil"
          className={({ isActive }) =>
           `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              isActive ? 'bg-white/15 text-white' : 'text-primary-100 hover:bg-white/10 hover:text-white'
          }`}>
          <span>👤</span>
             Mon profil
        </NavLink>

        <div className="px-3 py-4 border-t border-white/10">
          <div className="px-3 py-2">
            <p className="text-sm font-semibold truncate">{user?.prenom} {user?.nom}</p>
            <p className="text-xs text-primary-200 truncate">{user?.email}</p>
          </div>
          <button onClick={deconnecter}
            className="w-full mt-1 px-3 py-2 text-sm text-primary-100 hover:bg-white/10 hover:text-white rounded-lg text-left">
            Se déconnecter
          </button>
        </div>
      </aside>

      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-primary-800 flex justify-around py-2 z-20 border-t border-white/10">
        {linksVisibles.slice(0, 4).map((link) => (
          <NavLink key={link.to} to={link.to}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg text-xs ${isActive ? 'text-white' : 'text-primary-200'}`}>
            <span className="text-lg">{link.icon}</span>
          </NavLink>
        ))}
        <NavLink to="/notifications"
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg text-xs relative ${isActive ? 'text-white' : 'text-primary-200'}`}>
          <span className="text-lg">🔔</span>
          {nonLues > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-amber-500 text-white rounded-full text-xs flex items-center justify-center font-bold">
              {nonLues}
            </span>
          )}
        </NavLink>
      </nav>

      <main className="flex-1 pb-20 md:pb-0 overflow-y-auto"><Outlet /></main>
    </div>
  );
};

export default DashboardLayout;