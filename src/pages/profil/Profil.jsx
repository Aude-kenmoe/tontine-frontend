import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import Card from '../../components/ui/Card';
import api from '../../api/axios';

const Profil = () => {
  const { user } = useAuth();
  const [form, setForm]     = useState({ ancienMotDePasse: '', nouveauMotDePasse: '', confirmer: '' });
  const [erreur, setErreur] = useState('');
  const [succes, setSucces] = useState('');
  const [saving, setSaving] = useState(false);

  const handleChanger = async (e) => {
    e.preventDefault();
    if (form.nouveauMotDePasse !== form.confirmer) {
      setErreur('Les deux nouveaux mots de passe ne correspondent pas.');
      return;
    }
    if (form.nouveauMotDePasse.length < 8) {
      setErreur('Le nouveau mot de passe doit contenir au moins 8 caractères.');
      return;
    }
    setSaving(true); setErreur(''); setSucces('');
    try {
      await api.patch('/auth/changer-mot-de-passe', {
        ancienMotDePasse: form.ancienMotDePasse,
        nouveauMotDePasse: form.nouveauMotDePasse,
      });
      setSucces('Mot de passe modifié avec succès.');
      setForm({ ancienMotDePasse: '', nouveauMotDePasse: '', confirmer: '' });
    } catch (err) {
      setErreur(err.response?.data?.message || 'Impossible de modifier le mot de passe.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="px-6 py-8 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-ink mb-6">Mon profil</h1>

      {/* Infos utilisateur */}
      <Card className="mb-6">
        <h2 className="font-semibold text-ink mb-4">Informations personnelles</h2>
        <div className="grid grid-cols-2 gap-4">
          {[
            { label: 'Nom', valeur: user?.nom },
            { label: 'Prénom', valeur: user?.prenom },
            { label: 'Email', valeur: user?.email },
            { label: 'Téléphone', valeur: user?.telephone },
          ].map((item) => (
            <div key={item.label}>
              <p className="text-xs text-ink-light">{item.label}</p>
              <p className="text-sm font-medium text-ink">{item.valeur}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* Changer mot de passe */}
      <Card>
        <h2 className="font-semibold text-ink mb-4">Changer mon mot de passe</h2>

        {erreur && <div className="mb-4 px-4 py-3 rounded-lg bg-danger-50 border border-danger-200 text-danger-700 text-sm">{erreur}</div>}
        {succes && <div className="mb-4 px-4 py-3 rounded-lg bg-primary-50 border border-primary-200 text-primary-800 text-sm">{succes}</div>}

        <form onSubmit={handleChanger} className="flex flex-col gap-4">
          <div>
            <label className="text-sm font-medium text-ink block mb-1">Ancien mot de passe</label>
            <input type="password" value={form.ancienMotDePasse}
              onChange={e => setForm({...form, ancienMotDePasse: e.target.value})} required
              className="w-full rounded-lg border border-border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-800" />
          </div>
          <div>
            <label className="text-sm font-medium text-ink block mb-1">Nouveau mot de passe</label>
            <input type="password" value={form.nouveauMotDePasse}
              onChange={e => setForm({...form, nouveauMotDePasse: e.target.value})} required
              placeholder="8 caractères minimum"
              className="w-full rounded-lg border border-border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-800" />
          </div>
          <div>
            <label className="text-sm font-medium text-ink block mb-1">Confirmer le nouveau mot de passe</label>
            <input type="password" value={form.confirmer}
              onChange={e => setForm({...form, confirmer: e.target.value})} required
              className="w-full rounded-lg border border-border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-800" />
          </div>
          <button type="submit" disabled={saving}
            className="px-6 py-2.5 bg-primary-800 text-white rounded-lg text-sm font-semibold disabled:opacity-50 w-fit">
            {saving ? 'Modification...' : 'Modifier le mot de passe'}
          </button>
        </form>
      </Card>
    </div>
  );
};

export default Profil;