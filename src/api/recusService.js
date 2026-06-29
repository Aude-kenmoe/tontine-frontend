const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Télécharge un reçu PDF en ouvrant l'URL dans un nouvel onglet
// Le backend génère et renvoie directement le PDF avec Content-Disposition: attachment
const recusService = {
  telechargerCotisation: (cotisationId) => {
    const token = localStorage.getItem('accessToken');
    // On utilise fetch pour télécharger avec le token JWT
    fetch(`${API_URL}/recus/cotisation/${cotisationId}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(res => res.blob())
      .then(blob => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `recu-cotisation-${cotisationId}.pdf`;
        a.click();
        URL.revokeObjectURL(url);
      });
  },

  telechargerAmende: (infracionId) => {
    const token = localStorage.getItem('accessToken');
    fetch(`${API_URL}/recus/amende/${infracionId}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(res => res.blob())
      .then(blob => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `recu-amende-${infracionId}.pdf`;
        a.click();
        URL.revokeObjectURL(url);
      });
  },

  telechargerCasse: (casseId) => {
    const token = localStorage.getItem('accessToken');
    fetch(`${API_URL}/recus/casse/${casseId}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(res => res.blob())
      .then(blob => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `rapport-casse-${casseId}.pdf`;
        a.click();
        URL.revokeObjectURL(url);
      });
  },
};

export default recusService;