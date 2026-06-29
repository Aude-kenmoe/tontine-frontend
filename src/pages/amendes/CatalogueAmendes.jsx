import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import Card from '../../components/ui/Card';
import api from '../../api/axios';

const CatalogueAmendes = () => {
  const { associationActive } = useAuth();
  const [catalogue, setCatalogue] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [erreur, setErreur]       = useState('');
  const [succes, setSucces]       = useState('');
  const [showForm, setShowForm]   = useState(false);
  const [saving, setSaving]       = useState(false);
  const [form, setForm] = useState({ typeInfraction: '', libelle: '', montantAmende: '', description: '' });

  const charger = async () => {
    if (!associationActive) return;
    try {
      const { data } = await api.get(`/associations/${associationActive.id}/catalogue-amendes`);
      setCatalogue(data.data);
    } catch {
      setErreur('Impossible de charger le catalogue.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { charger(); }, [associationActive]);

  const handleAjouter = async (e) => {
    e.preventDefault();
    setSaving(true); setErreur(''); setSucces('');
    try {
      await api.post(`/associations/${associationActive.id}/catalogue-amendes`, {
        typeInfraction: form.typeInfraction,
        libelle:        form.libelle,
        montantAmende:  parseFloat(form.montantAmende),
        description:    form.description || null,
      });
      setSucces('Amende ajoutée au catalogue.');
      setForm({ typeInfraction: '', libelle: '', montantAmende: '', description: '' });
      setShowForm(false);
      await charger();
    } catch (err) {
      setErreur(err.response?.data?.message || 'Impossible d\'ajouter cette amende.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="flex items-center justify-center min-h-screen"><p className="text-ink-light">Chargement...</p></div>;

  return (
    <div className="px-6 py-8 max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink">Catalogue des amendes</h1>
          <p className="text-sm text-ink-light mt-1">Types d'infractions et montants configurés pour votre association</p>
        </div>
        <button onClick={() => setShowForm(!showForm)}
          className="px-4 py-2.5 bg-primary-800 text-white rounded-lg text-sm font-semibold">
          {showForm ? 'Annuler' : '+ Ajouter une amende'}
        </button>
      </div>

      {erreur && <div className="mb-5 px-4 py-3 rounded-lg bg-danger-50 border border-danger-200 text-danger-700 text-sm">{erreur}</div>}
      {succes && <div className="mb-5 px-4 py-3 rounded-lg bg-primary-50 border border-primary-200 text-primary-800 text-sm">{succes}</div>}

      {/* Formulaire ajout */}
      {showForm && (
        <Card className="mb-6">
          <h2 className="font-semibold text-ink mb-4">Nouvelle amende</h2>
          <form onSubmit={handleAjouter} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-ink block mb-1">Type d'infraction</label>
              <select value={form.typeInfraction} onChange={e => setForm({...form, typeInfraction: e.target.value})} required
                className="w-full rounded-lg border border-border px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-800">
                <option value="">Sélectionner</option>
                <option value="retard">Retard</option>
                <option value="absence">Absence</option>
                <option value="tenue">Tenue non conforme</option>
                <option value="cotisation_retard">Retard de cotisation</option>
                <option value="autre">Autre</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-ink block mb-1">Libellé</label>
              <input type="text" value={form.libelle} onChange={e => setForm({...form, libelle: e.target.value})} required
                placeholder="Ex: Retard de plus de 15 minutes"
                className="w-full rounded-lg border border-border px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-800" />
            </div>
            <div>
              <label className="text-sm font-medium text-ink block mb-1">Montant (FCFA)</label>
              <input type="number" value={form.montantAmende} onChange={e => setForm({...form, montantAmende: e.target.value})} required
                placeholder="500"
                className="w-full rounded-lg border border-border px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-800" />
            </div>
            <div>
              <label className="text-sm font-medium text-ink block mb-1">Description (optionnel)</label>
              <input type="text" value={form.description} onChange={e => setForm({...form, description: e.target.value})}
                placeholder="Précisions supplémentaires"
                className="w-full rounded-lg border border-border px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-800" />
            </div>
            <div className="sm:col-span-2">
              <button type="submit" disabled={saving}
                className="px-6 py-2.5 bg-primary-800 text-white rounded-lg text-sm font-semibold disabled:opacity-50">
                {saving ? 'Ajout...' : 'Ajouter au catalogue'}
              </button>
            </div>
          </form>
        </Card>
      )}

      {/* Liste du catalogue */}
      {catalogue.length === 0 ? (
        <Card className="text-center py-10">
          <p className="text-ink-light text-sm mb-2">Aucune amende configurée.</p>
          <p className="text-xs text-ink-light">Ajoutez des types d'amendes pour pouvoir les appliquer automatiquement lors des séances.</p>
        </Card>
      ) : (
        <div className="flex flex-col gap-3">
          {catalogue.map((item) => (
            <Card key={item.id} className="flex items-center justify-between gap-3">
              <div>
                <p className="font-semibold text-ink">{item.libelle}</p>
                <p className="text-xs text-ink-light mt-0.5 capitalize">{item.type_infraction.replace('_', ' ')}</p>
                {item.description && <p className="text-xs text-ink-light mt-0.5">{item.description}</p>}
              </div>
              <p className="text-lg font-bold text-danger-600 shrink-0">
                {Number(item.montant_amende).toLocaleString('fr-FR')} FCFA
              </p>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default CatalogueAmendes;