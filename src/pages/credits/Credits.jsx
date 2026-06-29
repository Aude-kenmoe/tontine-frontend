import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import creditsService from '../../api/creditsService';
import associationsService from '../../api/associationsService';
import Card from '../../components/ui/Card';

const STATUTS = {
  en_attente: { label: 'En attente', classe: 'bg-amber-50 text-amber-700' },
  accordee:   { label: 'Accordé',   classe: 'bg-primary-50 text-primary-800' },
  en_cours:   { label: 'En cours',  classe: 'bg-primary-50 text-primary-800' },
  refusee:    { label: 'Refusé',    classe: 'bg-danger-50 text-danger-700' },
  soldee:     { label: 'Soldé',     classe: 'bg-slate-100 text-ink-light' },
};

const Credits = () => {
  const { associationActive } = useAuth();

  const [credits, setCredits]           = useState([]);
  const [creditSelectionne, setCreditS] = useState(null);
  const [echeances, setEcheances]       = useState([]);
  const [loading, setLoading]           = useState(true);
  const [erreur, setErreur]             = useState('');
  const [succes, setSucces]             = useState('');
  const [montantAccorde, setMontantAccorde] = useState('');
  const [actionEnCours, setActionEnCours]   = useState(null);

  const estBureau = ['president', 'tresorier'].includes(associationActive?.mon_role);

  const charger = async () => {
    if (!associationActive) return;
    try {
      // Récupérer tous les crédits via la saison active
      const saison = await associationsService.saisonActive(associationActive.id);
      // Lister tous les crédits de l'association via le service
      const data = await creditsService.mesCredits();
      setCredits(data);
    } catch {
      setErreur('Impossible de charger les crédits.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { charger(); }, [associationActive]);

  const handleVoirEcheances = async (creditId) => {
    if (creditSelectionne === creditId) {
      setCreditS(null); setEcheances([]);
      return;
    }
    try {
      const data = await creditsService.echeances(creditId);
      setEcheances(data);
      setCreditS(creditId);
    } catch {
      setErreur('Impossible de charger les échéances.');
    }
  };

  const handleApprouver = async (creditId) => {
    if (!montantAccorde) { setErreur('Saisissez le montant accordé.'); return; }
    setActionEnCours(creditId); setErreur(''); setSucces('');
    try {
      await creditsService.approuver(creditId, { montantAccorde: parseFloat(montantAccorde) });
      setSucces('Crédit approuvé et échéances générées.');
      setMontantAccorde('');
      await charger();
    } catch (err) {
      setErreur(err.response?.data?.message || 'Impossible d\'approuver.');
    } finally {
      setActionEnCours(null);
    }
  };

  if (loading) return <div className="flex items-center justify-center min-h-screen"><p className="text-ink-light">Chargement...</p></div>;

  return (
    <div className="px-6 py-8 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-ink mb-1">Crédits</h1>
      <p className="text-sm text-ink-light mb-6">Suivi des demandes et remboursements</p>

      {erreur && <div className="mb-5 px-4 py-3 rounded-lg bg-danger-50 border border-danger-200 text-danger-700 text-sm">{erreur}</div>}
      {succes && <div className="mb-5 px-4 py-3 rounded-lg bg-primary-50 border border-primary-200 text-primary-800 text-sm">{succes}</div>}

      {credits.length === 0 ? (
        <Card className="text-center py-12"><p className="text-ink-light text-sm">Aucune demande de crédit.</p></Card>
      ) : (
        <div className="flex flex-col gap-4">
          {credits.map((c) => {
            const statutInfo = STATUTS[c.statut] ?? STATUTS.en_attente;
            return (
              <Card key={c.id}>
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-semibold text-ink">
                        {Number(c.montant_demande).toLocaleString('fr-FR')} FCFA
                      </p>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${statutInfo.classe}`}>{statutInfo.label}</span>
                    </div>
                    {c.objet_credit && <p className="text-xs text-ink-light mb-1">Objet : {c.objet_credit}</p>}
                    <p className="text-xs text-ink-light">
                      {c.duree_mois} mois · {c.taux_interet}%/mois · {c.type_remboursement === 'interet_simple' ? 'Intérêt simple' : 'Amortissement'}
                    </p>
                    <p className="text-xs text-ink-light mt-1">
                      Échéances : {c.echeances_payees}/{c.total_echeances} payées
                    </p>
                  </div>

                  <div className="flex flex-col gap-2 items-end shrink-0">
                    {estBureau && c.statut === 'en_attente' && (
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          placeholder="Montant accordé"
                          value={montantAccorde}
                          onChange={e => setMontantAccorde(e.target.value)}
                          className="w-32 rounded-lg border border-border px-2 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-primary-800"
                        />
                        <button
                          onClick={() => handleApprouver(c.id)}
                          disabled={actionEnCours === c.id}
                          className="px-3 py-1.5 bg-primary-800 text-white rounded-lg text-xs font-semibold disabled:opacity-50"
                        >
                          {actionEnCours === c.id ? '...' : 'Approuver'}
                        </button>
                      </div>
                    )}
                    <button
                      onClick={() => handleVoirEcheances(c.id)}
                      className="text-xs text-primary-800 font-semibold hover:underline"
                    >
                      {creditSelectionne === c.id ? 'Masquer échéances' : 'Voir échéances'}
                    </button>
                  </div>
                </div>

                {/* Échéances */}
                {creditSelectionne === c.id && echeances.length > 0 && (
                  <div className="mt-4 border-t border-border pt-4">
                    <p className="text-xs font-semibold text-ink mb-2">Calendrier de remboursement</p>
                    <div className="flex flex-col gap-1.5">
                      {echeances.map((e) => (
                        <div key={e.id} className="flex items-center justify-between text-xs px-3 py-2 rounded-lg bg-background">
                          <span className="text-ink-light">Échéance {e.numero_echeance} · {new Date(e.date_echeance).toLocaleDateString('fr-FR')}</span>
                          <span className="font-medium text-ink">
                            {Number(parseFloat(e.montant_capital) + parseFloat(e.montant_interet)).toLocaleString('fr-FR')} FCFA
                          </span>
                          <span className={`px-2 py-0.5 rounded-full font-semibold ${
                            e.statut === 'paye' ? 'bg-primary-50 text-primary-800' :
                            e.statut === 'en_retard' ? 'bg-danger-50 text-danger-600' :
                            'bg-slate-100 text-ink-light'
                          }`}>{e.statut === 'paye' ? 'Payé' : e.statut === 'en_retard' ? 'Retard' : 'Prévu'}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Credits;