import { useState, useEffect } from 'react';
import associationsService from '../../api/associationsService';
import tontinesService from '../../api/tontinesService';
import cotisationsService from '../../api/cotisationsService';
import Card from '../../components/ui/Card';

const LIBELLES_STATUT_COTIS = {
  en_attente: { label: 'En attente', classe: 'bg-slate-100 text-ink-light' },
  partiel:    { label: 'Partiel',    classe: 'bg-amber-50 text-amber-700' },
  paye:       { label: 'Payé',       classe: 'bg-primary-50 text-primary-800' },
  en_retard:  { label: 'En retard',  classe: 'bg-danger-50 text-danger-700' },
  valide:     { label: 'Validé',     classe: 'bg-primary-100 text-primary-900' },
};

const Cotisations = () => {
  const [monRole, setMonRole] = useState(null);
  const [tontines, setTontines] = useState([]);
  const [tontineSelectionnee, setTontineSelectionnee] = useState(null);
  const [tours, setTours] = useState([]);
  const [tourSelectionne, setTourSelectionne] = useState(null);
  const [cotisationsList, setCotisationsList] = useState([]);
  const [mesCotisations, setMesCotisations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [erreur, setErreur] = useState('');
  const [succes, setSucces] = useState('');
  const [actionEnCours, setActionEnCours] = useState(null);

  const estBureau = ['president', 'tresorier'].includes(monRole);

  // Charge le rôle, et selon le rôle, soit les tontines (bureau) soit
  // directement l'historique personnel (membre simple).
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
        setMonRole(assoc.mon_role);

        const estDuBureau = ['president', 'tresorier'].includes(assoc.mon_role);

        if (estDuBureau) {
          const saisonSauvegardee = localStorage.getItem(`saisonId_${assoc.id}`);
          if (saisonSauvegardee) {
            const data = await tontinesService.listerTontines(parseInt(saisonSauvegardee));
            setTontines(data);
          }
        } else {
          const data = await cotisationsService.mesCotisations();
          setMesCotisations(data);
        }
      } catch {
        setErreur('Impossible de charger les données.');
      } finally {
        setLoading(false);
      }
    };
    charger();
  }, []);

  // Quand le bureau sélectionne une tontine, on charge son calendrier
  // de tours pour qu'il choisisse lequel consulter.
  const handleSelectionnerTontine = async (tontine) => {
    setTontineSelectionnee(tontine);
    setTourSelectionne(null);
    setCotisationsList([]);
    try {
      const data = await tontinesService.consulterCalendrier(tontine.id);
      setTours(data);
    } catch {
      setErreur('Impossible de charger le calendrier de cette tontine.');
    }
  };

  // Quand le bureau sélectionne un tour précis, on charge les
  // cotisations attendues/payées pour ce tour.
  const handleSelectionnerTour = async (tour) => {
    setTourSelectionne(tour);
    setErreur('');
    try {
      const data = await cotisationsService.parTour(tour.id);
      setCotisationsList(data);
    } catch {
      setErreur('Impossible de charger les cotisations de ce tour.');
    }
  };

  const handleValider = async (cotisationId) => {
    setActionEnCours(cotisationId);
    setErreur('');
    setSucces('');
    try {
      await cotisationsService.valider(cotisationId);
      setSucces('Cotisation validée.');
      const data = await cotisationsService.parTour(tourSelectionne.id);
      setCotisationsList(data);
    } catch (err) {
      setErreur(err.response?.data?.message || 'Impossible de valider cette cotisation.');
    } finally {
      setActionEnCours(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-ink-light">Chargement...</p>
      </div>
    );
  }

  // ─── Vue Membre simple : historique personnel uniquement ────────
  if (!estBureau) {
    return (
      <div className="px-6 py-8 max-w-3xl mx-auto">
        <h1 className="text-2xl font-bold text-ink mb-1">Mes cotisations</h1>
        <p className="text-sm text-ink-light mb-6">Historique de vos paiements de tontine.</p>

        {erreur && (
          <div className="mb-5 px-4 py-3 rounded-lg bg-danger-50 border border-danger-200 text-danger-700 text-sm">
            {erreur}
          </div>
        )}

        {mesCotisations.length === 0 ? (
          <Card className="text-center py-12">
            <p className="text-ink-light">Aucune cotisation enregistrée pour l'instant.</p>
          </Card>
        ) : (
          <div className="flex flex-col gap-2">
            {mesCotisations.map((c) => (
              <CarteMaCotisation key={c.id} c={c} />
            ))}
          </div>
        )}
      </div>
    );
  }

  // ─── Vue Bureau : sélection tontine → tour → cotisations ────────
  return (
    <div className="px-6 py-8 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-ink mb-1">Cotisations</h1>
      <p className="text-sm text-ink-light mb-6">Suivi des paiements par tontine et par tour.</p>

      {erreur && (
        <div className="mb-5 px-4 py-3 rounded-lg bg-danger-50 border border-danger-200 text-danger-700 text-sm">
          {erreur}
        </div>
      )}
      {succes && (
        <div className="mb-5 px-4 py-3 rounded-lg bg-primary-50 border border-primary-200 text-primary-800 text-sm">
          {succes}
        </div>
      )}

      {tontines.length === 0 ? (
        <Card className="text-center py-12">
          <p className="text-ink-light">Aucune tontine disponible. Créez-en une depuis la page Tontines.</p>
        </Card>
      ) : (
        <>
          {/* Sélecteur de tontine */}
          <Card className="mb-5">
            <p className="text-sm font-medium text-ink mb-3">Choisir une tontine</p>
            <div className="flex flex-wrap gap-2">
              {tontines.map((t) => (
                <button
                  key={t.id}
                  onClick={() => handleSelectionnerTontine(t)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    tontineSelectionnee?.id === t.id
                      ? 'bg-primary-800 text-white'
                      : 'bg-background border border-border text-ink hover:bg-slate-100'
                  }`}
                >
                  {t.nom}
                </button>
              ))}
            </div>
          </Card>

          {/* Sélecteur de tour — visible une fois une tontine choisie */}
          {tontineSelectionnee && (
            <Card className="mb-5">
              <p className="text-sm font-medium text-ink mb-3">Choisir un tour</p>
              {tours.length === 0 ? (
                <p className="text-sm text-ink-light">Le calendrier de cette tontine n'a pas encore été généré.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {tours.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => handleSelectionnerTour(t)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                        tourSelectionne?.id === t.id
                          ? 'bg-primary-800 text-white'
                          : 'bg-background border border-border text-ink hover:bg-slate-100'
                      }`}
                    >
                      Tour {t.numero_tour}
                    </button>
                  ))}
                </div>
              )}
            </Card>
          )}

          {/* Liste des cotisations du tour sélectionné */}
          {tourSelectionne && (
            <Card>
              <p className="text-sm font-medium text-ink mb-4">
                Cotisations — Tour {tourSelectionne.numero_tour}
              </p>
              {cotisationsList.length === 0 ? (
                <p className="text-sm text-ink-light text-center py-6">Aucune cotisation enregistrée pour ce tour.</p>
              ) : (
                <div className="flex flex-col gap-2">
                  {cotisationsList.map((c) => (
                    <LigneCotisation
                      key={c.id}
                      c={c}
                      enChargement={actionEnCours === c.id}
                      onValider={() => handleValider(c.id)}
                    />
                  ))}
                </div>
              )}
            </Card>
          )}
        </>
      )}
    </div>
  );
};

