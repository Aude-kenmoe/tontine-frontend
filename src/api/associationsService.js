import api from './axios';

const associationsService = {
  mesAssociations: async () => {
    const { data } = await api.get('/associations/mes');
    return data.data;
  },
  details: async (id) => {
    const { data } = await api.get(`/associations/${id}`);
    return data.data;
  },
  creer: async (payload) => {
    const { data } = await api.post('/associations', payload);
    return data.data;
  },
  listerMembres: async (id) => {
    const { data } = await api.get(`/associations/${id}/membres`);
    return data.data;
  },
  // Demandes d'adhésion
  demandesEnAttente: async (id) => {
    const { data } = await api.get(`/associations/${id}/demandes`);
    return data.data;
  },
  traiterDemande: async (associationId, demandeId, decision, nombreParts) => {
    const { data } = await api.patch(`/associations/${associationId}/demandes/${demandeId}`, { decision, nombreParts });
    return data;
  },
  // Saison active
  saisonActive: async (id) => {
    const { data } = await api.get(`/associations/${id}/saison-active`);
    return data.data;
  },
  // Règlement
  mettreAJourReglement: async (id, payload) => {
    const { data } = await api.patch(`/associations/${id}/reglement`, payload);
    return data.data;
  },
  // Caisses
  caisses: async (id) => {
    const { data } = await api.get(`/associations/${id}/caisses`);
    return data.data;
  },
  // Journal de caisse
  journal: async (id, params = {}) => {
    const { data } = await api.get(`/associations/${id}/journal`, { params });
    return data.data;
  },
};

export default associationsService;