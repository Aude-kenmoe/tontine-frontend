import api from './axios';

// Regroupe les appels réseau liés aux cotisations.
const cotisationsService = {

  // Récupère les cotisations du membre connecté (historique personnel)
  mesCotisations: async () => {
    const { data } = await api.get('/cotisations/mes');
    return data.data;
  },

  // Récupère le tableau de bord financier d'une tontine donnée
  // (total collecté, nombre validées, en attente, pénalités cumulées)
  tableauBordTontine: async (tontineId) => {
    const { data } = await api.get(`/cotisations/tontine/${tontineId}/tableau-bord`);
    return data.data;
  },

  // Récupère toutes les cotisations attendues/payées pour un tour donné
  // (utilisé par le bureau pour voir qui a payé sur un tour précis)
  parTour: async (tourId) => {
    const { data } = await api.get(`/cotisations/tour/${tourId}`);
    return data.data;
  },

  // Enregistre le paiement d'une cotisation (par le membre lui-même)
  enregistrer: async (payload) => {
    const { data } = await api.post('/cotisations', payload);
    return data.data;
  },

  // Valide une cotisation déjà payée (par le bureau)
  valider: async (cotisationId) => {
    const { data } = await api.patch(`/cotisations/${cotisationId}/valider`);
    return data.data;
  },
};

export default cotisationsService;