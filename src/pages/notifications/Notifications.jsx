import { useState, useEffect } from 'react';
import api from '../../api/axios';
import Card from '../../components/ui/Card';

const ICONES_TYPE = {
  info:    '📋',
  succes:  '✅',
  alerte:  '⚠️',
  credit:  '🏦',
  amende:  '⚠️',
  seance:  '📋',
};

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading]             = useState(true);

  const charger = async () => {
    try {
      const { data } = await api.get('/notifications');
      setNotifications(data.data);
    } catch {}
    finally { setLoading(false); }
  };

  useEffect(() => { charger(); }, []);

  const handleLireTout = async () => {
    try {
      await api.patch('/notifications/tout-lire');
      await charger();
    } catch {}
  };

  const handleLire = async (id) => {
    try {
      await api.patch(`/notifications/${id}/lire`);
      setNotifications(prev => prev.map(n => n.id === id ? {...n, lu: true} : n));
    } catch {}
  };

  const nonLues = notifications.filter(n => !n.lu).length;

  if (loading) return <div className="flex items-center justify-center min-h-screen"><p className="text-ink-light">Chargement...</p></div>;

  return (
    <div className="px-6 py-8 max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink">Notifications</h1>
          <p className="text-sm text-ink-light mt-1">
            {nonLues > 0 ? `${nonLues} non lue${nonLues > 1 ? 's' : ''}` : 'Tout est à jour'}
          </p>
        </div>
        {nonLues > 0 && (
          <button onClick={handleLireTout}
            className="px-4 py-2 border border-border rounded-lg text-sm font-medium text-ink hover:bg-background">
            Tout marquer comme lu
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <Card className="text-center py-12">
          <p className="text-2xl mb-3">🔔</p>
          <p className="text-ink-light text-sm">Aucune notification pour le moment.</p>
        </Card>
      ) : (
        <div className="flex flex-col gap-2">
          {notifications.map((n) => (
            <div key={n.id}
              onClick={() => !n.lu && handleLire(n.id)}
              className={`flex items-start gap-3 px-4 py-3 rounded-xl border cursor-pointer transition-colors ${
                n.lu ? 'bg-background border-border opacity-60' : 'bg-white border-primary-200 shadow-sm'
              }`}>
              <span className="text-xl shrink-0">{ICONES_TYPE[n.type] || '📋'}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <p className={`text-sm ${n.lu ? 'font-normal text-ink' : 'font-semibold text-ink'}`}>
                    {n.titre}
                  </p>
                  {!n.lu && <span className="w-2 h-2 rounded-full bg-primary-800 shrink-0"></span>}
                </div>
                <p className="text-xs text-ink-light mt-0.5">{n.message}</p>
                <p className="text-xs text-ink-light mt-1">
                  {new Date(n.created_at).toLocaleDateString('fr-FR', { day:'numeric', month:'long', hour:'2-digit', minute:'2-digit' })}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Notifications;