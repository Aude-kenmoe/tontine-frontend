import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import associationsService from '../../api/associationsService';
import tontinesService from '../../api/tontinesService';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';

const LIBELLES_FREQUENCE = {
  hebdomadaire:  'Hebdomadaire',
  mensuelle:     'Mensuelle',
  trimestrielle: 'Trimestrielle',
};

const LIBELLES_STATUT_TONTINE = {
  ouverte:   { label: 'Ouverte',   classe: 'bg-primary-50 text-primary-800' },
  en_cours:  { label: 'En cours',  classe: 'bg-amber-50 text-amber-700' },
  cloturee:  { label: 'Clôturée',  classe: 'bg-slate-100 text-ink-light' },
};

const Tontines = () => {
  const navigate = useNavigate();

  // associationId et saisonId sont nécessaires pour créer une nouvelle
  // tontine. saisonId est résolu via localStorage (mémorisé après la
  // première création), puisque le backend n'expose pas encore de route
  // "lister les saisons d'une association".
  const [associationId, setAssociationId] = useState(null);
  const [saisonId, setSaisonId] = useState(null);
  const [monRole, setMonRole] = useState(null);
  const [tontines, setTontines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [erreur, setErreur] = useState('');

  // État du formulaire de création, affiché/masqué via showFormulaire.
  const [showFormulaire, setShowFormulaire] = useState(false);
  const [form, setForm] = useState({
    nom: '',
    valeurPart: '',
    frequence: 'mensuelle',
    methodeOrdre: 'tirage_sort',
  });
  const [creationLoading, setCreationLoading] = useState(false);

  const estBureau = ['president', 'tresorier'].includes(monRole);

  useEffect(() => {
    const charger = async () => {
      try {
        const mesAssociations = await associationsService.mesAssociations();
        if (mesAssociations.length === 0) {
          setErreur('Vous ne faites partie d\'aucune association.');
          setLoading(false);
          return;
        }
        const assoc = mesAssociations[0];
        setAssociationId(assoc.id);
        setMonRole(assoc.mon_role);

        const saisonSauvegardee = localStorage.getItem(`saisonId_${assoc.id}`);
        if (saisonSauvegardee) {
          const idSaison = parseInt(saisonSauvegardee);
          setSaisonId(idSaison);
          try {
            const data = await tontinesService.listerTontines(idSaison);
            setTontines(data);
          } catch {
            localStorage.removeItem(`saisonId_${assoc.id}`);
          }
        }
      } catch {
        setErreur('Impossible de charger les données.');
      } finally {
        setLoading(false);
      }
    };
    charger();
  }, []);

  // Crée une saison par défaut pour l'année en cours — utilisée quand
  // l'utilisateur crée sa toute première tontine et qu'aucune saison
  // n'existe encore pour son association.
  const creerSaisonParDefaut = async () => {
    const anneeActuelle = new Date().getFullYear();
    const saison = await tontinesService.creerSaison(associationId, {
      nom: `Saison ${anneeActuelle}`,
      dateDebut: `${anneeActuelle}-01-01`,
      dateFin: `${anneeActuelle}-12-31`,
    });
    localStorage.setItem(`saisonId_${associationId}`, saison.id);
    setSaisonId(saison.id);
    return saison.id;
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleCreerTontine = async (e) => {
    e.preventDefault();
    setCreationLoading(true);
    setErreur('');
    try {
      // Si aucune saison n'existe encore, on la crée automatiquement
      // avant de créer la tontine, de façon transparente pour l'utilisateur.
      let idSaisonActive = saisonId;
      if (!idSaisonActive) {
        idSaisonActive = await creerSaisonParDefaut();
      }

      await tontinesService.creerTontine(idSaisonActive, {
        ...form,
        valeurPart: parseFloat(form.valeurPart),
      });

      const data = await tontinesService.listerTontines(idSaisonActive);
      setTontines(data);
      setShowFormulaire(false);
      setForm({ nom: '', valeurPart: '', frequence: 'mensuelle', methodeOrdre: 'tirage_sort' });
    } catch (err) {
      setErreur(err.response?.data?.message || 'Impossible de créer la tontine.');
    } finally {
      setCreationLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-ink-light">Chargement...</p>
      </div>
    );
  }

  return (
    <div className="px-6 py-8 max-w-5xl mx-auto">

      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink">Tontines</h1>
          <p className="text-sm text-ink-light mt-1">
            {tontines.length} tontine{tontines.length > 1 ? 's' : ''} dans la saison en cours
          </p>
        </div>
        {estBureau && (
          <Button onClick={() => setShowFormulaire(!showFormulaire)}>
            {showFormulaire ? 'Annuler' : 'Nouvelle tontine'}
          </Button>
        )}
      </div>

      {erreur && (
        <div className="mb-6 px-4 py-3 rounded-lg bg-danger-50 border border-danger-200 text-danger-700 text-sm">
          {erreur}
        </div>
      )}

      {/* ───────── Formulaire de création ───────── */}
      {showFormulaire && (
        <Card className="mb-6">
          <h2 className="font-semibold text-ink mb-4">Créer une nouvelle tontine</h2>
          <form onSubmit={handleCreerTontine} className="flex flex-col gap-4">
            <Input
              label="Nom de la tontine"
              name="nom"
              value={form.nom}
              onChange={handleChange}
              placeholder="Tontine Mensuelle"
              required
            />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Input
                label="Valeur de la part (FCFA)"
                type="number"
                name="valeurPart"
                value={form.valeurPart}
                onChange={handleChange}
                placeholder="10000"
                required
              />
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-ink">Fréquence</label>
                <select
                  name="frequence"
                  value={form.frequence}
                  onChange={handleChange}
                  className="rounded-lg border border-border bg-white px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary-800"
                >
                  <option value="hebdomadaire">Hebdomadaire</option>
                  <option value="mensuelle">Mensuelle</option>
                  <option value="trimestrielle">Trimestrielle</option>
                </select>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-ink">Méthode d'ordre</label>
                <select
                  name="methodeOrdre"
                  value={form.methodeOrdre}
                  onChange={handleChange}
                  className="rounded-lg border border-border bg-white px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary-800"
                >
                  <option value="tirage_sort">Tirage au sort</option>
                  <option value="encheres">Enchères</option>
                  <option value="consensus">Consensus</option>
                </select>
              </div>
            </div>
            <Button type="submit" loading={creationLoading} className="self-start">
              Créer la tontine
            </Button>
          </form>
        </Card>
      )}

      {/* ───────── Liste des tontines ───────── */}
      {tontines.length === 0 && !showFormulaire ? (
        <Card className="text-center py-12">
          <p className="text-ink-light mb-4">Aucune tontine pour l'instant.</p>
          {estBureau && (
            <Button onClick={() => setShowFormulaire(true)}>Créer votre première tontine</Button>
          )}
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {tontines.map((t) => (
            <CarteTontine key={t.id} tontine={t} onClick={() => navigate(`/tontines/${t.id}`)} />
          ))}
        </div>
      )}
    </div>
  );
};

// ─── Carte résumé d'une tontine — cliquable pour aller au détail ──
const CarteTontine = ({ tontine, onClick }) => {
  const statutInfo = LIBELLES_STATUT_TONTINE[tontine.statut] ?? LIBELLES_STATUT_TONTINE.ouverte;

  return (
    <Card
      onClick={onClick}
      className="cursor-pointer hover:border-primary-300 transition-colors"
    >
      <div className="flex items-start justify-between mb-3">
        <h3 className="font-semibold text-ink">{tontine.nom}</h3>
        <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold ${statutInfo.classe}`}>
          {statutInfo.label}
        </span>
      </div>
      <div className="flex flex-col gap-1.5 text-sm text-ink-light">
        <p>Part : <span className="text-ink font-medium">{Number(tontine.valeur_part).toLocaleString('fr-FR')} FCFA</span></p>
        <p>Fréquence : <span className="text-ink font-medium">{LIBELLES_FREQUENCE[tontine.frequence]}</span></p>
        <p>Participants : <span className="text-ink font-medium">{tontine.nombre_participants ?? 0}</span></p>
      </div>
    </Card>
  );
};

export default Tontines;