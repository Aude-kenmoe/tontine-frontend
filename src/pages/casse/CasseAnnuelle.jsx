import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import Card from '../../components/ui/Card';
import api from '../../api/axios';
import recusService from '../../api/recusService';

const fcfa = (v) => `${Number(v || 0).toLocaleString('fr-FR')} FCFA`;

const CasseAnnuelle = () => {
  const { associationActive } = useAuth();
  const [casse, setCasse]     = useState(null);
  const [loading, setLoading] = useState(true);
  const [calcul, setCalcul]   = useState(false);
  const [erreur, setErreur]   = useState('');
  const [succes, setSucces]   = useState('');

  const charger = async () => {
    if (!associationActive) return;
    try {
      const { data } = await api.get(`/associations/${associationActive.id}/casse`);
      setCasse(data.data);
    } catch {
      setCasse(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { charger(); }, [associationActive]);

  const handleCalculer = async () => {
    if (!window.confirm('Lancer le calcul de la casse annuelle ?')) return;
    setCalcul(true); setErreur(''); setSucces('');
    try {
      await api.post(`/associations/${associationActive.id}/casse`);
      setSucces('Casse calculée avec succès !');
      await charger();
    } catch (err) {
      setErreur(err.response?.data?.message || 'Impossible de calculer la casse.');
    } finally {
      setCalcul(false);
    }
  };

  if (loading) return <div className="flex items-center justify-center min-h-screen"><p className="text-ink-light">Chargement...</p></div>;

  return (
    <div className="px-6 py-8 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink">Casse annuelle</h1>
          <p className="text-sm text-ink-light mt-1">Distribution des dividendes en fin de cycle</p>
        </div>
        <div className="flex gap-2">
          {casse && (
            <button onClick={() => recusService.telechargerCasse(casse.id)}
              className="px-4 py-2.5 border border-primary-800 text-primary-800 rounded-lg text-sm font-semibold">
              📄 Télécharger PDF
            </button>
          )}
          <button onClick={handleCalculer} disabled={calcul}
            className="px-4 py-2.5 bg-primary-800 text-white rounded-lg text-sm font-semibold disabled:opacity-50">
            {calcul ? 'Calcul...' : '⚡ Calculer la casse'}
          </button>
        </div>
      </div>

      {erreur && <div className="mb-5 px-4 py-3 rounded-lg bg-danger-50 border border-danger-200 text-danger-700 text-sm">{erreur}</div>}
      {succes && <div className="mb-5 px-4 py-3 rounded-lg bg-primary-50 border border-primary-200 text-primary-800 text-sm">{succes}</div>}

      <div className="mb-6 px-4 py-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-sm">
        💡 La casse distribue les intérêts générés par les crédits de l'année au prorata de l'épargne de chaque membre.
      </div>

      {!casse ? (
        <Card className="text-center py-12">
          <p className="text-ink-light text-sm mb-2">Aucune casse calculée pour cette saison.</p>
          <p className="text-xs text-ink-light">Cliquez sur "Calculer la casse" pour lancer la distribution des dividendes.</p>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            <Card className="bg-primary-50 border-0">
              <p className="text-xs text-ink-light">Saison</p>
              <p className="text-base font-bold text-primary-800">{casse.saison_nom}</p>
            </Card>
            <Card className="bg-emerald-50 border-0">
              <p className="text-xs text-ink-light">Total intérêts générés</p>
              <p className="text-base font-bold text-emerald-700">{fcfa(casse.total_interets)}</p>
            </Card>
            <Card className="bg-amber-50 border-0">
              <p className="text-xs text-ink-light">Total épargne du pool</p>
              <p className="text-base font-bold text-amber-700">{fcfa(casse.total_epargne_pool)}</p>
            </Card>
          </div>

          <Card className="p-0 overflow-hidden">
            <div className="px-4 py-3 border-b border-border">
              <p className="font-semibold text-ink text-sm">Répartition individuelle des dividendes</p>
            </div>
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-background border-b border-border">
                  <th className="text-left px-4 py-3 font-semibold text-ink-light">Membre</th>
                  <th className="text-right px-4 py-3 font-semibold text-ink-light">Épargne</th>
                  <th className="text-right px-4 py-3 font-semibold text-ink-light">Dividendes</th>
                  <th className="text-right px-4 py-3 font-semibold text-ink-light">Total à recevoir</th>
                </tr>
              </thead>
              <tbody>
                {casse.details?.map((d) => (
                  <tr key={d.membre_id} className="border-b border-border last:border-0 hover:bg-background/50">
                    <td className="px-4 py-3">
                      <p className="font-medium text-ink">{d.nom} {d.prenom}</p>
                      <p className="text-xs text-ink-light">{d.numero_membre}</p>
                    </td>
                    <td className="px-4 py-3 text-right text-ink">{fcfa(d.epargne_totale)}</td>
                    <td className="px-4 py-3 text-right text-emerald-700 font-semibold">+{fcfa(d.dividendes_calcules)}</td>
                    <td className="px-4 py-3 text-right font-bold text-primary-800">{fcfa(d.montant_total_retrait)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </>
      )}
    </div>
  );
};

export default CasseAnnuelle;