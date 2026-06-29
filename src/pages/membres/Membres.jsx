import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import associationsService from '../../api/associationsService';
import membresService from '../../api/membresService';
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

const STATUTS = {
  actif:    { label: 'Actif',    classe: 'bg-primary-50 text-primary-800' },
  suspendu: { label: 'Suspendu', classe: 'bg-amber-50 text-amber-700' },
  exclu:    { label: 'Exclu',    classe: 'bg-danger-50 text-danger-700' },
};

// Modal de gestion d'un membre (rôle + statut)
const ModalGestion = ({ membre, associationId, onFermer, onMisAJour }) => {
  const [role, setRole]     = useState(membre.role);
  const [statut, setStatut] = useState(membre.statut);
  const [loading, setLoading] = useState(false);
  const [erreur, setErreur]   = useState('');

  const handleSauvegarder = async () => {
    setLoading(true); setErreur('');
    try {
      if (role !== membre.role) {
        await membresService.changerRole(associationId, membre.id, role);
      }
      if (statut !== membre.statut) {
        await membresService.changerStatut(associationId, membre.id, statut);
      }
      onMisAJour();
      onFermer();
    } catch (err) {
      setErreur(err.response?.data?.message || 'Impossible de mettre à jour.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-semibold text-ink text-lg">
            {membre.nom} {membre.prenom}
          </h2>
          <button onClick={onFermer} className="text-ink-light hover:text-ink text-xl">✕</button>
        </div>

        {erreur && <div className="mb-4 px-4 py-3 rounded-lg bg-danger-50 border border-danger-200 text-danger-700 text-sm">{erreur}</div>}

        {/* Changer le rôle */}
        <div className="mb-5">
          <label className="text-sm font-semibold text-ink block mb-2">Rôle dans l'association</label>
          <div className="grid grid-cols-2 gap-2">
            {Object.entries(LIBELLES_ROLE).filter(([r]) => r !== 'president').map(([valeur, label]) => (
              <button
                key={valeur}
                onClick={() => setRole(valeur)}
                className={`px-3 py-2.5 rounded-lg border text-sm font-medium transition-colors ${
                  role === valeur
                    ? 'bg-primary-800 text-white border-primary-800'
                    : 'border-border text-ink hover:bg-background'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <p className="text-xs text-ink-light mt-2">
            Le rôle Président ne peut pas être attribué depuis ici.
          </p>
        </div>

        {/* Changer le statut */}
        <div className="mb-6">
          <label className="text-sm font-semibold text-ink block mb-2">Statut du membre</label>
          <div className="grid grid-cols-3 gap-2">
            {Object.entries(STATUTS).map(([valeur, config]) => (
              <button
                key={valeur}
                onClick={() => setStatut(valeur)}
                className={`px-3 py-2.5 rounded-lg border text-sm font-medium transition-colors ${
                  statut === valeur
                    ? valeur === 'actif' ? 'bg-primary-800 text-white border-primary-800'
                    : valeur === 'suspendu' ? 'bg-amber-500 text-white border-amber-500'
                    : 'bg-danger-600 text-white border-danger-600'
                    : 'border-border text-ink hover:bg-background'
                }`}
              >
                {config.label}
              </button>
            ))}
          </div>
          <div className="mt-2 text-xs text-ink-light space-y-1">
            <p>• <strong>Actif</strong> : accès normal à l'association</p>
            <p>• <strong>Suspendu</strong> : accès bloqué temporairement</p>
            <p>• <strong>Exclu</strong> : exclu définitivement de l'association</p>
          </div>
        </div>

        <div className="flex gap-3">
          <button onClick={onFermer}
            className="flex-1 px-4 py-2.5 border border-border rounded-lg text-sm font-medium text-ink hover:bg-background">
            Annuler
          </button>
          <button onClick={handleSauvegarder} disabled={loading}
            className="flex-1 px-4 py-2.5 bg-primary-800 text-white rounded-lg text-sm font-semibold disabled:opacity-50">
            {loading ? 'Sauvegarde...' : 'Sauvegarder'}
          </button>
        </div>
      </div>
    </div>
  );
};

const Membres = () => {
  const { associationActive } = useAuth();

  const [membres, setMembres]         = useState([]);
  const [demandes, setDemandes]       = useState([]);
  const [monRole, setMonRole]         = useState(null);
  const [recherche, setRecherche]     = useState('');
  const [loading, setLoading]         = useState(true);
  const [erreur, setErreur]           = useState('');
  const [succes, setSucces]           = useState('');
  const [onglet, setOnglet]           = useState('membres');
  const [actionEnCours, setActionEnCours] = useState(null);
  const [membreGere, setMembreGere]   = useState(null); // membre ouvert dans la modal

  const estPresident = monRole === 'president';

  const charger = async () => {
    if (!associationActive) return;
    try {
      setMonRole(associationActive.mon_role);
      const data = await associationsService.listerMembres(associationActive.id);
      setMembres(data);
      if (associationActive.mon_role === 'president') {
        const dem = await associationsService.demandesEnAttente(associationActive.id);
        setDemandes(dem);
      }
    } catch {
      setErreur('Impossible de charger les membres.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { charger(); }, [associationActive]);

  const handleTraiterDemande = async (demandeId, decision) => {
    setActionEnCours(demandeId); setErreur(''); setSucces('');
    try {
      const result = await associationsService.traiterDemande(associationActive.id, demandeId, decision, 1);
      setSucces(result.message);
      await charger();
    } catch (err) {
      setErreur(err.response?.data?.message || 'Impossible de traiter cette demande.');
    } finally {
      setActionEnCours(null);
    }
  };

  const membresFiltres = membres.filter((m) =>
    `${m.nom} ${m.prenom} ${m.numero_membre} ${m.role}`.toLowerCase().includes(recherche.toLowerCase())
  );

  if (loading) return <div className="flex items-center justify-center min-h-screen"><p className="text-ink-light">Chargement...</p></div>;

  return (
    <div className="px-6 py-8 max-w-5xl mx-auto">

      {membreGere && (
        <ModalGestion
          membre={membreGere}
          associationId={associationActive.id}
          onFermer={() => setMembreGere(null)}
          onMisAJour={() => { charger(); setSucces('Membre mis à jour avec succès.'); }}
        />
      )}

      <div className="mb-6 flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink">Membres</h1>
          <p className="text-sm text-ink-light mt-1">{membres.length} membre{membres.length > 1 ? 's' : ''} actifs</p>
        </div>
      </div>

      {erreur && <div className="mb-5 px-4 py-3 rounded-lg bg-danger-50 border border-danger-200 text-danger-700 text-sm">{erreur}</div>}
      {succes && <div className="mb-5 px-4 py-3 rounded-lg bg-primary-50 border border-primary-200 text-primary-800 text-sm">{succes}</div>}

      {/* Onglets */}
      {estPresident && (
        <div className="flex gap-2 mb-5">
          <button onClick={() => setOnglet('membres')}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${onglet === 'membres' ? 'bg-primary-800 text-white' : 'bg-background border border-border text-ink'}`}>
            Membres ({membres.length})
          </button>
          <button onClick={() => setOnglet('demandes')}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${onglet === 'demandes' ? 'bg-primary-800 text-white' : 'bg-background border border-border text-ink'}`}>
            Demandes {demandes.length > 0 && (
              <span className="ml-1.5 px-1.5 py-0.5 bg-amber-500 text-white rounded-full text-xs">{demandes.length}</span>
            )}
          </button>
        </div>
      )}

      {/* Onglet Membres */}
      {onglet === 'membres' && (
        <>
          <div className="mb-4">
            <input type="text" value={recherche} onChange={e => setRecherche(e.target.value)}
              placeholder="Rechercher par nom, numéro ou rôle..."
              className="w-full sm:w-96 rounded-lg border border-border bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-800" />
          </div>

          {/* Vue desktop */}
          <Card className="hidden md:block p-0 overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-background border-b border-border">
                  <th className="text-left px-4 py-3 font-semibold text-ink-light">Membre</th>
                  <th className="text-left px-4 py-3 font-semibold text-ink-light">Contact</th>
                  <th className="text-left px-4 py-3 font-semibold text-ink-light">Rôle</th>
                  <th className="text-left px-4 py-3 font-semibold text-ink-light">Épargne</th>
                  <th className="text-left px-4 py-3 font-semibold text-ink-light">Statut</th>
                  {estPresident && <th className="text-left px-4 py-3 font-semibold text-ink-light">Actions</th>}
                </tr>
              </thead>
              <tbody>
                {membresFiltres.map((m) => {
                  const statutInfo = STATUTS[m.statut] ?? STATUTS.actif;
                  const initiales  = `${m.nom?.[0] ?? ''}${m.prenom?.[0] ?? ''}`.toUpperCase();
                  const estPresidentLigne = m.role === 'president';
                  return (
                    <tr key={m.id} className="border-b border-border last:border-0 hover:bg-background/50">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-primary-100 text-primary-800 flex items-center justify-center text-xs font-bold shrink-0">{initiales}</div>
                          <div>
                            <p className="font-medium text-ink">{m.nom} {m.prenom}</p>
                            <p className="text-xs text-ink-light">{m.numero_membre}</p>
                            {m.amendes_impayees > 0 && <p className="text-xs text-danger-600 font-semibold">⚠️ {m.amendes_impayees} amende(s)</p>}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-ink-light">
                        <p>{m.email}</p>
                        <p className="text-xs">{m.telephone}</p>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold ${COULEURS_ROLE[m.role] ?? 'bg-slate-100 text-ink'}`}>
                          {LIBELLES_ROLE[m.role] ?? m.role}
                        </span>
                        <p className="text-xs text-ink-light mt-1">{m.nombre_parts} part(s)</p>
                      </td>
                      <td className="px-4 py-3 font-semibold text-emerald-700">
                        {Number(m.solde_epargne || 0).toLocaleString('fr-FR')} FCFA
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold ${statutInfo.classe}`}>
                          {statutInfo.label}
                        </span>
                        {m.est_bloque && <p className="text-xs text-danger-600 mt-1">🔒 Bloqué</p>}
                      </td>
                      {estPresident && (
                        <td className="px-4 py-3">
                          {!estPresidentLigne ? (
                            <button
                              onClick={() => setMembreGere(m)}
                              className="px-3 py-1.5 border border-primary-800 text-primary-800 rounded-lg text-xs font-semibold hover:bg-primary-50"
                            >
                              Gérer
                            </button>
                          ) : (
                            <span className="text-xs text-ink-light">—</span>
                          )}
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {membresFiltres.length === 0 && <p className="text-center text-ink-light py-10 text-sm">Aucun membre trouvé.</p>}
          </Card>

          {/* Vue mobile */}
          <div className="md:hidden flex flex-col gap-3">
            {membresFiltres.map((m) => {
              const statutInfo = STATUTS[m.statut] ?? STATUTS.actif;
              const initiales  = `${m.nom?.[0] ?? ''}${m.prenom?.[0] ?? ''}`.toUpperCase();
              return (
                <Card key={m.id} className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary-100 text-primary-800 flex items-center justify-center text-xs font-bold shrink-0">{initiales}</div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-ink truncate">{m.nom} {m.prenom}</p>
                    <p className="text-xs text-ink-light">{m.telephone}</p>
                    <p className="text-xs text-emerald-700 font-semibold">{Number(m.solde_epargne || 0).toLocaleString('fr-FR')} FCFA</p>
                    <div className="flex gap-1.5 mt-1.5 flex-wrap">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-semibold ${COULEURS_ROLE[m.role] ?? 'bg-slate-100 text-ink'}`}>
                        {LIBELLES_ROLE[m.role] ?? m.role}
                      </span>
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-semibold ${statutInfo.classe}`}>
                        {statutInfo.label}
                      </span>
                    </div>
                  </div>
                  {estPresident && m.role !== 'president' && (
                    <button onClick={() => setMembreGere(m)}
                      className="px-3 py-1.5 border border-primary-800 text-primary-800 rounded-lg text-xs font-semibold shrink-0">
                      Gérer
                    </button>
                  )}
                </Card>
              );
            })}
          </div>
        </>
      )}

      {/* Onglet Demandes */}
      {onglet === 'demandes' && estPresident && (
        <>
          {demandes.length === 0 ? (
            <Card className="text-center py-10"><p className="text-ink-light text-sm">Aucune demande en attente.</p></Card>
          ) : (
            <div className="flex flex-col gap-3">
              {demandes.map((d) => (
                <Card key={d.id} className="flex items-center justify-between gap-4 flex-wrap">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center text-xs font-bold shrink-0">
                      {d.nom?.[0]}{d.prenom?.[0]}
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-ink">{d.nom} {d.prenom}</p>
                      <p className="text-xs text-ink-light">{d.email} · {d.telephone}</p>
                      {d.message && <p className="text-xs text-ink-light italic mt-0.5">"{d.message}"</p>}
                      <p className="text-xs text-ink-light mt-0.5">
                        {new Date(d.date_demande).toLocaleDateString('fr-FR', { day:'numeric', month:'long', year:'numeric' })}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button onClick={() => handleTraiterDemande(d.id, 'accepter')} disabled={actionEnCours === d.id}
                      className="px-4 py-2 bg-primary-800 text-white rounded-lg text-sm font-semibold disabled:opacity-50">
                      {actionEnCours === d.id ? '...' : 'Accepter'}
                    </button>
                    <button onClick={() => handleTraiterDemande(d.id, 'refuser')} disabled={actionEnCours === d.id}
                      className="px-4 py-2 bg-danger-600 text-white rounded-lg text-sm font-semibold disabled:opacity-50">
                      Refuser
                    </button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Membres;