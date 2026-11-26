import React, { useState } from 'react';
import { ResilientImage } from '../components/ResilientImage';
import { usePnc } from '../context/PncContext';
import { STITCH_IMAGES } from '../data/initialData';

export const AuthMfaView: React.FC = () => {
  const { signInWithGoogle, authError, firebaseUser } = usePnc();
  const [submitting, setSubmitting] = useState(false);

  const handleGoogleSignIn = async () => {
    setSubmitting(true);
    try {
      await signInWithGoogle();
    } catch {
      // authError state is handled by PncContext
    } finally {
      setSubmitting(false);
    }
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
            <span>Authentification Firebase — Compte vérifié requis</span>
          </span>
          <h1 className="font-display text-display-lg text-on-brand-navy text-balance">
            Centre de Contrôle et de Commandement — RDC
          </h1>
          <p className="font-body text-body-lg text-light-inverse-primary text-pretty">
            Supervision des alertes SOS, validation du référentiel géographique des 26 provinces et
            coordination des unités d&apos;intervention de la Police Nationale Congolaise.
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
          <span className="font-mono text-mono-md tabular-nums shrink-0">Firebase Auth</span>
        </div>
      </aside>

      {/* Right Auth Workspace */}
      <main className="lg:col-span-7 flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-md bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-8 flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <span className="font-label text-label-sm text-light-primary uppercase tracking-wider">
              Accès sécurisé
            </span>
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Connexion opérateur
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Connectez-vous avec votre compte Google vérifié pour accéder aux données réelles
              synchronisées sur Cloud Firestore et enregistrer votre profil dans le répertoire des
              opérateurs.
            </p>
          </div>

          {authError && (
            <div
              role="alert"
              className="p-3.5 rounded-md bg-sos-container text-on-sos-container font-body text-body-sm"
            >
              {authError}
            </div>
          )}

          {firebaseUser && !firebaseUser.emailVerified && (
            <div
              role="alert"
              className="p-3.5 rounded-md bg-warning-container text-on-warning-container font-body text-body-sm"
            >
              L&apos;adresse {firebaseUser.email} n&apos;est pas encore vérifiée. Validez votre
              e-mail Google puis reconnectez-vous.
            </div>
          )}

          <button
            type="button"
            disabled={submitting}
            onClick={() => void handleGoogleSignIn()}
            className="w-full min-h-12 px-6 py-3 rounded-md bg-light-primary-container text-light-on-primary-container font-headline text-label-lg hover:bg-light-primary transition-colors flex items-center justify-center gap-2.5 disabled:opacity-60"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              verified_user
            </span>
            <span>
              {submitting ? 'Ouverture de la fenêtre Google...' : 'Se connecter avec Google'}
            </span>
          </button>

          <div className="border-t border-light-outline-variant pt-4 flex flex-col gap-2 text-body-sm text-light-on-surface-variant">
            <p className="flex items-start gap-2">
              <span className="material-symbols-outlined text-[18px] text-light-primary shrink-0" aria-hidden="true">
                lock
              </span>
              <span>
                Aucune session de démonstration n&apos;est autorisée : toutes les écritures sont
                tracées avec votre identifiant Firebase (`uid`) et contrôlées par les règles
                Firestore.
              </span>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};
