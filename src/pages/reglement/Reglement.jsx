import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import associationsService from '../../api/associationsService';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';

const Reglement = () => {
  const { associationActive } = useAuth();

  const [reglement, setReglement]   = useState(null);
  const [catalogue, setCatalogue]   = useState([]);
  const [loading, setLoading]       = useState(true);
  const [saving, setSaving]         = useState(false);
  const [erreur, setErreur]         = useState('');
  const [succes, setSucces]         = useState('');

  const [form, setForm] = useState({
    montantSecoursMensuel: '',
    penaliteRetardParJour: '',
    tauxInteretMensuel: '',
    montantDroitEntree: '',
  });

  useEffect(() => {
    if (!associationActive) return;
    const charger = async () => {
      try {
        const det = await associationsService.details(associationActive.id);
        if (det.reglement) {
          setReglement(det.reglement);
          setForm({
            montantSecoursMensuel: det.reglement.montant_secours_mensuel,
            penaliteRetardParJour: det.reglement.penalite_retard_par_jour,
            tauxInteretMensuel:    det.reglement.taux_interet_mensuel,
            montantDroitEntree:    det.reglement.montant_droit_entree,
          });
        }
      } catch {
        setErreur('Impossible de charger le règlement.');
      } finally {
        setLoading(false);
      }
    };
    charger();
  }, [associationActive]);

  const handleSauvegarder = async (e) => {
    e.preventDefault();
    setSaving(true); setErreur(''); setSucces('');
    try {
      await associationsService.mettreAJourReglement(associationActive.id, form);
      setSucces('Règlement mis à jour avec succès.');
    } catch (err) {
      setErreur(err.response?.data?.message || 'Impossible de sauvegarder.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="flex items-center justify-center min-h-screen"><p className="text-ink-light">Chargement...</p></div>;

  return (
    <div className="px-6 py-8 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold text-ink mb-1">Règlement intérieur</h1>
      <p className="text-sm text-ink-light mb-6">Configuration autonome de votre association</p>

      {erreur && <div className="mb-5 px-4 py-3 rounded-lg bg-danger-50 border border-danger-200 text-danger-700 text-sm">{erreur}</div>}
      {succes && <div className="mb-5 px-4 py-3 rounded-lg bg-primary-50 border border-primary-200 text-primary-800 text-sm">{succes}</div>}

      <form onSubmit={handleSauvegarder} className="flex flex-col gap-5">
        <Card>
          <h2 className="font-semibold text-ink mb-4">Caisse Secours</h2>
          <Input
            label="Cotisation secours mensuelle (FCFA)"
            type="number"
            name="montantSecoursMensuel"
            value={form.montantSecoursMensuel}
            onChange={e => setForm({...form, montantSecoursMensuel: e.target.value})}
            placeholder="2000"
          />
        </Card>

        <Card>
          <h2 className="font-semibold text-ink mb-4">Tontine Rotative</h2>
          <Input
            label="Pénalité de retard par jour (FCFA)"
            type="number"
            name="penaliteRetardParJour"
            value={form.penaliteRetardParJour}
            onChange={e => setForm({...form, penaliteRetardParJour: e.target.value})}
            placeholder="0"
          />
        </Card>

        <Card>
          <h2 className="font-semibold text-ink mb-4">Banque Interne (Crédits)</h2>
          <Input
            label="Taux d'intérêt mensuel (%)"
            type="number"
            name="tauxInteretMensuel"
            value={form.tauxInteretMensuel}
            onChange={e => setForm({...form, tauxInteretMensuel: e.target.value})}
            placeholder="5"
          />
        </Card>

        <Card>
          <h2 className="font-semibold text-ink mb-4">Adhésion</h2>
          <Input
            label="Droits d'entrée (FCFA)"
            type="number"
            name="montantDroitEntree"
            value={form.montantDroitEntree}
            onChange={e => setForm({...form, montantDroitEntree: e.target.value})}
            placeholder="0"
          />
        </Card>

        <Button type="submit" loading={saving}>Sauvegarder le règlement</Button>
      </form>
    </div>
  );
};

export default Reglement;