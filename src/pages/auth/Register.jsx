import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';

const Register = () => {
  const navigate = useNavigate();
  const { inscrire } = useAuth();

  const [form, setForm] = useState({
    nom: '', prenom: '', email: '', telephone: '', password: '',
  });
  const [erreur, setErreur]   = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErreur('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErreur('');
    try {
      await inscrire(form);
      navigate('/tableau-de-bord');
    } catch (err) {
      const msg = err.response?.data?.errors?.[0]?.msg
                || err.response?.data?.message
                || 'Une erreur est survenue. Réessayez.';
      setErreur(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-6 py-12">
      <div className="w-full max-w-md">

        <div className="flex items-center gap-2.5 mb-10 justify-center">
          <div className="w-9 h-9 rounded-lg bg-primary-800 text-white flex items-center justify-center font-bold">
            T
          </div>
          <span className="font-semibold text-lg text-ink">Tontine Manager</span>
        </div>

        <div className="bg-surface rounded-2xl border border-border shadow-sm p-8">
          <h2 className="text-2xl font-bold text-ink mb-1">Créer un compte</h2>
          <p className="text-ink-light text-sm mb-7">
            Rejoignez ou créez votre association de tontine.
          </p>

          {erreur && (
            <div className="mb-5 px-4 py-3 rounded-lg bg-danger-50 border border-danger-200 text-danger-700 text-sm">
              {erreur}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Nom"
                name="nom"
                value={form.nom}
                onChange={handleChange}
                placeholder="Kameni"
                required
              />
              <Input
                label="Prénom"
                name="prenom"
                value={form.prenom}
                onChange={handleChange}
                placeholder="Aude"
                required
              />
            </div>

            <Input
              label="Adresse email"
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="vous@exemple.com"
              required
            />

            <Input
              label="Téléphone"
              type="tel"
              name="telephone"
              value={form.telephone}
              onChange={handleChange}
              placeholder="6XX XXX XXX"
              required
            />

            <Input
              label="Mot de passe"
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="8 caractères minimum, avec un chiffre"
              required
            />

            <Button type="submit" fullWidth loading={loading} className="mt-2">
              Créer mon compte
            </Button>
          </form>
        </div>

        <p className="text-center text-sm text-ink-light mt-6">
          Déjà un compte ?{' '}
          <Link to="/connexion" className="text-primary-800 font-semibold hover:underline">
            Se connecter
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