// ─── Ligne d'une cotisation côté bureau, avec bouton Valider ─────
const LigneCotisation = ({ c, enChargement, onValider }) => {
  const statutInfo = LIBELLES_STATUT_COTIS[c.statut] ?? LIBELLES_STATUT_COTIS.en_attente;
  const initiales = `${c.nom?.[0] ?? ''}${c.prenom?.[0] ?? ''}`.toUpperCase();
  const peutValider = c.statut === 'paye' || c.statut === 'partiel';

  return (
    <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-lg border border-border">
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-9 h-9 rounded-full bg-primary-100 text-primary-800 flex items-center justify-center text-xs font-bold shrink-0">
          {initiales}
        </div>
        <div className="min-w-0">
          <p className="font-medium text-ink truncate">{c.nom} {c.prenom}</p>
          <p className="text-xs text-ink-light">
            {Number(c.montant_paye).toLocaleString('fr-FR')} / {Number(c.montant_du).toLocaleString('fr-FR')} FCFA
            {Number(c.penalite) > 0 && ` · pénalité ${Number(c.penalite).toLocaleString('fr-FR')} FCFA`}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold ${statutInfo.classe}`}>
          {statutInfo.label}
        </span>
        {peutValider && (
          <button
            onClick={onValider}
            disabled={enChargement}
            className="px-3 py-1.5 text-xs font-semibold text-primary-800 hover:bg-primary-50 rounded-lg disabled:opacity-50"
          >
            {enChargement ? '...' : 'Valider'}
          </button>
        )}
      </div>
    </div>
  );
};

// ─── Carte d'une cotisation côté membre — lecture seule ──────────
const CarteMaCotisation = ({ c }) => {
  const statutInfo = LIBELLES_STATUT_COTIS[c.statut] ?? LIBELLES_STATUT_COTIS.en_attente;

  return (
    <Card className="flex items-center justify-between gap-3">
      <div>
        <p className="font-medium text-ink">{c.tontine_nom} — Tour {c.numero_tour}</p>
        <p className="text-xs text-ink-light mt-0.5">
          {Number(c.montant_paye).toLocaleString('fr-FR')} / {Number(c.montant_du).toLocaleString('fr-FR')} FCFA
          {c.recu_numero && ` · Reçu ${c.recu_numero}`}
        </p>
      </div>
      <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold shrink-0 ${statutInfo.classe}`}>
        {statutInfo.label}
      </span>
    </Card>
  );
};

export default Cotisations;