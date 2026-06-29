import api from './axios';

const creditsService = {
  soumettre: async (payload) => {
    const { data } = await api.post('/credits', payload);
    return data.data;
  },
  mesCredits: async () => {
    const { data } = await api.get('/credits/mes');
    return data.data;
  },
  approuver: async (creditId, payload) => {
    const { data } = await api.patch(`/credits/${creditId}/approuver`, payload);
    return data.data;
  },
  echeances: async (creditId) => {
    const { data } = await api.get(`/credits/${creditId}/echeances`);
    return data.data;
  },
  rembourser: async (echeanceId, modePaiement) => {
    const { data } = await api.patch(`/credits/echeances/${echeanceId}/rembourser`, { modePaiement });
    return data.data;
  },
};

export default creditsService;