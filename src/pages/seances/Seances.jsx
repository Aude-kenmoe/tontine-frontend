import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import seancesService from '../../api/seancesService';
import associationsService from '../../api/associationsService';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';

const STATUTS_PRESENCE = [
  { valeur: 'present',   label: 'Présent',   classe: 'bg-primary-800 text-white' },
  { valeur: 'en_retard', label: 'En retard', classe: 'bg-amber-500 text-white' },
  { valeur: 'absent',    label: 'Absent',    classe: 'bg-danger-600 text-white' },
];

const Seances = () => {
  const { associationActive } = useAuth();
  const [seanceEnCours, setSeanceEnCours] = useState(null);
  const [seances, setSeances]             = useState([]);
  const [presences, setPresences]         = useState([]);
  const [loading, setLoading]             = useState(true);
  const [erreur, setErreur]               = useState('');
  const [showFormulaire, setShowFormulaire] = useState(false);
  const [creationLoading, setCreationLoading] = useState(false);
  const [form, setForm] = useState({ titre: '', dateSeance: '', heureDebut: '', lieu: '', lienReunion: '' });

  const charger = async () => {
    if (!associationActive) return;
    try {
      const [seanceActive, listSeances] = await Promise.all([
        seancesService.seanceEnCours(associationActive.id),
        seancesService.lister(associationActive.id),
      ]);
      setSeanceEnCours(seanceActive);
      setSeances(listSeances);
      if (seanceActive) {
        const pres = await seancesService.presences(seanceActive.id);
        setPresences(pres);
      }
    } catch {
      setErreur('Impossible de charger les séances.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { charger(); }, [associationActive]);

  const handleOuvrir = async (e) => {
    e.preventDefault();
    setCreationLoading(true);
    try {
      await seancesService.ouvrir(associationActive.id, form);
      await charger();
      setShowFormulaire(false);
      setForm({ titre: '', dateSeance: '', heureDebut: '', lieu: '', lienReunion: '' });
    } catch (err) {
      setErreur(err.response?.data?.message || "Impossible d'ouvrir la séance.");
    } finally {
      setCreationLoading(false);
    }
  };

  const handlePresence = async (seanceId, membreId, statutPresence) => {
    try {
      await seancesService.enregistrerPresence(seanceId, membreId, { statutPresence });
      const pres = await seancesService.presences(seanceId);
      setPresences(pres);
    } catch (err) {
      setErreur(err.response?.data?.message || 'Erreur lors de l\'enregistrement.');
    }
  };

  const handleCloturer = async () => {
    if (!window.confirm('Clôturer cette séance ?')) return;
    try {
      await seancesService.cloturer(seanceEnCours.id, {});
      await charger();
    } catch (err) {
      setErreur(err.response?.data?.message || 'Impossible de clôturer.');
    }
  };

  if (loading) return <div className="flex items-center justify-center min-h-screen"><p className="text-ink-light">Chargement...</p></div>;

  return (
    <div className="px-6 py-8 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink">Séances</h1>
          <p className="text-sm text-ink-light mt-1">Gestion des réunions et présences</p>
        </div>
        <div className="flex gap-2">
          {!seanceEnCours && (
            <Button onClick={() => setShowFormulaire(!showFormulaire)}>
              {showFormulaire ? 'Annuler' : 'Ouvrir une séance'}
            </Button>
          )}
          {seanceEnCours && (
            <Button variant="danger" onClick={handleCloturer}>Clôturer la séance</Button>
          )}
        </div>
      </div>

      {erreur && <div className="mb-5 px-4 py-3 rounded-lg bg-danger-50 border border-danger-200 text-danger-700 text-sm">{erreur}</div>}

      {/* Formulaire ouverture */}
      {showFormulaire && (
        <Card className="mb-6">
          <h2 className="font-semibold text-ink mb-4">Nouvelle séance</h2>
          <form onSubmit={handleOuvrir} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="text-sm font-medium text-ink block mb-1">Titre</label>
              <input className="w-full rounded-lg border border-border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-800"
                value={form.titre} onChange={e => setForm({...form, titre:e.target.value})}
                placeholder="Réunion mensuelle de juin" required />
            </div>
            <div>
              <label className="text-sm font-medium text-ink block mb-1">Date</label>
              <input type="date" className="w-full rounded-lg border border-border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-800"
                value={form.dateSeance} onChange={e => setForm({...form, dateSeance:e.target.value})} required />
            </div>
            <div>
              <label className="text-sm font-medium text-ink block mb-1">Heure de début</label>
              <input type="time" className="w-full rounded-lg border border-border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-800"
                value={form.heureDebut} onChange={e => setForm({...form, heureDebut:e.target.value})} />
            </div>
            <div>
              <label className="text-sm font-medium text-ink block mb-1">Lieu</label>
              <input className="w-full rounded-lg border border-border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-800"
                value={form.lieu} onChange={e => setForm({...form, lieu:e.target.value})}
                placeholder="Bafoussam Centre" />
            </div>
            <div>
              <label className="text-sm font-medium text-ink block mb-1">
                🎥 Lien Google Meet (optionnel)
              </label>
              <input className="w-full rounded-lg border border-border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-800"
                value={form.lienReunion} onChange={e => setForm({...form, lienReunion:e.target.value})}
                placeholder="https://meet.google.com/xxx-xxxx-xxx" />
            </div>
            <div className="sm:col-span-2">
              <Button type="submit" loading={creationLoading}>Ouvrir la séance</Button>
            </div>
          </form>
        </Card>
      )}

      {/* Séance en cours */}
      {seanceEnCours && (
        <Card className="mb-6 border-primary-300">
          <div className="flex items-start justify-between mb-4 flex-wrap gap-3">
            <div>
              <h2 className="font-semibold text-ink">{seanceEnCours.titre}</h2>
              <p className="text-xs text-ink-light mt-0.5">
                {new Date(seanceEnCours.date_seance).toLocaleDateString('fr-FR', { day:'numeric', month:'long' })}
                {seanceEnCours.lieu && ` · ${seanceEnCours.lieu}`}
              </p>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              {/* Bouton Google Meet si lien présent */}
              {seanceEnCours.lien_reunion && (
                <a href={seanceEnCours.lien_reunion} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-2 px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-semibold hover:bg-emerald-700">
                  🎥 Rejoindre Google Meet
                </a>
              )}
              <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700">En cours</span>
            </div>
          </div>

          <p className="text-sm font-semibold text-ink mb-3">
            Appel des présences
            <span className="ml-2 text-xs font-normal text-ink-light">
              {presences.filter(p => p.statut_presence === 'present').length} présents sur {presences.length}
            </span>
          </p>

          <div className="flex flex-col gap-2">
            {presences.map((p) => (
              <div key={p.id} className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg border border-border">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-8 h-8 rounded-full bg-primary-100 text-primary-800 flex items-center justify-center text-xs font-bold shrink-0">
                    {p.nom?.[0]}{p.prenom?.[0]}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-ink">{p.nom} {p.prenom}</p>
                    <p className="text-xs text-ink-light capitalize">{p.role}</p>
                  </div>
                </div>
                <div className="flex gap-1.5 shrink-0">
                  {STATUTS_PRESENCE.map((s) => (
                    <button key={s.valeur}
                      onClick={() => handlePresence(seanceEnCours.id, p.membre_id, s.valeur)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-opacity ${
                        p.statut_presence === s.valeur ? s.classe : 'bg-background border border-border text-ink-light hover:bg-slate-100'
                      }`}>
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Historique */}
      <h2 className="text-base font-semibold text-ink mb-3">Historique des séances</h2>
      {seances.length === 0 ? (
        <Card className="text-center py-10"><p className="text-ink-light text-sm">Aucune séance enregistrée.</p></Card>
      ) : (
        <div className="flex flex-col gap-2">
          {seances.map((s) => (
            <Card key={s.id} className="flex items-center justify-between gap-3 py-3 flex-wrap">
              <div>
                <p className="font-medium text-ink text-sm">{s.titre}</p>
                <p className="text-xs text-ink-light">
                  {new Date(s.date_seance).toLocaleDateString('fr-FR', { day:'numeric', month:'long', year:'numeric' })}
                  {s.lieu && ` · ${s.lieu}`}
                  {` · ${s.nb_presents}/${s.nb_membres} présents`}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {s.lien_reunion && (
                  <a href={s.lien_reunion} target="_blank" rel="noopener noreferrer"
                    className="px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded-lg text-xs font-semibold">
                    🎥 Meet
                  </a>
                )}
                <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                  s.statut === 'en_cours' ? 'bg-amber-50 text-amber-700' :
                  s.statut === 'terminee' ? 'bg-primary-50 text-primary-800' :
                  'bg-slate-100 text-ink-light'
                }`}>
                  {s.statut === 'en_cours' ? 'En cours' : s.statut === 'terminee' ? 'Terminée' : s.statut}
                </span>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default Seances;