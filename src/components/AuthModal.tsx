import { FormEvent, useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Cloud,
  Eye,
  EyeOff,
  GraduationCap,
  KeyRound,
  Lock,
  LogIn,
  Mail,
  ShieldCheck,
  Sparkles,
  UserPlus,
  X,
} from 'lucide-react';
import { Language, StreamId, StudentProfile } from '../types';
import { STREAM_LABELS, TRANSLATIONS } from '../i18n';
import { SRI_LANKA_DISTRICTS } from '../data/zScoreData';
import {
  generateSaltHex,
  getInitials,
  hashPassword,
  normalizeIdentifier,
  verifyPassword,
} from '../utils/authUtils';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

type AuthMode = 'login' | 'signup' | 'reset' | 'cloud';

interface AuthModalProps {
  open: boolean;
  initialMode?: 'login' | 'signup';
  canDismissToGuest?: boolean;
  onClose: () => void;
  onContinueAsGuest: () => void;
  language: Language;
  accounts: StudentProfile[];
  onCreateAccount: (profile: StudentProfile) => void;
  onLoginSuccess: (profile: StudentProfile) => void;
  onUpdateAccountPassword: (userId: string, passwordHash: string, passwordSalt: string) => void;
}

export function AuthModal({
  open,
  initialMode = 'login',
  canDismissToGuest = true,
  onClose,
  onContinueAsGuest,
  language,
  accounts,
  onCreateAccount,
  onLoginSuccess,
  onUpdateAccountPassword,
}: AuthModalProps) {
  const t = TRANSLATIONS[language];
  const a = t.auth;

  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [fullName, setFullName] = useState('');
  const [stream, setStream] = useState<StreamId>('physical');
  const [district, setDistrict] = useState('colombo');
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);

  const [selectedProfileId, setSelectedProfileId] = useState<string>('');
  const [unlockPin, setUnlockPin] = useState('');

  // Supabase Cloud Auth state
  const [cloudTab, setCloudTab] = useState<'signin' | 'signup'>('signin');
  const [cloudEmail, setCloudEmail] = useState('');
  const [cloudPassword, setCloudPassword] = useState('');
  const [cloudFullName, setCloudFullName] = useState('');
  const [showCloudPassword, setShowCloudPassword] = useState(false);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setMode(initialMode === 'login' && accounts.length === 0 ? 'signup' : initialMode);
      setErrorMsg(null);
      setSuccessMsg(null);
      setPin('');
      setUnlockPin('');
      setCloudPassword('');
      setShowPin(false);
      setShowCloudPassword(false);
      setSelectedProfileId(accounts[0]?.id ?? '');
    }
  }, [open, initialMode, accounts]);

  if (!open) return null;

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setErrorMsg(null);
    setSuccessMsg(null);
    setPin('');
    setUnlockPin('');
    setCloudPassword('');
    setShowPin(false);
    setShowCloudPassword(false);
    if (next === 'reset' && !selectedProfileId && accounts.length > 0) {
      setSelectedProfileId(accounts[0].id);
    }
  };

  const getDistrictName = (districtId: string) => {
    const found = SRI_LANKA_DISTRICTS.find((d) => d.id === districtId);
    if (!found) return districtId;
    return language === 'en' ? found.nameEn : found.nameSi;
  };

  const selectedProfile =
    accounts.find((acc) => acc.id === selectedProfileId) ?? null;

  const handleSelectProfileCard = (profile: StudentProfile) => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setUnlockPin('');

    const hasPin = Boolean(profile.passwordHash && profile.passwordSalt);
    if (!hasPin) {
      onLoginSuccess(profile);
      return;
    }

    setSelectedProfileId(profile.id);
  };

  const handleUnlockProfileSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!selectedProfile) {
      setErrorMsg(a.errAccountNotFound);
      return;
    }

    const hasPin = Boolean(selectedProfile.passwordHash && selectedProfile.passwordSalt);
    if (!hasPin) {
      onLoginSuccess(selectedProfile);
      return;
    }

    if (!unlockPin) {
      setErrorMsg(a.errPinRequired);
      return;
    }

    setSubmitting(true);
    try {
      const valid = await verifyPassword(
        unlockPin,
        selectedProfile.passwordSalt ?? '',
        selectedProfile.passwordHash ?? ''
      );
      if (!valid) {
        setErrorMsg(a.errWrongPin);
        return;
      }
      onLoginSuccess(selectedProfile);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignupSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const cleanName = fullName.trim();
    const cleanPin = pin.trim();

    if (!cleanName) {
      setErrorMsg(a.errRequiredName);
      return;
    }

    if (cleanPin.length > 0 && !/^\d{4}$/.test(cleanPin)) {
      setErrorMsg(a.errPinFormat);
      return;
    }

    const normName = normalizeIdentifier(cleanName);
    const exists = accounts.some(
      (acc) => normalizeIdentifier(acc.fullName) === normName
    );
    if (exists) {
      setErrorMsg(a.errDuplicateAccount);
      return;
    }

    setSubmitting(true);
    try {
      let hash = '';
      let salt = '';
      if (cleanPin.length === 4) {
        salt = generateSaltHex();
        hash = await hashPassword(cleanPin, salt);
      }

      const profile: StudentProfile = {
        id: `stu-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        fullName: cleanName,
        stream,
        district,
        passwordHash: hash,
        passwordSalt: salt,
        createdAt: new Date().toISOString(),
      };
      onCreateAccount(profile);
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const targetAccount =
      accounts.find((acc) => acc.id === selectedProfileId) ?? accounts[0] ?? null;
    if (!targetAccount) {
      setErrorMsg(a.errAccountNotFound);
      return;
    }

    const cleanPin = pin.trim();
    if (cleanPin.length > 0 && !/^\d{4}$/.test(cleanPin)) {
      setErrorMsg(a.errPinFormat);
      return;
    }

    setSubmitting(true);
    try {
      if (cleanPin.length === 4) {
        const newSalt = generateSaltHex();
        const newHash = await hashPassword(cleanPin, newSalt);
        onUpdateAccountPassword(targetAccount.id, newHash, newSalt);
      } else {
        onUpdateAccountPassword(targetAccount.id, '', '');
      }
      setPin('');
      setUnlockPin('');
      setMode('login');
      setSuccessMsg(a.resetSuccessMsg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCloudAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!isSupabaseConfigured || !supabase) {
      setErrorMsg(
        language === 'en'
          ? 'Supabase cloud sync is not configured in environment variables.'
          : 'පරිසර විචල්‍ය වල Supabase සැකසුම් සම්පූර්ණ නැත.'
      );
      return;
    }

    const trimmedEmail = cloudEmail.trim();
    if (!trimmedEmail || !cloudPassword) {
      setErrorMsg(
        language === 'en'
          ? 'Please enter both email and password.'
          : 'කරුණාකර Email සහ Password යන දෙකම ඇතුළත් කරන්න.'
      );
      return;
    }

    if (cloudPassword.length < 6) {
      setErrorMsg(
        language === 'en'
          ? 'Password must be at least 6 characters.'
          : 'Password එක අවම වශයෙන් අක්ෂර 6ක් වත් තිබිය යුතුය.'
      );
      return;
    }

    setSubmitting(true);
    try {
      if (cloudTab === 'signin') {
        const { error } = await supabase.auth.signInWithPassword({
          email: trimmedEmail,
          password: cloudPassword,
        });
        if (error) {
          setErrorMsg(error.message);
          return;
        }
        setSuccessMsg(
          language === 'en'
            ? 'Signed in! Syncing your study progress...'
            : 'සාර්ථකව Sign In වුණා! ඔබගේ Study Data sync වෙමින් පවතී...'
        );
      } else {
        const displayName =
          cloudFullName.trim() || trimmedEmail.split('@')[0] || 'Student';
        const { data, error } = await supabase.auth.signUp({
          email: trimmedEmail,
          password: cloudPassword,
          options: {
            data: {
              full_name: displayName,
              stream,
              district,
            },
          },
        });
        if (error) {
          setErrorMsg(error.message);
          return;
        }
        if (!data.session) {
          setSuccessMsg(
            language === 'en'
              ? 'Account created! Check your email to confirm, then sign in.'
              : 'Account එක සෑදුවා! Email එක verify කර Sign In වන්න.'
          );
        } else {
          setSuccessMsg(
            language === 'en'
              ? 'Account created and synced to cloud!'
              : 'Account එක සාදා Cloud එකට sync වුණා!'
          );
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="w-full max-w-md my-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-6 pt-6 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              <GraduationCap className="w-4 h-4 shrink-0" />
              <span>{t.brandName}</span>
            </div>
            <h2
              id="auth-modal-title"
              className="text-lg font-bold text-slate-900 dark:text-slate-50"
            >
              {a.welcomeTitle}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              {a.welcomeSubtitle}
            </p>
          </div>
          {canDismissToGuest && (
            <button
              type="button"
              onClick={onClose}
              aria-label={a.closeBtn}
              className="p-2 rounded-lg text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        <div className="p-6 space-y-5">
          {/* Login / Create Profile / Cloud Sync Switcher */}
          {mode !== 'reset' && (
            <div className="grid grid-cols-3 p-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900">
              <button
                type="button"
                onClick={() => switchMode('login')}
                className={`inline-flex items-center justify-center gap-1 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  mode === 'login'
                    ? 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                <LogIn className="w-3.5 h-3.5 shrink-0" />
                <span>{a.tabLogin}</span>
              </button>
              <button
                type="button"
                onClick={() => switchMode('signup')}
                className={`inline-flex items-center justify-center gap-1 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  mode === 'signup'
                    ? 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                <UserPlus className="w-3.5 h-3.5 shrink-0" />
                <span>{a.tabSignup}</span>
              </button>
              <button
                type="button"
                onClick={() => switchMode('cloud')}
                className={`inline-flex items-center justify-center gap-1 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  mode === 'cloud'
                    ? 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                <Cloud className="w-3.5 h-3.5 shrink-0" />
                <span>Cloud</span>
              </button>
            </div>
          )}

          {/* Feedback Notices */}
          {errorMsg && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:text-rose-300"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div
              role="status"
              className="flex items-start gap-2.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-medium text-emerald-700 dark:text-emerald-300"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* SUPABASE CLOUD AUTH MODE */}
          {mode === 'cloud' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between rounded-lg bg-emerald-500/10 border border-emerald-500/25 px-3 py-2 text-[11px] text-emerald-800 dark:text-emerald-200">
                <span className="font-medium">
                  {language === 'en'
                    ? 'Syncs profile, syllabus, error logs & challenges across devices.'
                    : 'Profile, syllabus, error logs සහ challenges cloud එකේ sync කරයි.'}
                </span>
                <div className="flex items-center gap-1 shrink-0 ml-2">
                  <button
                    type="button"
                    onClick={() => {
                      setCloudTab('signin');
                      setErrorMsg(null);
                      setSuccessMsg(null);
                    }}
                    className={`px-2 py-1 rounded font-semibold ${
                      cloudTab === 'signin'
                        ? 'bg-emerald-600 text-white'
                        : 'text-emerald-700 dark:text-emerald-300'
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCloudTab('signup');
                      setErrorMsg(null);
                      setSuccessMsg(null);
                    }}
                    className={`px-2 py-1 rounded font-semibold ${
                      cloudTab === 'signup'
                        ? 'bg-emerald-600 text-white'
                        : 'text-emerald-700 dark:text-emerald-300'
                    }`}
                  >
                    Sign Up
                  </button>
                </div>
              </div>

              <form onSubmit={handleCloudAuthSubmit} className="space-y-3">
                {cloudTab === 'signup' && (
                  <div>
                    <label
                      htmlFor="cloud-fullname"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                    >
                      {a.fullNameLabel}
                    </label>
                    <input
                      id="cloud-fullname"
                      type="text"
                      value={cloudFullName}
                      onChange={(e) => setCloudFullName(e.target.value)}
                      placeholder={a.fullNamePlaceholder}
                      className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                )}

                <div>
                  <label
                    htmlFor="cloud-email"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                  >
                    Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      id="cloud-email"
                      type="email"
                      required
                      value={cloudEmail}
                      onChange={(e) => setCloudEmail(e.target.value)}
                      placeholder="student@example.com"
                      className="w-full pl-9 pr-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="cloud-password"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="cloud-password"
                      type={showCloudPassword ? 'text' : 'password'}
                      required
                      value={cloudPassword}
                      onChange={(e) => setCloudPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-3.5 pr-10 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCloudPassword((prev) => !prev)}
                      aria-label={showCloudPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                    >
                      {showCloudPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white transition-colors"
                >
                  <Cloud className="w-4 h-4 shrink-0" />
                  <span>
                    {cloudTab === 'signin'
                      ? 'Sign In & Sync Cloud'
                      : language === 'en'
                      ? 'Create Cloud Account'
                      : 'Cloud Account එකක් හදන්න'}
                  </span>
                </button>
              </form>
            </div>
          )}

          {/* PROFILE SWITCH / LOGIN MODE */}
          {mode === 'login' && (
            <div className="space-y-4">
              {accounts.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-5 text-center space-y-3">
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {a.noProfilesYet}
                  </p>
                  <button
                    type="button"
                    onClick={() => switchMode('signup')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>{a.tabSignup}</span>
                  </button>
                </div>
              ) : (
                <>
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                      {a.selectProfilePrompt}
                    </p>
                    <div className="space-y-2 max-h-56 overflow-y-auto pr-0.5">
                      {accounts.map((acc) => {
                        const hasPin = Boolean(acc.passwordHash && acc.passwordSalt);
                        const isSelected = selectedProfile?.id === acc.id && hasPin;
                        return (
                          <button
                            key={acc.id}
                            type="button"
                            onClick={() => handleSelectProfileCard(acc)}
                            className={`w-full text-left rounded-xl border px-3.5 py-2.5 flex items-center justify-between gap-3 transition-colors ${
                              isSelected
                                ? 'border-emerald-500 bg-emerald-500/10'
                                : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 hover:border-emerald-500/50 hover:bg-emerald-500/5'
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-emerald-600 text-white text-xs font-bold shrink-0">
                                {getInitials(acc.fullName)}
                              </span>
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                                  {acc.fullName}
                                </p>
                                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                                  {STREAM_LABELS[acc.stream][language]} ·{' '}
                                  {getDistrictName(acc.district)}
                                </p>
                              </div>
                            </div>

                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold shrink-0 whitespace-nowrap ${
                                hasPin
                                  ? 'bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                                  : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                              }`}
                            >
                              {hasPin ? (
                                <>
                                  <Lock className="w-3 h-3" />
                                  <span>{a.pinProtectedBadge}</span>
                                </>
                              ) : (
                                <>
                                  <Sparkles className="w-3 h-3" />
                                  <span>{a.oneClickBadge}</span>
                                </>
                              )}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {selectedProfile &&
                    Boolean(selectedProfile.passwordHash && selectedProfile.passwordSalt) && (
                      <form
                        onSubmit={handleUnlockProfileSubmit}
                        className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <label
                            htmlFor="auth-unlock-pin"
                            className="text-xs font-semibold text-slate-700 dark:text-slate-300 truncate"
                          >
                            {a.enterPinFor} {selectedProfile.fullName}
                          </label>
                          <button
                            type="button"
                            onClick={() => switchMode('reset')}
                            className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 hover:underline whitespace-nowrap shrink-0"
                          >
                            {a.forgotPinLink}
                          </button>
                        </div>

                        <div className="flex items-center gap-2">
                          <div className="relative flex-1">
                            <input
                              id="auth-unlock-pin"
                              type={showPin ? 'text' : 'password'}
                              inputMode="numeric"
                              value={unlockPin}
                              onChange={(e) => setUnlockPin(e.target.value)}
                              placeholder="••••"
                              className="w-full pl-3.5 pr-9 py-2.5 text-sm font-mono tracking-widest rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                            />
                            <button
                              type="button"
                              onClick={() => setShowPin((prev) => !prev)}
                              aria-label={showPin ? 'Hide PIN' : 'Show PIN'}
                              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                            >
                              {showPin ? (
                                <EyeOff className="w-4 h-4" />
                              ) : (
                                <Eye className="w-4 h-4" />
                              )}
                            </button>
                          </div>

                          <button
                            type="submit"
                            disabled={submitting}
                            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white transition-colors whitespace-nowrap shrink-0"
                          >
                            <LogIn className="w-3.5 h-3.5" />
                            <span>{a.loginSubmitBtn}</span>
                          </button>
                        </div>
                      </form>
                    )}
                </>
              )}
            </div>
          )}

          {/* CREATE PROFILE (SIGN UP) FORM */}
          {mode === 'signup' && (
            <form onSubmit={handleSignupSubmit} className="space-y-3.5">
              <div>
                <label
                  htmlFor="auth-signup-name"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                >
                  {a.fullNameLabel}
                </label>
                <input
                  id="auth-signup-name"
                  type="text"
                  required
                  maxLength={50}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={a.fullNamePlaceholder}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="auth-signup-stream"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                  >
                    {a.streamLabel}
                  </label>
                  <select
                    id="auth-signup-stream"
                    value={stream}
                    onChange={(e) => setStream(e.target.value as StreamId)}
                    className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="physical">{STREAM_LABELS.physical[language]}</option>
                    <option value="biological">{STREAM_LABELS.biological[language]}</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="auth-signup-district"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                  >
                    {a.districtLabel}
                  </label>
                  <select
                    id="auth-signup-district"
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    {SRI_LANKA_DISTRICTS.map((d) => (
                      <option key={d.id} value={d.id}>
                        {language === 'en' ? d.nameEn : d.nameSi}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="auth-signup-pin"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                >
                  {a.pinLabel}
                </label>
                <div className="relative">
                  <input
                    id="auth-signup-pin"
                    type={showPin ? 'text' : 'password'}
                    inputMode="numeric"
                    maxLength={4}
                    value={pin}
                    onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    placeholder={a.pinPlaceholder}
                    className="w-full pl-3.5 pr-10 py-2.5 text-sm font-mono tracking-widest rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPin((prev) => !prev)}
                    aria-label={showPin ? 'Hide PIN' : 'Show PIN'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                  >
                    {showPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  {a.pinOptionalHint}
                </p>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white transition-colors"
              >
                <UserPlus className="w-4 h-4 shrink-0" />
                <span>{a.signupSubmitBtn}</span>
              </button>
            </form>
          )}

          {/* RESET PROFILE PIN FORM */}
          {mode === 'reset' && (
            <form onSubmit={handleResetSubmit} className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-slate-100">
                  <KeyRound className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>{a.tabReset}</span>
                </span>
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className="text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:underline"
                >
                  {a.backToLoginLink}
                </button>
              </div>

              <div>
                <label
                  htmlFor="auth-reset-profile"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  {a.fullNameLabel}
                </label>
                <select
                  id="auth-reset-profile"
                  value={selectedProfileId}
                  onChange={(e) => setSelectedProfileId(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  {accounts.map((acc) => (
                    <option key={acc.id} value={acc.id}>
                      {acc.fullName} ({STREAM_LABELS[acc.stream][language]})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="auth-reset-pin"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  {a.newPinLabel}
                </label>
                <div className="relative">
                  <input
                    id="auth-reset-pin"
                    type={showPin ? 'text' : 'password'}
                    inputMode="numeric"
                    maxLength={4}
                    value={pin}
                    onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    placeholder={a.pinPlaceholder}
                    className="w-full pl-3.5 pr-10 py-2.5 text-sm font-mono tracking-widest rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPin((prev) => !prev)}
                    aria-label={showPin ? 'Hide PIN' : 'Show PIN'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                  >
                    {showPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  {a.removePinHint}
                </p>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white transition-colors"
              >
                <KeyRound className="w-4 h-4 shrink-0" />
                <span>{a.resetSubmitBtn}</span>
              </button>
            </form>
          )}

          {/* Continue as Guest */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
            <button
              type="button"
              onClick={onContinueAsGuest}
              className="w-full px-4 py-2.5 text-sm font-semibold rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              {a.continueAsGuestBtn}
            </button>
            <p className="text-[11px] text-center text-slate-500 dark:text-slate-400">
              {a.guestFootnote}
            </p>
            <div className="flex items-start gap-2 rounded-lg bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 px-3 py-2 text-[11px] text-slate-500 dark:text-slate-400">
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <span>{a.localIsolationHint}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
