import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import associationsService from '../../api/associationsService';
import { useAuth } from '../../context/AuthContext';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';

const CreerAssociation = () => {
  const navigate = useNavigate();
  const { changerAssociation } = useAuth();

  const [form, setForm]       = useState({ nom: '', description: '', ville: '' });
  const [erreur, setErreur]   = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true); setErreur('');
    try {
      const data = await associationsService.creer(form);
      // Met à jour l'association active dans le contexte
      changerAssociation({
        id: data.association.id,
        nom: data.association.nom,
        mon_role: 'president',
        code_invitation: data.association.code_invitation,
      });
      navigate('/tableau-de-bord');
    } catch (err) {
      setErreur(err.response?.data?.message || 'Impossible de créer l\'association.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-6 py-12">
      <div className="w-full max-w-md">
        <div className="flex items-center gap-2.5 mb-10 justify-center">
          <div className="w-9 h-9 rounded-lg bg-primary-800 text-white flex items-center justify-center font-bold">T</div>
          <span className="font-semibold text-lg text-ink">Tontine Manager</span>
        </div>

        <Card className="p-8">
          <h2 className="text-2xl font-bold text-ink mb-1">Créer une association</h2>
          <p className="text-ink-light text-sm mb-6">Vous deviendrez automatiquement président.</p>

          {erreur && <div className="mb-5 px-4 py-3 rounded-lg bg-danger-50 border border-danger-200 text-danger-700 text-sm">{erreur}</div>}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <Input label="Nom de l'association" name="nom" value={form.nom} onChange={handleChange} placeholder="Les Amis de Bafoussam" required />
            <Input label="Ville" name="ville" value={form.ville} onChange={handleChange} placeholder="Bafoussam" />
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-ink">Description (optionnel)</label>
              <textarea
                name="description" value={form.description}
                onChange={handleChange}
                placeholder="Tontine mensuelle des commerçants..."
                className="rounded-lg border border-border bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-800 h-20 resize-none"
              />
            </div>
            <Button type="submit" fullWidth loading={loading} className="mt-2">Créer l'association</Button>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default CreerAssociation;