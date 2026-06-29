import api from './axios';

const seancesService = {
  ouvrir: async (associationId, payload) => {
    const { data } = await api.post(`/seances/associations/${associationId}`, payload);
    return data.data;
  },
  lister: async (associationId) => {
    const { data } = await api.get(`/seances/associations/${associationId}`);
    return data.data;
  },
  seanceEnCours: async (associationId) => {
    const { data } = await api.get(`/seances/associations/${associationId}/en-cours`);
    return data.data;
  },
  presences: async (seanceId) => {
    const { data } = await api.get(`/seances/${seanceId}/presences`);
    return data.data;
  },
  enregistrerPresence: async (seanceId, membreId, payload) => {
    const { data } = await api.patch(`/seances/${seanceId}/presences/${membreId}`, payload);
    return data.data;
  },
  cloturer: async (seanceId, payload) => {
    const { data } = await api.patch(`/seances/${seanceId}/cloturer`, payload);
    return data.data;
  },
};

export default seancesService;