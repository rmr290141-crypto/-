import React, { useState } from 'react';
import { Crown, KeyRound, Lock, LogOut, ShieldCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function MandatoryPasswordGate() {
  const { t, language, currentUser, changePassword, logout } = useApp();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!currentUser) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!currentPassword.trim()) {
      setError(t.profile.passwordIncorrectError);
      return;
    }
    if (newPassword.trim().length < 8) {
      setError(t.profile.newPasswordLabel);
      return;
    }
    if (newPassword !== confirmPassword) {
      setError(t.auth.invalidFields);
      return;
    }

    setSubmitting(true);
    try {
      const res = await changePassword(currentPassword, newPassword);
      if (!res.ok) {
        setError(res.error ?? t.profile.passwordIncorrectError);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8FC] flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl border border-[#EAE1F4] shadow-sm max-w-md w-full p-6 sm:p-8 space-y-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-purple-50 border border-purple-200 text-xs font-semibold text-purple-800">
            <Crown className="h-3.5 w-3.5 text-pink-600" />
            <span>{t.auth.mandatoryPasswordBadge}</span>
          </div>
          <h1 className="text-xl font-bold text-[#1A1329]">{t.auth.mandatoryPasswordTitle}</h1>
          <p className="text-xs text-[#53486B] leading-relaxed">
            {t.auth.mandatoryPasswordSubtitle}
          </p>
        </div>

        <div className="p-3.5 rounded-2xl bg-[#FAF8FC] border border-[#EAE1F4] flex items-center gap-3">
          <span className="h-10 w-10 rounded-xl bg-gradient-to-br from-purple-600 to-pink-600 text-white flex items-center justify-center shrink-0">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-bold text-[#1A1329] truncate">
              {language === 'bn' ? currentUser.nameBn : currentUser.name}
            </p>
            <p className="text-xs text-[#6E6287] font-mono truncate">
              {currentUser.phoneOrEmail} · {currentUser.bondhuId}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#4E3D6E] mb-1">
              {t.profile.currentPasswordLabel}
            </label>
            <div className="relative">
              <KeyRound className="h-4 w-4 text-[#8B7DA8] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-[#E5D9F2] bg-[#FAF8FC] text-sm text-[#1A1329] focus:outline-none focus:border-purple-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#4E3D6E] mb-1">
              {t.profile.newPasswordLabel}
            </label>
            <div className="relative">
              <Lock className="h-4 w-4 text-[#8B7DA8] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-[#E5D9F2] bg-[#FAF8FC] text-sm text-[#1A1329] focus:outline-none focus:border-purple-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#4E3D6E] mb-1">
              {t.profile.newPasswordLabel} (Confirm)
            </label>
            <div className="relative">
              <Lock className="h-4 w-4 text-[#8B7DA8] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-[#E5D9F2] bg-[#FAF8FC] text-sm text-[#1A1329] focus:outline-none focus:border-purple-600"
              />
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2.5"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[46px] rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white text-sm font-semibold hover:opacity-95 disabled:opacity-60"
          >
            {t.profile.changePasswordBtn}
          </button>
        </form>

        <button
          type="button"
          onClick={() => void logout()}
          className="w-full min-h-[40px] rounded-xl border border-[#E5D9F2] text-xs font-semibold text-[#53486B] hover:bg-[#F5EFFB] flex items-center justify-center gap-1.5"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>{t.nav.logout}</span>
        </button>
      </div>
    </div>
  );
}
