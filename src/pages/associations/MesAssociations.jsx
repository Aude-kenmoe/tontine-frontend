import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import associationsService from '../../api/associationsService';
import Card from '../../components/ui/Card';

const LIBELLES_ROLE = {
  president:   'Président',
  tresorier:   'Trésorier',
  secretaire:  'Secrétaire',
  commissaire: 'Commissaire',
  membre:      'Membre',
};

const COULEURS_ROLE = {
  president:   'bg-primary-100 text-primary-800',
  tresorier:   'bg-emerald-100 text-emerald-700',
  secretaire:  'bg-amber-100 text-amber-700',
  commissaire: 'bg-slate-100 text-ink',
  membre:      'bg-slate-100 text-ink',
};

const CAISSES_CONFIG = {
  rotative: { label: 'Tontine',  couleur: 'text-primary-800' },
  epargne:  { label: 'Épargne',  couleur: 'text-emerald-700' },
  secours:  { label: 'Secours',  couleur: 'text-amber-700' },
  amendes:  { label: 'Amendes',  couleur: 'text-danger-600' },
};

const CarteAssociation = ({ association, estActive, onActiver }) => {
  const [details, setDetails] = useState(null);
  const [caisses, setCaisses] = useState([]);
  const [etendu, setEtendu]   = useState(false);

  const chargerDetails = async () => {
    if (details) { setEtendu(!etendu); return; }
    try {
      const [det, caissesData] = await Promise.all([
        associationsService.details(association.id),
        associationsService.caisses(association.id),
      ]);
      setDetails(det);
      setCaisses(caissesData);
      setEtendu(true);
    } catch {}
  };

  return (
    <Card className={`transition-all ${estActive ? 'border-primary-800 border-2' : ''}`}>
      {/* En-tête de la carte */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-12 h-12 rounded-xl bg-primary-100 text-primary-800 flex items-center justify-center text-lg font-bold shrink-0">
            {association.nom[0]}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-semibold text-ink truncate">{association.nom}</h3>
              {estActive && (
                <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-primary-800 text-white">Active</span>
              )}
            </div>
            <p className="text-xs text-ink-light mt-0.5">
              {association.ville && `${association.ville} · `}
              {association.nombre_membres} membre{association.nombre_membres > 1 ? 's' : ''}
            </p>
            <span className={`inline-flex mt-1 px-2 py-0.5 rounded-full text-xs font-semibold ${COULEURS_ROLE[association.mon_role] || 'bg-slate-100 text-ink'}`}>
              {LIBELLES_ROLE[association.mon_role] || association.mon_role}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-2 shrink-0">
          {!estActive && (
            <button
              onClick={onActiver}
              className="px-3 py-1.5 bg-primary-800 text-white rounded-lg text-xs font-semibold"
            >
              Activer
            </button>
          )}
          <button
            onClick={chargerDetails}
            className="px-3 py-1.5 border border-border rounded-lg text-xs font-medium text-ink hover:bg-background"
          >
            {etendu ? 'Réduire' : 'Voir détails'}
          </button>
        </div>
      </div>

      {/* Code d'invitation */}
      <div className="mt-3 flex items-center gap-2">
        <p className="text-xs text-ink-light">Code d'invitation :</p>
        <code className="text-xs font-mono font-bold text-primary-800 bg-primary-50 px-2 py-0.5 rounded">
          {association.code_invitation}
        </code>
        <button
          onClick={() => navigator.clipboard.writeText(association.code_invitation)}
          className="text-xs text-ink-light hover:text-primary-800"
          title="Copier"
        >
          📋
        </button>
      </div>

      {/* Détails étendus */}
      {etendu && details && (
        <div className="mt-4 pt-4 border-t border-border">
          {/* 4 Caisses */}
          <p className="text-xs font-semibold text-ink mb-2">Soldes des caisses</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
            {caisses.map((c) => {
              const config = CAISSES_CONFIG[c.type_caisse] || {};
              return (
                <div key={c.type_caisse} className="bg-background rounded-lg px-3 py-2 text-center">
                  <p className="text-xs text-ink-light">{config.label}</p>
                  <p className={`text-sm font-bold ${config.couleur}`}>
                    {Number(c.solde_actuel).toLocaleString('fr-FR')} FCFA
                  </p>
                </div>
              );
            })}
          </div>

          {/* Règlement */}
          {details.reglement && (
            <>
              <p className="text-xs font-semibold text-ink mb-2">Règlement intérieur</p>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { label: 'Cotisation secours', valeur: `${Number(details.reglement.montant_secours_mensuel).toLocaleString('fr-FR')} FCFA/mois` },
                  { label: 'Taux intérêt', valeur: `${details.reglement.taux_interet_mensuel}%/mois` },
                  { label: 'Pénalité retard', valeur: `${Number(details.reglement.penalite_retard_par_jour).toLocaleString('fr-FR')} FCFA/jour` },
                  { label: 'Droits d\'entrée', valeur: `${Number(details.reglement.montant_droit_entree).toLocaleString('fr-FR')} FCFA` },
                ].map((item) => (
                  <div key={item.label} className="bg-background rounded-lg px-3 py-2">
                    <p className="text-xs text-ink-light">{item.label}</p>
                    <p className="text-sm font-semibold text-ink">{item.valeur}</p>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </Card>
  );
};

const MesAssociations = () => {
  const { associations, associationActive, changerAssociation } = useAuth();
  const navigate = useNavigate();

  if (associations.length === 0) {
    return (
      <div className="px-6 py-8 max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold text-ink mb-6">Mes associations</h1>
        <Card className="text-center py-12">
          <p className="text-ink-light text-sm mb-4">Vous ne faites partie d'aucune association.</p>
          <button
            onClick={() => navigate('/creer-association')}
            className="px-4 py-2.5 bg-primary-800 text-white rounded-lg text-sm font-semibold"
          >
            Créer une association
          </button>
        </Card>
      </div>
    );
  }

  return (
    <div className="px-6 py-8 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink">Mes associations</h1>
          <p className="text-sm text-ink-light mt-1">
            {associations.length} association{associations.length > 1 ? 's' : ''} — chaque association est indépendante et confidentielle
          </p>
        </div>
        <button
          onClick={() => navigate('/creer-association')}
          className="px-4 py-2.5 bg-primary-800 text-white rounded-lg text-sm font-semibold"
        >
          + Créer une nouvelle
        </button>
      </div>

      {/* Bandeau informatif */}
      <div className="mb-5 px-4 py-3 rounded-lg bg-primary-50 border border-primary-200 text-primary-800 text-sm">
        🔒 Chaque association est hermétiquement isolée. Les membres d'une association ne peuvent jamais voir les données d'une autre.
      </div>

      <div className="flex flex-col gap-4">
        {associations.map((assoc) => (
          <CarteAssociation
            key={assoc.id}
            association={assoc}
            estActive={associationActive?.id === assoc.id}
            onActiver={() => changerAssociation(assoc)}
          />
        ))}
      </div>
    </div>
  );
};

export default MesAssociations;