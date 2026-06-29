import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';

const Login = () => {
  const navigate = useNavigate();
  const { connecter } = useAuth();

  const [form, setForm]       = useState({ email: '', password: '' });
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
      await connecter(form.email, form.password);
      navigate('/tableau-de-bord');
    } catch (err) {
      setErreur(
        err.response?.data?.message || 'Une erreur est survenue. Réessayez.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-background">

      {/* ───────── Panneau gauche — branding (caché sur mobile) ───────── */}
      <div className="hidden lg:flex lg:w-1/2 bg-primary-800 relative overflow-hidden">
        {/* Motif circulaire évoquant le cycle de la tontine */}
        <svg
          className="absolute inset-0 w-full h-full opacity-10"
          viewBox="0 0 400 400"
          fill="none"
        >
          <circle cx="200" cy="200" r="180" stroke="white" strokeWidth="1" />
          <circle cx="200" cy="200" r="130" stroke="white" strokeWidth="1" />
          <circle cx="200" cy="200" r="80"  stroke="white" strokeWidth="1" />
          {[...Array(8)].map((_, i) => {
            const angle = (i * 45 * Math.PI) / 180;
            const x = 200 + 180 * Math.cos(angle);
            const y = 200 + 180 * Math.sin(angle);
            return <circle key={i} cx={x} cy={y} r="4" fill="white" />;
          })}
        </svg>

        <div className="relative z-10 flex flex-col justify-between p-12 text-white w-full">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-white/15 flex items-center justify-center font-bold">
              T
            </div>
            <span className="font-semibold text-lg">Tontine Manager</span>
          </div>

          <div className="max-w-md">
            <h1 className="text-3xl font-bold leading-snug mb-4">
              Chaque tour compte.
              <br />
              Chaque membre est suivi.
            </h1>
            <p className="text-primary-100 leading-relaxed">
              Gérez vos cotisations, vos crédits internes et la caisse sociale
              de votre association en toute transparence.
            </p>
          </div>

          <p className="text-sm text-primary-200">
            © 2026 Tontine Manager — Cameroun
          </p>
        </div>
      </div>

      {/* ───────── Panneau droit — formulaire ───────── */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">

          {/* Logo mobile uniquement */}
          <div className="flex lg:hidden items-center gap-2.5 mb-10 justify-center">
            <div className="w-9 h-9 rounded-lg bg-primary-800 text-white flex items-center justify-center font-bold">
              T
            </div>
            <span className="font-semibold text-lg text-ink">Tontine Manager</span>
          </div>

          <div className="bg-surface rounded-2xl border border-border shadow-sm p-8">
            <h2 className="text-2xl font-bold text-ink mb-1">Connexion au bureau</h2>
            <p className="text-ink-light text-sm mb-7">
              Accédez à la gestion de votre association.
            </p>

            {erreur && (
              <div className="mb-5 px-4 py-3 rounded-lg bg-danger-50 border border-danger-200 text-danger-700 text-sm">
                {erreur}
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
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
                label="Mot de passe"
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="••••••••"
                required
              />

              <Button type="submit" fullWidth loading={loading} className="mt-2">
                Se connecter
              </Button>
            </form>
          </div>

          <p className="text-center text-sm text-ink-light mt-6">
            Pas encore de compte ?{' '}
            <Link to="/inscription" className="text-primary-800 font-semibold hover:underline">
              Créer un compte
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;