import { useState } from 'react';

// Composant de champ de saisie réutilisé sur tout le site.
// Gère un cas particulier : quand type="password", on affiche une
// icône oeil cliquable qui bascule entre texte masqué et visible.
const Input = ({
  label,
  type = 'text',
  name,
  value,
  onChange,
  placeholder,
  error,
  required = false,
  icon,
  ...props
}) => {
  // Etat local : le mot de passe est-il actuellement visible en clair ?
  // N'est utilisé que si type === 'password'.
  const [motDePasseVisible, setMotDePasseVisible] = useState(false);

  const estChampMotDePasse = type === 'password';
  // Le type réellement appliqué au <input> : si c'est un champ mot de
  // passe et que l'utilisateur a cliqué sur l'oeil, on bascule en "text".
  const typeEffectif = estChampMotDePasse && motDePasseVisible ? 'text' : type;

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={name} className="text-sm font-medium text-ink">
          {label} {required && <span className="text-danger-600">*</span>}
        </label>
      )}
      <div className="relative">
        {icon && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-light">
            {icon}
          </span>
        )}
        <input
          id={name}
          name={name}
          type={typeEffectif}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className={`
            w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-ink
            placeholder:text-slate-400
            transition-colors duration-150
            focus:outline-none focus:ring-2 focus:ring-primary-800 focus:border-primary-800
            ${icon ? 'pl-10' : ''}
            ${estChampMotDePasse ? 'pr-10' : ''}
            ${error ? 'border-danger-500' : 'border-border'}
          `}
          {...props}
        />

        {/* Icône oeil — uniquement affichée pour les champs mot de passe.
            Type="button" est essentiel pour ne pas soumettre le formulaire
            au clic. aria-label décrit l'action pour les lecteurs d'écran. */}
        {estChampMotDePasse && (
          <button
            type="button"
            onClick={() => setMotDePasseVisible((v) => !v)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-light hover:text-ink transition-colors"
            aria-label={motDePasseVisible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
          >
            {motDePasseVisible ? (
              // Icône "oeil barré" (mot de passe actuellement visible)
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" />
                <line x1="1" y1="1" x2="23" y2="23" />
              </svg>
            ) : (
              // Icône "oeil ouvert" (mot de passe actuellement masqué)
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            )}
          </button>
        )}
      </div>
      {error && (
        <p className="text-sm text-danger-600">{error}</p>
      )}
    </div>
  );
};

export default Input;