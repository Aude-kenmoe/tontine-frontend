import { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser]               = useState(null);
  const [associations, setAssociations] = useState([]);
  const [associationActive, setAssociationActive] = useState(null);
  const [loading, setLoading]         = useState(true);

  useEffect(() => {
    const token      = localStorage.getItem('accessToken');
    const savedUser  = localStorage.getItem('user');
    const savedAssoc = localStorage.getItem('associations');
    const savedActif = localStorage.getItem('associationActive');

    if (token && savedUser) {
      setUser(JSON.parse(savedUser));
      if (savedAssoc) setAssociations(JSON.parse(savedAssoc));
      if (savedActif) setAssociationActive(JSON.parse(savedActif));
    }
    setLoading(false);
  }, []);

  const connecter = async (email, password) => {
    const { data } = await api.post('/auth/connecter', { email, password });
    const { user: u, associations: assocs, accessToken } = data.data;

    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('user', JSON.stringify(u));
    localStorage.setItem('associations', JSON.stringify(assocs));

    setUser(u);
    setAssociations(assocs);

    // Sélectionner la première association par défaut
    if (assocs.length > 0) {
      setAssociationActive(assocs[0]);
      localStorage.setItem('associationActive', JSON.stringify(assocs[0]));
    }

    return { user: u, associations: assocs };
  };

  const inscrire = async (payload) => {
    const { data } = await api.post('/auth/inscrire', payload);
    const { user: u, accessToken } = data.data;

    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('user', JSON.stringify(u));

    setUser(u);
    return { user: u };
  };

  const deconnecter = async () => {
    try { await api.post('/auth/deconnecter'); } catch {}
    localStorage.clear();
    setUser(null);
    setAssociations([]);
    setAssociationActive(null);
  };

  // Changer d'association active (si membre de plusieurs)
  const changerAssociation = (assoc) => {
    setAssociationActive(assoc);
    localStorage.setItem('associationActive', JSON.stringify(assoc));
  };

  return (
    <AuthContext.Provider value={{
      user, associations, associationActive,
      loading, connecter, inscrire, deconnecter, changerAssociation,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth doit être utilisé dans un AuthProvider');
  return context;
};