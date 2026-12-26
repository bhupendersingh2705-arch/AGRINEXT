import React, { useState } from 'react';
import { CheckCircle2, Leaf, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const AuthModal: React.FC = () => {
  const {
    lang,
    authModalOpen,
    closeAuthModal,
    signInWithEmail,
    signUpWithEmail,
  } = useApp();

  const [tab, setTab] = useState<'login' | 'signup'>('login');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  if (!authModalOpen) return null;

  const resetMessages = () => {
    setErrorMsg('');
    setSuccessMsg('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setErrorMsg(
        lang === 'hi'
          ? 'कृपया ईमेल और पासवर्ड दोनों भरें।'
          : 'Please enter both email and password.',
      );
      return;
    }

    if (tab === 'signup' && password.length < 6) {
      setErrorMsg(
        lang === 'hi'
          ? 'पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।'
          : 'Password must be at least 6 characters long.',
      );
      return;
    }

    setSubmitting(true);
    try {
      if (tab === 'login') {
        const res = await signInWithEmail(trimmedEmail, password);
        if (!res.ok) {
          setErrorMsg(
            res.error ||
              (lang === 'hi' ? 'लॉगिन नहीं हो सका।' : 'Could not sign in.'),
          );
          return;
        }
        setPassword('');
        closeAuthModal();
      } else {
        const res = await signUpWithEmail(trimmedEmail, password, displayName.trim());
        if (!res.ok) {
          setErrorMsg(
            res.error ||
              (lang === 'hi' ? 'खाता नहीं बनाया जा सका।' : 'Could not create account.'),
          );
          return;
        }
        setPassword('');
        if (res.needsEmailConfirmation) {
          setSuccessMsg(
            lang === 'hi'
              ? 'खाता बन गया है! कृपया अपने ईमेल इनबॉक्स में भेजे गए लिंक से पुष्टि करें, फिर लॉगिन करें।'
              : 'Account created! Please check your email inbox to confirm your address, then sign in.',
          );
        } else {
          setSuccessMsg(
            lang === 'hi' ? 'खाता बन गया और लॉगिन हो गया।' : 'Account created and signed in.',
          );
          closeAuthModal();
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 py-6"
    >
      <div className="w-full max-w-md bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded bg-light-primary text-light-on-primary shrink-0">
              <Leaf className="w-5 h-5" aria-hidden="true" />
            </span>
            <div>
              <h2 id="auth-modal-title" className="font-headline text-title-lg text-light-primary">
                {tab === 'login'
                  ? lang === 'hi'
                    ? 'AGRINEXT में लॉगिन करें'
                    : 'Sign in to AGRINEXT'
                  : lang === 'hi'
                    ? 'नया खाता बनाएं'
                    : 'Create an Account'}
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                {lang === 'hi'
                  ? 'अपनी रिपोर्ट और खेत प्रोफ़ाइल सुरक्षित रूप से सहेजने के लिए।'
                  : 'Save your farm profile and crop reports securely in Supabase.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeAuthModal}
            aria-label={lang === 'hi' ? 'बंद करें' : 'Close'}
            className="inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant text-light-on-surface-variant hover:text-light-primary"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="grid grid-cols-2 gap-1 p-1 bg-light-surface-container-low border border-light-outline-variant rounded">
          <button
            type="button"
            onClick={() => {
              setTab('login');
              resetMessages();
            }}
            className={`min-h-[40px] rounded-sm font-label text-label-md transition-colors ${
              tab === 'login'
                ? 'bg-light-primary text-light-on-primary'
                : 'text-light-on-surface-variant hover:text-light-primary'
            }`}
          >
            {lang === 'hi' ? 'लॉगिन' : 'Sign In'}
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('signup');
              resetMessages();
            }}
            className={`min-h-[40px] rounded-sm font-label text-label-md transition-colors ${
              tab === 'signup'
                ? 'bg-light-primary text-light-on-primary'
                : 'text-light-on-surface-variant hover:text-light-primary'
            }`}
          >
            {lang === 'hi' ? 'नया खाता' : 'Sign Up'}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {tab === 'signup' && (
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface">
                {lang === 'hi' ? 'आपका नाम (वैकल्पिक)' : 'Your Name (Optional)'}
              </span>
              <input
                type="text"
                autoComplete="name"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder={lang === 'hi' ? 'जैसे: रमेश कुमार' : 'e.g. Ramesh Kumar'}
                className="min-h-[48px] px-3.5 bg-light-surface-container-lowest border border-light-outline rounded font-body text-body-md"
              />
            </label>
          )}

          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-light-on-surface">
              {lang === 'hi' ? 'ईमेल पता' : 'Email Address'}
            </span>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="min-h-[48px] px-3.5 bg-light-surface-container-lowest border border-light-outline rounded font-body text-body-md"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-light-on-surface">
              {lang === 'hi' ? 'पासवर्ड' : 'Password'}
            </span>
            <input
              type="password"
              required
              autoComplete={tab === 'login' ? 'current-password' : 'new-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={tab === 'signup' ? (lang === 'hi' ? 'कम से कम 6 अक्षर' : 'At least 6 characters') : '••••••••'}
              className="min-h-[48px] px-3.5 bg-light-surface-container-lowest border border-light-outline rounded font-body text-body-md"
            />
          </label>

          {errorMsg && (
            <p
              role="alert"
              className="p-3 rounded bg-light-error-container text-light-on-error-container font-body text-body-sm"
            >
              {errorMsg}
            </p>
          )}

          {successMsg && (
            <p
              role="status"
              className="p-3 rounded bg-success-container text-on-success-container font-body text-body-sm flex items-start gap-2"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{successMsg}</span>
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="min-h-[50px] px-6 bg-light-primary text-light-on-primary rounded font-label text-label-lg hover:bg-light-primary-container disabled:opacity-60 transition-colors"
          >
            {submitting
              ? lang === 'hi'
                ? 'कृपया प्रतीक्षा करें...'
                : 'Please wait...'
              : tab === 'login'
                ? lang === 'hi'
                  ? 'लॉगिन करें'
                  : 'Sign In'
                : lang === 'hi'
                  ? 'खाता बनाएं'
                  : 'Create Account'}
          </button>
        </form>

        <button
          type="button"
          onClick={closeAuthModal}
          className="min-h-[44px] px-4 rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-label text-label-md hover:border-light-primary transition-colors"
        >
          {lang === 'hi' ? 'बिना लॉगिन के डेमो देखें' : 'Continue in Demo Mode'}
        </button>
      </div>
    </div>
  );
};
