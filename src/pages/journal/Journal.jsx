import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import associationsService from '../../api/associationsService';
import Card from '../../components/ui/Card';

const CATEGORIES = {
  cotisation_rotative:  { label: 'Cotisation tontine', couleur: 'text-primary-800' },
  epargne_depot:        { label: 'Dépôt épargne',      couleur: 'text-emerald-700' },
  epargne_retrait:      { label: 'Retrait épargne',     couleur: 'text-danger-600' },
  credit_decaissement:  { label: 'Prêt accordé',        couleur: 'text-danger-600' },
  credit_remboursement: { label: 'Remboursement prêt',  couleur: 'text-emerald-700' },
  amende_paiement:      { label: 'Paiement amende',     couleur: 'text-amber-700' },
  cotisation_secours:   { label: 'Caisse secours',      couleur: 'text-primary-800' },
  attribution_main:     { label: 'Attribution main',    couleur: 'text-danger-600' },
};

const Journal = () => {
  const { associationActive } = useAuth();
  const [mouvements, setMouvements] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [erreur, setErreur]         = useState('');
  const [filtreCaisse, setFiltreCaisse] = useState('');

  useEffect(() => {
    if (!associationActive) return;
    const charger = async () => {
      try {
        const data = await associationsService.journal(
          associationActive.id,
          filtreCaisse ? { type_caisse: filtreCaisse } : {}
        );
        setMouvements(data);
      } catch {
        setErreur('Impossible de charger le journal.');
      } finally {
        setLoading(false);
      }
    };
    charger();
  }, [associationActive, filtreCaisse]);

  if (loading) return <div className="flex items-center justify-center min-h-screen"><p className="text-ink-light">Chargement...</p></div>;

  return (
    <div className="px-6 py-8 max-w-5xl mx-auto">
      <div className="mb-6 flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink">Journal de caisse</h1>
          <p className="text-sm text-ink-light mt-1">Historique immuable de toutes les transactions</p>
        </div>
        <select
          value={filtreCaisse}
          onChange={(e) => setFiltreCaisse(e.target.value)}
          className="rounded-lg border border-border bg-white px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary-800"
        >
          <option value="">Toutes les caisses</option>
          <option value="rotative">Tontine Rotative</option>
          <option value="epargne">Épargne/Banque</option>
          <option value="secours">Caisse Secours</option>
          <option value="amendes">Amendes</option>
        </select>
      </div>

      {erreur && <div className="mb-5 px-4 py-3 rounded-lg bg-danger-50 border border-danger-200 text-danger-700 text-sm">{erreur}</div>}

      <Card className="p-0 overflow-hidden">
        {mouvements.length === 0 ? (
          <p className="text-center text-ink-light py-10 text-sm">Aucun mouvement enregistré.</p>
        ) : (
          <div className="divide-y divide-border">
            {mouvements.map((m) => {
              const cat = CATEGORIES[m.categorie] || { label: m.categorie, couleur: 'text-ink' };
              const heure = new Date(m.created_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
              const date  = new Date(m.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
              return (
                <div key={m.id} className="flex items-center justify-between px-4 py-3 hover:bg-background/50">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className={`text-lg font-bold ${m.type_mouvement === 'entree' ? 'text-emerald-600' : 'text-danger-600'}`}>
                      {m.type_mouvement === 'entree' ? '↑' : '↓'}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-ink truncate">
                        {m.nom ? `${m.nom} ${m.prenom}` : '—'}
                        <span className={`ml-2 text-xs ${cat.couleur}`}>{cat.label}</span>
                      </p>
                      <p className="text-xs text-ink-light">{date} à {heure} · {m.type_caisse}</p>
                    </div>
                  </div>
                  <div className="text-right shrink-0 ml-3">
                    <p className={`font-bold text-sm ${m.type_mouvement === 'entree' ? 'text-emerald-700' : 'text-danger-600'}`}>
                      {m.type_mouvement === 'entree' ? '+' : '-'}{Number(m.montant).toLocaleString('fr-FR')} FCFA
                    </p>
                    <p className="text-xs text-ink-light">Solde : {Number(m.solde_apres).toLocaleString('fr-FR')}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
};

export default Journal;