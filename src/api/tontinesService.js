import api from './axios';

const tontinesService = {
  creerSaison: async (associationId, payload) => {
    const { data } = await api.post(`/associations/${associationId}/saisons`, payload);
    return data.data;
  },
  listerTontines: async (saisonId) => {
    const { data } = await api.get(`/saisons/${saisonId}/tontines`);
    return data.data;
  },
  creerTontine: async (saisonId, payload) => {
    const { data } = await api.post(`/saisons/${saisonId}/tontines`, payload);
    return data.data;
  },
  ajouterParticipant: async (tontineId, membreId, nombreParts) => {
    const { data } = await api.post(`/tontines/${tontineId}/participants`, { membreId, nombreParts });
    return data.data;
  },
  genererCalendrier: async (tontineId, dateDebut) => {
    const { data } = await api.post(`/tontines/${tontineId}/calendrier`, { dateDebut });
    return data.data;
  },
  consulterCalendrier: async (tontineId) => {
    const { data } = await api.get(`/tontines/${tontineId}/calendrier`);
    return data.data;
  },
  enregistrerCotisation: async (payload) => {
    const { data } = await api.post('/cotisations-rotatives', payload);
    return data.data;
  },
  mesTours: async () => {
    const { data } = await api.get('/tours/mes');
    return data.data;
  },
  attribuerMain: async (tourId, payload) => {
    const { data } = await api.patch(`/tours/${tourId}/attribuer`, payload);
    return data.data;
  },
  saisonActive: async (associationId) => {
    const { data } = await api.get(`/associations/${associationId}/saison-active`);
    return data.data;
  },
};

export default tontinesService;