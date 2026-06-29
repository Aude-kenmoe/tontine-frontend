import api from './axios';

const membresService = {
  changerRole: async (associationId, membreId, role) => {
    const { data } = await api.patch(`/associations/${associationId}/membres/${membreId}/role`, { role });
    return data;
  },
  changerStatut: async (associationId, membreId, statut) => {
    const { data } = await api.patch(`/associations/${associationId}/membres/${membreId}/statut`, { statut });
    return data;
  },
};

export default membresService;