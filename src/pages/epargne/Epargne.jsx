import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import associationsService from '../../api/associationsService';
import Card from '../../components/ui/Card';
import api from '../../api/axios';

const Epargne = () => {
  const { associationActive } = useAuth();
  const [epargnes, setEpargnes]   = useState([]);
  const [membres, setMembres]     = useState([]);
  const [loading, setLoading]     = useState(true);
  const [erreur, setErreur]       = useState('');
  const [succes, setSucces]       = useState('');
  const [form, setForm]           = useState({ membreId: '', montant: '', modePaiement: 'especes', seanceId: '' });
  const [saving, setSaving]       = useState(false);
  const [showForm, setShowForm]   = useState(false);

  const charger = async () => {
    if (!associationActive) return;
    try {
      const [epargnesData, membresData] = await Promise.all([
        api.get(`/associations/${associationActive.id}/epargne`).then(r => r.data.data),
        associationsService.listerMembres(associationActive.id),
      ]);
      setEpargnes(epargnesData);
      setMembres(membresData);
    } catch {
      setErreur('Impossible de charger les épargnes.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { charger(); }, [associationActive]);

  const handleDeposer = async (e) => {
    e.preventDefault();
    setSaving(true); setErreur(''); setSucces('');
    try {
      await api.post(`/associations/${associationActive.id}/epargne/deposer`, {
        membreId:     parseInt(form.membreId),
        montant:      parseFloat(form.montant),
        modePaiement: form.modePaiement,
        seanceId:     form.seanceId ? parseInt(form.seanceId) : null,
      });
      setSucces('Dépôt enregistré avec succès.');
      setForm({ membreId: '', montant: '', modePaiement: 'especes', seanceId: '' });
      setShowForm(false);
      await charger();
    } catch (err) {
      setErreur(err.response?.data?.message || 'Impossible d\'enregistrer le dépôt.');
    } finally {
      setSaving(false);
    }
  };

  const totalEpargne = epargnes.reduce((acc, e) => acc + parseFloat(e.solde_actuel || 0), 0);

  if (loading) return <div className="flex items-center justify-center min-h-screen"><p className="text-ink-light">Chargement...</p></div>;

  return (
    <div className="px-6 py-8 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink">Épargne</h1>
          <p className="text-sm text-ink-light mt-1">Soldes d'épargne de tous les membres</p>
        </div>
        <button onClick={() => setShowForm(!showForm)}
          className="px-4 py-2.5 bg-primary-800 text-white rounded-lg text-sm font-semibold">
          {showForm ? 'Annuler' : '+ Enregistrer un dépôt'}
        </button>
      </div>

      {erreur && <div className="mb-5 px-4 py-3 rounded-lg bg-danger-50 border border-danger-200 text-danger-700 text-sm">{erreur}</div>}
      {succes && <div className="mb-5 px-4 py-3 rounded-lg bg-primary-50 border border-primary-200 text-primary-800 text-sm">{succes}</div>}

      {/* Carte total épargne */}
      <Card className="mb-6 bg-emerald-50 border-0">
        <p className="text-sm text-ink-light">Total épargne de l'association</p>
        <p className="text-2xl font-bold text-emerald-700">{totalEpargne.toLocaleString('fr-FR')} FCFA</p>
      </Card>

      {/* Formulaire dépôt */}
      {showForm && (
        <Card className="mb-6">
          <h2 className="font-semibold text-ink mb-4">Enregistrer un dépôt d'épargne</h2>
          <form onSubmit={handleDeposer} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-ink block mb-1">Membre</label>
              <select value={form.membreId} onChange={e => setForm({...form, membreId: e.target.value})} required
                className="w-full rounded-lg border border-border px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-800">
                <option value="">Sélectionner un membre</option>
                {membres.filter(m => m.statut === 'actif').map(m => (
                  <option key={m.id} value={m.id}>{m.nom} {m.prenom}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-ink block mb-1">Montant (FCFA)</label>
              <input type="number" value={form.montant} onChange={e => setForm({...form, montant: e.target.value})} required
                placeholder="25000"
                className="w-full rounded-lg border border-border px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-800" />
            </div>
            <div>
              <label className="text-sm font-medium text-ink block mb-1">Mode de paiement</label>
              <select value={form.modePaiement} onChange={e => setForm({...form, modePaiement: e.target.value})}
                className="w-full rounded-lg border border-border px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-800">
                <option value="especes">Espèces</option>
                <option value="mtn_momo">MTN MoMo</option>
                <option value="orange_money">Orange Money</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <button type="submit" disabled={saving}
                className="px-6 py-2.5 bg-primary-800 text-white rounded-lg text-sm font-semibold disabled:opacity-50">
                {saving ? 'Enregistrement...' : 'Enregistrer le dépôt'}
              </button>
            </div>
          </form>
        </Card>
      )}

      {/* Liste des épargnes */}
      <Card className="p-0 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-background border-b border-border">
              <th className="text-left px-4 py-3 font-semibold text-ink-light">Membre</th>
              <th className="text-left px-4 py-3 font-semibold text-ink-light">Numéro</th>
              <th className="text-right px-4 py-3 font-semibold text-ink-light">Solde épargne</th>
            </tr>
          </thead>
          <tbody>
            {epargnes.map((e) => (
              <tr key={e.membre_id} className="border-b border-border last:border-0 hover:bg-background/50">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs font-bold">
                      {e.nom?.[0]}{e.prenom?.[0]}
                    </div>
                    <p className="font-medium text-ink">{e.nom} {e.prenom}</p>
                  </div>
                </td>
                <td className="px-4 py-3 text-ink-light">{e.numero_membre}</td>
                <td className="px-4 py-3 text-right font-bold text-emerald-700">
                  {Number(e.solde_actuel).toLocaleString('fr-FR')} FCFA
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {epargnes.length === 0 && <p className="text-center text-ink-light py-10 text-sm">Aucune épargne enregistrée.</p>}
      </Card>
    </div>
  );
};

export default Epargne;