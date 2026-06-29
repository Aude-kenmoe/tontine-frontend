import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import associationsService from '../../api/associationsService';
import Card from '../../components/ui/Card';

// Formate un montant en FCFA
const fcfa = (montant) => `${Number(montant || 0).toLocaleString('fr-FR')} FCFA`;

// Couleurs des 4 caisses
const CAISSES_CONFIG = {
  rotative: { label: 'Tontine Rotative', couleur: 'text-primary-800', bg: 'bg-primary-50' },
  epargne:  { label: 'Épargne/Banque',   couleur: 'text-emerald-700', bg: 'bg-emerald-50' },
  secours:  { label: 'Caisse Secours',   couleur: 'text-amber-700',   bg: 'bg-amber-50' },
  amendes:  { label: 'Amendes',          couleur: 'text-danger-600',  bg: 'bg-danger-50' },
};

const TableauDeBord = () => {
  const { user, associations, associationActive, changerAssociation } = useAuth();
  const navigate = useNavigate();

  const [details, setDetails]   = useState(null);
  const [caisses, setCaisses]   = useState([]);
  const [demandes, setDemandes] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [erreur, setErreur]     = useState('');

  useEffect(() => {
    if (!associationActive) { setLoading(false); return; }
    const charger = async () => {
      try {
        const [det, caissesData] = await Promise.all([
          associationsService.details(associationActive.id),
          associationsService.caisses(associationActive.id),
        ]);
        setDetails(det);
        setCaisses(caissesData);

        // Charger les demandes d'adhésion si président
        if (associationActive.mon_role === 'president') {
          const dem = await associationsService.demandesEnAttente(associationActive.id);
          setDemandes(dem);
        }
      } catch {
        setErreur('Impossible de charger les données.');
      } finally {
        setLoading(false);
      }
    };
    charger();
  }, [associationActive]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-ink-light">Chargement...</p>
      </div>
    );
  }

  if (associations.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-12">
        <h1 className="text-2xl font-bold text-ink mb-2">Bienvenue, {user?.prenom}</h1>
        <Card className="text-center py-10">
          <p className="text-ink-light mb-4">Vous ne faites partie d'aucune association.</p>
          <button
            onClick={() => navigate('/creer-association')}
            className="px-4 py-2.5 bg-primary-800 text-white rounded-lg font-semibold text-sm"
          >
            Créer une association
          </button>
        </Card>
      </div>
    );
  }

  const estPresident = associationActive?.mon_role === 'president';
  const estBureau = ['president','tresorier'].includes(associationActive?.mon_role);

  return (
    <div className="px-6 py-8 max-w-6xl mx-auto">

      {/* En-tête */}
      <div className="mb-6 flex items-start justify-between flex-wrap gap-3">
        <div>
          <p className="text-sm text-ink-light mb-1">Bonjour, {user?.prenom}</p>
          <h1 className="text-2xl font-bold text-ink">{associationActive?.nom}</h1>
          <p className="text-sm text-ink-light mt-1">
            Code : <span className="font-mono font-bold text-primary-800">
              {details?.code_invitation}
            </span>
            <span className="ml-3 px-2 py-0.5 bg-primary-50 text-primary-800 rounded-full text-xs font-semibold capitalize">
              {associationActive?.mon_role}
            </span>
          </p>
        </div>
        {associations.length > 1 && (
          <select
            value={associationActive?.id}
            onChange={(e) => changerAssociation(associations.find(a => a.id === parseInt(e.target.value)))}
            className="rounded-lg border border-border bg-white px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary-800"
          >
            {associations.map(a => (
              <option key={a.id} value={a.id}>{a.nom}</option>
            ))}
          </select>
        )}
      </div>

      {erreur && (
        <div className="mb-5 px-4 py-3 rounded-lg bg-danger-50 border border-danger-200 text-danger-700 text-sm">{erreur}</div>
      )}

      {/* Alertes demandes d'adhésion */}
      {estPresident && demandes.length > 0 && (
        <div
          className="mb-5 px-4 py-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-sm flex items-center justify-between cursor-pointer"
          onClick={() => navigate('/membres')}
        >
          <span>🔔 {demandes.length} demande{demandes.length > 1 ? 's' : ''} d'adhésion en attente</span>
          <span className="font-semibold">Voir →</span>
        </div>
      )}

      {/* 4 Caisses */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {caisses.map((caisse) => {
          const config = CAISSES_CONFIG[caisse.type_caisse] || {};
          return (
            <Card key={caisse.type_caisse} className={`${config.bg} border-0`}>
              <p className="text-xs font-semibold text-ink-light mb-1">{config.label}</p>
              <p className={`text-xl font-bold ${config.couleur}`}>{fcfa(caisse.solde_actuel)}</p>
            </Card>
          );
        })}
      </div>

      {/* Stats membres */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <Card>
          <p className="text-sm text-ink-light">Membres actifs</p>
          <p className="text-2xl font-bold text-ink">{details?.nombre_membres ?? 0}</p>
        </Card>
        <Card>
          <p className="text-sm text-ink-light">Fréquence</p>
          <p className="text-2xl font-bold text-ink capitalize">{details?.reglement ? 'Mensuelle' : '—'}</p>
        </Card>
        <Card>
          <p className="text-sm text-ink-light">Taux intérêt</p>
          <p className="text-2xl font-bold text-ink">{details?.reglement?.taux_interet_mensuel ?? 5}%/mois</p>
        </Card>
      </div>

      {/* Actions rapides */}
      <Card>
        <p className="text-sm font-semibold text-ink mb-4">Actions rapides</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {estBureau && (
            <button onClick={() => navigate('/seances')} className="px-4 py-3 border border-border rounded-lg text-left hover:bg-slate-50">
              <p className="font-semibold text-sm text-ink">📋 Ouvrir une séance</p>
              <p className="text-xs text-ink-light mt-0.5">Présences + cotisations</p>
            </button>
          )}
          <button onClick={() => navigate('/membres')} className="px-4 py-3 border border-border rounded-lg text-left hover:bg-slate-50">
            <p className="font-semibold text-sm text-ink">👥 Membres</p>
            <p className="text-xs text-ink-light mt-0.5">Liste et rôles</p>
          </button>
          <button onClick={() => navigate('/tontines')} className="px-4 py-3 border border-border rounded-lg text-left hover:bg-slate-50">
            <p className="font-semibold text-sm text-ink">💰 Tontines</p>
            <p className="text-xs text-ink-light mt-0.5">Calendrier et tours</p>
          </button>
          <button onClick={() => navigate('/journal')} className="px-4 py-3 border border-border rounded-lg text-left hover:bg-slate-50">
            <p className="font-semibold text-sm text-ink">📒 Journal de caisse</p>
            <p className="text-xs text-ink-light mt-0.5">Historique transactions</p>
          </button>
        </div>
      </Card>
    </div>
  );
};

export default TableauDeBord;