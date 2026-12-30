import { useState } from 'react';
import { AlertCircle, Loader2, Lock, ShieldCheck } from 'lucide-react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { isFirebaseConfigured } from '../firebase/firebase';
import { mapAuthErrorToKey, signInAdminWithGoogle } from '../services/authService';

/**
 * Owner-only Administrator Login using Firebase Google Sign-In.
 * Authorization is enforced strictly server-side in firestore.rules so only the
 * verified project owner account can access /admin/dashboard or read Firestore data.
 * No admin email, password, or bypass exists in frontend code.
 */
export function AdminLogin() {
  const { user, isAuthorizedAdmin, isLoading, authError, clearAuthError } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  if (!isLoading && user && isAuthorizedAdmin) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  const displayedError = localError ?? (authError ? t.admin.errors[authError] : null);

  const handleGoogleSignIn = async () => {
    setLocalError(null);
    clearAuthError();
    setIsSubmitting(true);

    try {
      await signInAdminWithGoogle();
      navigate('/admin/dashboard', { replace: true });
    } catch (error) {
      const key = mapAuthErrorToKey(error);
      setLocalError(t.admin.errors[key]);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <div className="nb-card p-7 sm:p-9 space-y-6">
        <div className="text-center space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-civic">
            {t.admin.ownerOnlyBadge}
          </p>

          <span className="w-14 h-14 rounded-2xl bg-civic-soft border border-civic-border text-civic inline-flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" strokeWidth={2} aria-hidden="true" />
          </span>

          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-ink">
            {t.admin.loginTitle}
          </h1>
          <p className="text-sm text-body leading-relaxed">{t.admin.loginSubtitle}</p>
        </div>

        <div className="rounded-2xl bg-signal-soft border border-signal px-4 py-3 flex items-start gap-2.5 text-xs text-body leading-relaxed">
          <Lock className="w-4 h-4 text-ochre shrink-0 mt-0.5" strokeWidth={2} aria-hidden="true" />
          <span>{t.admin.ownerProtectionNote}</span>
        </div>

        {!isFirebaseConfigured && (
          <div
            role="alert"
            className="nb-card-sm bg-danger-soft border-danger-border p-3.5 text-xs font-medium text-danger leading-relaxed"
          >
            {t.admin.errors.notConfigured}
          </div>
        )}

        {displayedError && (
          <div
            role="alert"
            className="nb-card-sm bg-danger-soft border-danger-border px-4 py-3 flex items-start gap-2.5 text-xs sm:text-sm font-medium text-danger leading-relaxed"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={2} aria-hidden="true" />
            <span>{displayedError}</span>
          </div>
        )}

        <button
          type="button"
          onClick={() => void handleGoogleSignIn()}
          disabled={isSubmitting || isLoading || !isFirebaseConfigured}
          className="w-full min-h-[50px] px-5 py-3 nb-btn bg-civic text-white text-sm font-semibold hover:bg-civic-hover disabled:opacity-60 disabled:cursor-not-allowed inline-flex items-center justify-center gap-3 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-civic focus-visible:ring-offset-2"
        >
          {isSubmitting ? (
            <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
          ) : (
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              aria-hidden="true"
              className="shrink-0 rounded-full bg-white p-0.5"
            >
              <path
                fill="#4285F4"
                d="M23.5 12.3c0-.8-.1-1.6-.2-2.4H12v4.6h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.2 0-5.8-2.1-6.8-5H1.2v3.1A12 12 0 0 0 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.2 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.2a12 12 0 0 0 0 10.8l4-3.1Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.2 6.6l4 3.1c1-2.9 3.6-5 6.8-5Z"
              />
            </svg>
          )}
          <span>{isSubmitting ? t.admin.verifyingAccess : t.admin.googleSignInBtn}</span>
        </button>

        <p className="text-xs text-muted text-center leading-relaxed pt-4 border-t border-line">
          {t.admin.noSignupNotice}
        </p>
      </div>
    </div>
  );
}
