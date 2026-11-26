import React, { useRef, useState } from 'react';
import { ResilientImage } from '../components/ResilientImage';
import { usePnc } from '../context/PncContext';
import { STITCH_IMAGES } from '../data/initialData';

type AuthTab = 'login' | 'mfa' | 'forgot';

export const AuthMfaView: React.FC = () => {
  const { loginWithMfa } = usePnc();
  const [activeTab, setActiveTab] = useState<AuthTab>('login');
  const [matricule, setMatricule] = useState('cmdt.mutombo@pnc.cd');
  const [password, setPassword] = useState('••••••••••••');
  const [secureSession, setSecureSession] = useState(true);
  const [mfaDigits, setMfaDigits] = useState<string[]>(['4', '8', '2', '9', '1', '5']);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSubmitted, setForgotSubmitted] = useState(false);

  const digitRefs = useRef<Array<HTMLInputElement | null>>([]);

  const handleDigitChange = (idx: number, val: string) => {
    const clean = val.replace(/\D/g, '').slice(-1);
    const next = [...mfaDigits];
    next[idx] = clean;
    setMfaDigits(next);
    if (clean && idx < 5) {
      digitRefs.current[idx + 1]?.focus();
    }
  };

  const handleDigitKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !mfaDigits[idx] && idx > 0) {
      digitRefs.current[idx - 1]?.focus();
    }
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setActiveTab('mfa');
  };

  const handleMfaSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loginWithMfa(matricule);
  };

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail.trim()) return;
    setForgotSubmitted(true);
  };

  return (
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-12 bg-light-surface-container-low">
      {/* Left Institutional Panel */}
      <aside className="lg:col-span-5 bg-brand-navy text-on-brand-navy p-8 lg:p-12 flex flex-col justify-between gap-8">
        <div className="flex items-center gap-4">
          <ResilientImage
            src={STITCH_IMAGES.pncCrest}
            alt="Emblème officiel de la Police Nationale Congolaise"
            fallbackIcon="shield"
            className="h-14 w-auto object-contain shrink-0"
          />
          <div>
            <span className="font-headline text-headline-md text-on-brand-navy block">
              PNC ALERTE WEB
            </span>
            <span className="font-label text-label-md text-light-inverse-primary">
              Plateforme Opérationnelle &amp; Supervision
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-6 max-w-md">
          <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-light-primary text-on-brand-navy font-label text-label-sm w-fit">
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              shield_lock
            </span>
            <span>Accès sécurisé — Personnel autorisé uniquement</span>
          </span>
          <h1 className="font-display text-display-lg text-on-brand-navy text-balance">
            Centre de Contrôle et de Commandement — Kinshasa
          </h1>
          <p className="font-body text-body-lg text-light-inverse-primary text-pretty">
            Supervision des alertes SOS en temps réel, coordination des équipes d&apos;intervention
            et administration des commissariats de la Police Nationale Congolaise.
          </p>
        </div>

        <div className="border-t border-light-primary pt-6 flex items-center justify-between text-light-inverse-primary gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <ResilientImage
              src={STITCH_IMAGES.pncCrestClassic}
              alt="Insigne Police R.D.C. — Loi Unité Patrie"
              fallbackIcon="local_police"
              className="h-10 w-auto object-contain shrink-0"
            />
            <span className="font-body text-body-sm">
              Police Nationale Congolaise — République Démocratique du Congo
            </span>
          </div>
          <span className="font-mono text-mono-md tabular-nums shrink-0">v2.4 LTS</span>
        </div>
      </aside>

      {/* Right Auth Workspace */}
      <main className="lg:col-span-7 flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-md bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-8 flex flex-col gap-6">
          {/* Auth Mode Switcher */}
          <div
            className="flex items-center gap-2 bg-light-surface-container-low p-1 rounded-md"
            role="tablist"
            aria-label="Étapes d'authentification"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'login'}
              onClick={() => setActiveTab('login')}
              className={`flex-1 py-2 px-3 rounded-sm font-label text-label-md transition-colors whitespace-nowrap ${
                activeTab === 'login'
                  ? 'bg-light-surface-container-lowest text-light-on-surface shadow-xs'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              Connexion
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'mfa'}
              onClick={() => setActiveTab('mfa')}
              className={`flex-1 py-2 px-3 rounded-sm font-label text-label-md transition-colors whitespace-nowrap ${
                activeTab === 'mfa'
                  ? 'bg-light-surface-container-lowest text-light-on-surface shadow-xs'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              Code MFA
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'forgot'}
              onClick={() => setActiveTab('forgot')}
              className={`flex-1 py-2 px-3 rounded-sm font-label text-label-md transition-colors whitespace-nowrap ${
                activeTab === 'forgot'
                  ? 'bg-light-surface-container-lowest text-light-on-surface shadow-xs'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              Mot de passe
            </button>
          </div>

          {/* Panel 1: Login */}
          {activeTab === 'login' && (
            <section className="flex flex-col gap-5">
              <div>
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Connexion opérateur
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Entrez votre matricule PNC et votre mot de passe professionnel.
                </p>
              </div>
              <form onSubmit={handleLoginSubmit} className="flex flex-col gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface">
                    Matricule ou e-mail professionnel
                  </span>
                  <input
                    type="text"
                    required
                    value={matricule}
                    onChange={(e) => setMatricule(e.target.value)}
                    className="w-full min-h-12 px-3.5 py-2.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface">
                    Mot de passe
                  </span>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full min-h-12 px-3.5 py-2.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                </label>
                <div className="flex items-center justify-between gap-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={secureSession}
                      onChange={(e) => setSecureSession(e.target.checked)}
                      className="rounded border-light-outline-variant text-light-primary-container focus:ring-light-primary"
                    />
                    <span className="font-body text-body-sm text-light-on-surface-variant">
                      Session de poste sécurisée (8h)
                    </span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setActiveTab('forgot')}
                    className="font-label text-label-md text-light-primary hover:underline whitespace-nowrap"
                  >
                    Mot de passe oublié ?
                  </button>
                </div>
                <button
                  type="submit"
                  className="w-full min-h-12 px-6 py-3 rounded-md bg-light-primary-container text-light-on-primary-container font-headline text-label-lg hover:bg-light-primary transition-colors flex items-center justify-center gap-2"
                >
                  <span>Continuer vers la vérification MFA</span>
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    arrow_forward
                  </span>
                </button>
              </form>
            </section>
          )}

          {/* Panel 2: MFA */}
          {activeTab === 'mfa' && (
            <section className="flex flex-col gap-5">
              <div>
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Authentification à deux facteurs
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Saisissez le code à 6 chiffres généré par votre application d&apos;authentification
                  PNC.
                </p>
              </div>
              <form onSubmit={handleMfaSubmit} className="flex flex-col gap-5">
                <div className="grid grid-cols-6 gap-2.5">
                  {mfaDigits.map((digit, idx) => (
                    <input
                      key={idx}
                      ref={(el) => {
                        digitRefs.current[idx] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleDigitChange(idx, e.target.value)}
                      onKeyDown={(e) => handleDigitKeyDown(idx, e)}
                      aria-label={`Chiffre ${idx + 1}`}
                      className="h-12 text-center font-mono text-title-md rounded-md border border-light-outline-variant bg-light-surface-container-lowest focus:border-light-primary focus:ring-1 focus:ring-light-primary tabular-nums"
                    />
                  ))}
                </div>
                <button
                  type="submit"
                  className="w-full min-h-12 px-6 py-3 rounded-md bg-light-primary-container text-light-on-primary-container font-headline text-label-lg hover:bg-light-primary transition-colors flex items-center justify-center gap-2"
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    verified_user
                  </span>
                  <span>Valider et ouvrir le tableau de bord</span>
                </button>
              </form>
            </section>
          )}

          {/* Panel 3: Forgot Password */}
          {activeTab === 'forgot' && (
            <section className="flex flex-col gap-5">
              <div>
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Réinitialisation d&apos;accès
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Un lien de réinitialisation sécurisé sera transmis à votre adresse officielle et
                  notifié à votre superviseur.
                </p>
              </div>
              <form onSubmit={handleForgotSubmit} className="flex flex-col gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface">
                    E-mail professionnel (@pnc.cd)
                  </span>
                  <input
                    type="email"
                    required
                    value={forgotEmail}
                    onChange={(e) => {
                      setForgotEmail(e.target.value);
                      setForgotSubmitted(false);
                    }}
                    placeholder="prenom.nom@pnc.cd"
                    className="w-full min-h-12 px-3.5 py-2.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                </label>
                <button
                  type="submit"
                  className="w-full min-h-12 px-6 py-3 rounded-md bg-light-primary-container text-light-on-primary-container font-headline text-label-lg hover:bg-light-primary transition-colors flex items-center justify-center gap-2"
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    mail
                  </span>
                  <span>Envoyer la demande</span>
                </button>
                {forgotSubmitted && (
                  <p className="px-3 py-2 rounded-md bg-success-container text-on-success-container font-body text-body-sm">
                    Demande enregistrée pour {forgotEmail}. Consultez votre messagerie officielle.
                  </p>
                )}
              </form>
            </section>
          )}
        </div>
      </main>
    </div>
  );
};
