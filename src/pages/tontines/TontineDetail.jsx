import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import associationsService from '../../api/associationsService';
import tontinesService from '../../api/tontinesService';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';

const LIBELLES_STATUT_TOUR = {
  planifie: { label: 'Planifié', classe: 'bg-slate-100 text-ink-light' },
  en_cours: { label: 'En cours', classe: 'bg-amber-50 text-amber-700' },
  effectue: { label: 'Effectué', classe: 'bg-primary-50 text-primary-800' },
};

const TontineDetail = () => {
  const { tontineId } = useParams();

  const [monRole, setMonRole] = useState(null);
  const [membresAssociation, setMembresAssociation] = useState([]);
  const [calendrier, setCalendrier] = useState([]);
  const [loading, setLoading] = useState(true);
  const [erreur, setErreur] = useState('');
  const [succes, setSucces] = useState('');

  // États pour l'ajout de participant — recherche textuelle + sélection,
  // plutôt qu'un simple menu déroulant qui devient inutilisable si la
  // liste de membres est longue ou s'ils ne savent pas l'orthographe exact.
  const [rechercheMembre, setRechercheMembre] = useState('');
  const [membreSelectionne, setMembreSelectionne] = useState(null);
  const [ajoutLoading, setAjoutLoading] = useState(false);

  // États pour la génération du calendrier
  const [dateDebut, setDateDebut] = useState('');
  const [generationLoading, setGenerationLoading] = useState(false);

  const estBureau = ['president', 'tresorier'].includes(monRole);
  // Le calendrier existe déjà dès qu'au moins un tour a été généré.
  const calendrierExiste = calendrier.length > 0;

  // Charge le rôle du membre connecté, la liste des membres de
  // l'association (pour le formulaire d'ajout), puis tente de
  // récupérer un calendrier déjà existant pour cette tontine.
  useEffect(() => {
    const charger = async () => {
      try {
        const mesAssociations = await associationsService.mesAssociations();
        if (mesAssociations.length > 0) {
          const assoc = mesAssociations[0];
          setMonRole(assoc.mon_role);
          const membres = await associationsService.listerMembres(assoc.id);
          setMembresAssociation(membres.filter((m) => m.statut === 'actif'));
        }

        try {
          const data = await tontinesService.consulterCalendrier(tontineId);
          setCalendrier(data);
        } catch {
          // Pas encore de calendrier généré — état normal, pas une erreur à afficher.
          setCalendrier([]);
        }
      } catch {
        setErreur('Impossible de charger les données de la tontine.');
      } finally {
        setLoading(false);
      }
    };
    charger();
  }, [tontineId]);

  const handleAjouterParticipant = async (e) => {
    e.preventDefault();
    if (!membreSelectionne) return;
    setAjoutLoading(true);
    setErreur('');
    setSucces('');
    try {
      await tontinesService.ajouterParticipant(tontineId, membreSelectionne.id);
      setSucces(`${membreSelectionne.nom} ${membreSelectionne.prenom} a été ajouté(e) à la tontine.`);
      setMembreSelectionne(null);
      setRechercheMembre('');
    } catch (err) {
      setErreur(err.response?.data?.message || 'Impossible d\'ajouter ce participant.');
    } finally {
      setAjoutLoading(false);
    }
  };

  const handleGenererCalendrier = async (e) => {
    e.preventDefault();
    setGenerationLoading(true);
    setErreur('');
    setSucces('');
    try {
      await tontinesService.genererCalendrier(tontineId, dateDebut);
      const data = await tontinesService.consulterCalendrier(tontineId);
      setCalendrier(data);
      setSucces('Calendrier généré avec succès.');
    } catch (err) {
      setErreur(err.response?.data?.message || 'Impossible de générer le calendrier.');
    } finally {
      setGenerationLoading(false);
    }
  };

  const handleCloturerTour = async (tourId) => {
    if (!window.confirm('Marquer ce tour comme effectué ? Le bénéficiaire est confirmé avoir reçu la somme.')) return;
    setErreur('');
    try {
      await tontinesService.cloturerTour(tourId);
      const data = await tontinesService.consulterCalendrier(tontineId);
      setCalendrier(data);
    } catch (err) {
      setErreur(err.response?.data?.message || 'Impossible de clôturer ce tour.');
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
    <div className="px-6 py-8 max-w-4xl mx-auto">

      <Link to="/tontines" className="text-sm text-primary-800 font-medium hover:underline mb-4 inline-block">
        ← Retour aux tontines
      </Link>

      <h1 className="text-2xl font-bold text-ink mb-6">Détail de la tontine</h1>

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

      {/* ───────── Bloc Participants — visible uniquement avant génération du calendrier ───────── */}
      {estBureau && !calendrierExiste && (
        <Card className="mb-6">
          <h2 className="font-semibold text-ink mb-1">Ajouter des participants</h2>
          <p className="text-sm text-ink-light mb-4">
            Ajoutez tous les membres concernés avant de générer le calendrier des tours.
          </p>
          <RechercheMembre
            membres={membresAssociation}
            rechercheMembre={rechercheMembre}
            setRechercheMembre={setRechercheMembre}
            membreSelectionne={membreSelectionne}
            setMembreSelectionne={setMembreSelectionne}
          />
          <form onSubmit={handleAjouterParticipant} className="mt-3">
            <Button type="submit" loading={ajoutLoading} disabled={!membreSelectionne}>
              Ajouter {membreSelectionne ? `${membreSelectionne.nom} ${membreSelectionne.prenom}` : 'à la tontine'}
            </Button>
          </form>
        </Card>
      )}

      {/* ───────── Bloc Génération du calendrier ───────── */}
      {estBureau && !calendrierExiste && (
        <Card className="mb-6">
          <h2 className="font-semibold text-ink mb-1">Générer le calendrier</h2>
          <p className="text-sm text-ink-light mb-4">
            Le tirage au sort détermine l'ordre de passage de chaque membre.
            Cette action ne peut être faite qu'une seule fois.
          </p>
          <form onSubmit={handleGenererCalendrier} className="flex flex-col sm:flex-row gap-3">
            <input
              type="date"
              value={dateDebut}
              onChange={(e) => setDateDebut(e.target.value)}
              className="flex-1 rounded-lg border border-border bg-white px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary-800"
              required
            />
            <Button type="submit" loading={generationLoading}>Générer le calendrier</Button>
          </form>
        </Card>
      )}

      {/* ───────── Calendrier des tours ───────── */}
      <Card>
        <h2 className="font-semibold text-ink mb-4">
          Calendrier des tours {calendrierExiste && `(${calendrier.length})`}
        </h2>

        {!calendrierExiste ? (
          <p className="text-ink-light text-sm text-center py-8">
            Le calendrier n'a pas encore été généré.
          </p>
        ) : (
          <div className="flex flex-col gap-2">
            {calendrier.map((tour) => (
              <LigneTour
                key={tour.id}
                tour={tour}
                estBureau={estBureau}
                onCloturer={() => handleCloturerTour(tour.id)}
              />
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};

// ─── Une ligne du calendrier représentant un tour et son bénéficiaire ──
const LigneTour = ({ tour, estBureau, onCloturer }) => {
  const statutInfo = LIBELLES_STATUT_TOUR[tour.statut] ?? LIBELLES_STATUT_TOUR.planifie;
  const dateFormatee = new Date(tour.date_prevue).toLocaleDateString('fr-FR', {
    day: 'numeric', month: 'long', year: 'numeric',
  });

  return (
    <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-lg border border-border">
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-8 h-8 rounded-full bg-primary-100 text-primary-800 flex items-center justify-center text-xs font-bold shrink-0">
          {tour.numero_tour}
        </div>
        <div className="min-w-0">
          <p className="font-medium text-ink truncate">{tour.nom} {tour.prenom}</p>
          <p className="text-xs text-ink-light">{dateFormatee} — {Number(tour.montant).toLocaleString('fr-FR')} FCFA</p>
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold ${statutInfo.classe}`}>
          {statutInfo.label}
        </span>
        {estBureau && tour.statut !== 'effectue' && (
          <button
            onClick={onCloturer}
            className="px-3 py-1.5 text-xs font-semibold text-primary-800 hover:bg-primary-50 rounded-lg"
          >
            Clôturer
          </button>
        )}
      </div>
    </div>
  );
};

// ─── Champ de recherche avec suggestions — remplace le simple menu
// déroulant. Tape un nom, les membres actifs correspondants
// apparaissent en liste cliquable. Si rien ne correspond, un message
// explique que la personne doit d'abord rejoindre l'association via
// le code d'invitation (visible sur le tableau de bord).
const RechercheMembre = ({ membres, rechercheMembre, setRechercheMembre, membreSelectionne, setMembreSelectionne }) => {
  const texteRecherche = rechercheMembre.trim().toLowerCase();

  const resultats = texteRecherche
    ? membres.filter((m) =>
        `${m.nom} ${m.prenom}`.toLowerCase().includes(texteRecherche)
      )
    : [];

  const handleChange = (e) => {
    setRechercheMembre(e.target.value);
    setMembreSelectionne(null); // toute nouvelle frappe invalide la sélection précédente
  };

  return (
    <div className="relative">
      <input
        type="text"
        value={membreSelectionne ? `${membreSelectionne.nom} ${membreSelectionne.prenom}` : rechercheMembre}
        onChange={handleChange}
        placeholder="Tapez le nom du membre..."
        className="w-full rounded-lg border border-border bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-800"
      />

      {/* Liste de suggestions — affichée uniquement pendant la frappe,
          tant qu'aucun membre n'est encore sélectionné. */}
      {texteRecherche && !membreSelectionne && (
        <div className="absolute z-10 w-full mt-1 bg-white border border-border rounded-lg shadow-lg max-h-48 overflow-y-auto">
          {resultats.length > 0 ? (
            resultats.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setMembreSelectionne(m);
                  setRechercheMembre('');
                }}
                className="w-full px-4 py-2.5 text-sm text-left text-ink hover:bg-background"
              >
                {m.nom} {m.prenom}
                <span className="text-ink-light text-xs ml-2">{m.numero_membre}</span>
              </button>
            ))
          ) : (
            <div className="px-4 py-3 text-sm text-ink-light">
              Aucun membre ne correspond. La personne doit d'abord rejoindre
              l'association avec le code d'invitation, visible sur le{' '}
              <Link to="/tableau-de-bord" className="text-primary-800 font-medium hover:underline">
                tableau de bord
              </Link>.
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default TontineDetail;