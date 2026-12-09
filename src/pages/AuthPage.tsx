import React, { useRef, useState } from 'react';
import {
  Camera,
  Crown,
  Globe,
  KeyRound,
  Lock,
  Mail,
  MapPin,
  ShieldAlert,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react';
import { Avatar } from '../components/common/Avatar';
import { useApp } from '../context/AppContext';
import { ASSETS } from '../data/mockData';
import { validateEmailOrPhone } from '../services/apiClient';

interface FieldErrors {
  name?: string;
  phoneOrEmail?: string;
  password?: string;
  photo?: string;
}

const PRESET_AVATARS = [ASSETS.avatar2, ASSETS.avatar1, ASSETS.avatar3, ASSETS.avatar4];

export function AuthPage() {
  const {
    t,
    language,
    toggleLanguage,
    adminStatus,
    login,
    register,
    loginDemoUser,
    bootstrapSuperAdmin,
    loginAdmin,
    loginOwner,
  } = useApp();

  const [portalMode, setPortalMode] = useState<'standard' | 'privileged'>('standard');
  const [standardTab, setStandardTab] = useState<'login' | 'register'>('login');
  const [privilegedTab, setPrivilegedTab] = useState<'admin' | 'owner'>('admin');

  const [name, setName] = useState('');
  const [phoneOrEmail, setPhoneOrEmail] = useState('');
  const [password, setPassword] = useState('');
  const [city, setCity] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState<string>(ASSETS.avatar2);

  const [privName, setPrivName] = useState('');
  const [privEmail, setPrivEmail] = useState('');
  const [privPassword, setPrivPassword] = useState('');

  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const bannerText =
    language === 'bn'
      ? adminStatus.maintenanceBannerBn || adminStatus.maintenanceBanner
      : adminStatus.maintenanceBanner || adminStatus.maintenanceBannerBn;

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/') || file.size > 2 * 1024 * 1024) {
      setFieldErrors((prev) => ({ ...prev, photo: t.auth.photoInvalidError }));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setSelectedAvatar(reader.result);
        setFieldErrors((prev) => ({ ...prev, photo: undefined }));
      }
    };
    reader.readAsDataURL(file);
  };

  const validateStandardForm = (): boolean => {
    const nextErrors: FieldErrors = {};
    if (standardTab === 'register' && name.trim().length < 2) {
      nextErrors.name = t.auth.nameRequiredError;
    }
    if (!validateEmailOrPhone(phoneOrEmail)) {
      nextErrors.phoneOrEmail = t.auth.identifierInvalidError;
    }
    if (password.trim().length < 6) {
      nextErrors.password = t.auth.passwordLengthError;
    }
    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleStandardSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!validateStandardForm()) return;

    setSubmitting(true);
    try {
      if (standardTab === 'login') {
        const res = await login(phoneOrEmail, password);
        if (!res.ok) setFormError(res.error ?? t.auth.invalidFields);
      } else {
        const res = await register({
          name,
          phoneOrEmail,
          password,
          city,
          avatar: selectedAvatar,
        });
        if (!res.ok) setFormError(res.error ?? t.auth.invalidFields);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handlePrivilegedSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!validateEmailOrPhone(privEmail)) {
      setFormError(t.auth.identifierInvalidError);
      return;
    }

    if (privilegedTab === 'admin' && adminStatus.adminSetupRequired) {
      if (privPassword.trim().length < 8) {
        setFormError(t.profile.newPasswordLabel);
        return;
      }
      setSubmitting(true);
      try {
        const res = await bootstrapSuperAdmin({
          name: privName.trim() || 'Super Administrator',
          email: privEmail.trim(),
          password: privPassword,
        });
        if (!res.ok) setFormError(res.error ?? t.auth.unauthorizedAdminError);
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (!privPassword.trim()) {
      setFormError(t.auth.passwordLengthError);
      return;
    }

    setSubmitting(true);
    try {
      const res =
        privilegedTab === 'admin'
          ? await loginAdmin(privEmail, privPassword)
          : await loginOwner(privEmail, privPassword);
      if (!res.ok) setFormError(res.error ?? t.auth.invalidFields);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoUser = async () => {
    setFormError(null);
    setSubmitting(true);
    try {
      const res = await loginDemoUser();
      if (!res.ok) setFormError(res.error ?? t.auth.invalidFields);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8FC] flex flex-col">
      {bannerText && (
        <div className="bg-[#1A1329] text-white text-xs font-medium px-4 py-2 text-center">
          {bannerText}
        </div>
      )}

      {/* Clean Top Bar */}
      <header className="w-full max-w-6xl mx-auto px-4 sm:px-8 py-4 flex items-center justify-between gap-6">
        <div className="flex items-center gap-2.5">
          <span className="h-9 w-9 rounded-xl bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center text-white font-bold text-sm shadow-sm">
            CB
          </span>
          <span className="font-bold text-lg text-[#1A1329] whitespace-nowrap">
            {t.appName}
          </span>
        </div>

        <button
          onClick={toggleLanguage}
          className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white border border-[#E5D9F2] text-xs font-semibold text-[#4E3D6E] hover:bg-[#F5EFFB] flex items-center gap-2 transition-colors whitespace-nowrap"
        >
          <Globe className="h-4 w-4 text-purple-600" />
          <span>{t.switchLangLabel}</span>
        </button>
      </header>

      {/* Main Split Container */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-8 py-6 lg:py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Left Brand Showcase */}
        <section className="lg:col-span-6 space-y-6">
          <div className="space-y-3">
            <p className="text-xs font-semibold text-pink-700 tracking-wide">
              {t.appTagline}
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[#1A1329] leading-tight">
              {t.auth.welcomeTitle}
            </h1>
            <p className="text-base text-[#53486B] leading-relaxed max-w-xl">
              {t.auth.welcomeSubtitle}
            </p>
          </div>

          <div className="rounded-3xl overflow-hidden border border-[#EAE1F4] bg-white shadow-sm">
            <img
              src={ASSETS.heroCommunity}
              alt={t.appName}
              referrerPolicy="no-referrer"
              className="w-full h-56 sm:h-72 object-cover"
            />
          </div>

          <div className="flex items-start gap-3 text-xs text-[#6E6287] leading-relaxed">
            <ShieldCheck className="h-4 w-4 text-purple-600 shrink-0 mt-0.5" />
            <p>{t.auth.backendNote}</p>
          </div>
        </section>

        {/* Right Auth Form Card */}
        <section className="lg:col-span-6">
          <div className="bg-white rounded-3xl border border-[#EAE1F4] p-6 sm:p-8 shadow-sm max-w-lg mx-auto lg:ml-auto">
            {portalMode === 'standard' ? (
              <>
                {/* Standard User Segmented Mode Toggle (Public signup is strictly ordinary User only) */}
                <div className="grid grid-cols-2 gap-1 p-1 bg-[#F4EFFA] rounded-2xl mb-6">
                  <button
                    type="button"
                    onClick={() => {
                      setStandardTab('login');
                      setFormError(null);
                      setFieldErrors({});
                    }}
                    className={`min-h-[44px] rounded-xl text-sm font-semibold transition-all whitespace-nowrap ${
                      standardTab === 'login'
                        ? 'bg-white text-[#1A1329] shadow-sm'
                        : 'text-[#6E6287] hover:text-[#1A1329]'
                    }`}
                  >
                    {t.auth.loginTab}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setStandardTab('register');
                      setFormError(null);
                      setFieldErrors({});
                    }}
                    className={`min-h-[44px] rounded-xl text-sm font-semibold transition-all whitespace-nowrap ${
                      standardTab === 'register'
                        ? 'bg-white text-[#1A1329] shadow-sm'
                        : 'text-[#6E6287] hover:text-[#1A1329]'
                    }`}
                  >
                    {t.auth.registerTab}
                  </button>
                </div>

                {standardTab === 'register' && !adminStatus.publicRegistrationEnabled ? (
                  <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 font-medium mb-4">
                    {t.auth.registrationDisabledNote}
                  </div>
                ) : (
                  <form onSubmit={handleStandardSubmit} noValidate className="space-y-4">
                    {standardTab === 'register' && (
                      <>
                        {/* Profile Photo Picker & Upload */}
                        <div className="p-3.5 rounded-2xl bg-[#FAF8FC] border border-[#EAE1F4] space-y-3">
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3">
                              <Avatar
                                src={selectedAvatar}
                                name={name || 'CB'}
                                size="lg"
                              />
                              <div>
                                <p className="text-xs font-semibold text-[#1A1329]">
                                  {t.auth.photoLabel}
                                </p>
                                <p className="text-[11px] text-[#6E6287]">
                                  {t.auth.photoOrPresetLabel}
                                </p>
                              </div>
                            </div>
                            <input
                              ref={fileInputRef}
                              type="file"
                              accept="image/*"
                              onChange={handlePhotoChange}
                              className="hidden"
                            />
                            <button
                              type="button"
                              onClick={() => fileInputRef.current?.click()}
                              className="min-h-[38px] px-3 rounded-xl bg-white border border-[#E5D9F2] hover:bg-[#F5EFFB] text-xs font-semibold text-purple-800 flex items-center gap-1.5 whitespace-nowrap"
                            >
                              <Camera className="h-3.5 w-3.5" />
                              <span>{t.auth.photoUploadBtn}</span>
                            </button>
                          </div>

                          <div className="flex items-center gap-2">
                            {PRESET_AVATARS.map((av, idx) => (
                              <button
                                key={av}
                                type="button"
                                onClick={() => {
                                  setSelectedAvatar(av);
                                  setFieldErrors((prev) => ({ ...prev, photo: undefined }));
                                }}
                                aria-label={`Avatar ${idx + 1}`}
                                className={`rounded-full p-0.5 border-2 transition-colors ${
                                  selectedAvatar === av
                                    ? 'border-pink-600'
                                    : 'border-transparent hover:border-purple-300'
                                }`}
                              >
                                <img
                                  src={av}
                                  alt=""
                                  referrerPolicy="no-referrer"
                                  className="h-9 w-9 rounded-full object-cover"
                                />
                              </button>
                            ))}
                          </div>

                          {fieldErrors.photo && (
                            <p className="text-xs font-medium text-rose-700">{fieldErrors.photo}</p>
                          )}
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-[#4E3D6E] mb-1.5">
                            {t.auth.fullNameLabel}
                          </label>
                          <div className="relative">
                            <UserIcon className="h-4 w-4 text-[#8B7DA8] absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <input
                              type="text"
                              value={name}
                              onChange={(e) => {
                                setName(e.target.value);
                                setFieldErrors((p) => ({ ...p, name: undefined }));
                              }}
                              placeholder={t.auth.fullNamePlaceholder}
                              className={`w-full min-h-[46px] pl-10 pr-4 rounded-xl border bg-[#FAF8FC] text-sm text-[#1A1329] focus:outline-none focus:bg-white ${
                                fieldErrors.name
                                  ? 'border-rose-400 focus:border-rose-600'
                                  : 'border-[#E5D9F2] focus:border-purple-600'
                              }`}
                            />
                          </div>
                          {fieldErrors.name && (
                            <p className="text-xs font-medium text-rose-700 mt-1">{fieldErrors.name}</p>
                          )}
                        </div>
                      </>
                    )}

                    <div>
                      <label className="block text-xs font-semibold text-[#4E3D6E] mb-1.5">
                        {t.auth.phoneOrEmailLabel}
                      </label>
                      <div className="relative">
                        <Mail className="h-4 w-4 text-[#8B7DA8] absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={phoneOrEmail}
                          onChange={(e) => {
                            setPhoneOrEmail(e.target.value);
                            setFieldErrors((p) => ({ ...p, phoneOrEmail: undefined }));
                          }}
                          placeholder={t.auth.phoneOrEmailPlaceholder}
                          className={`w-full min-h-[46px] pl-10 pr-4 rounded-xl border bg-[#FAF8FC] text-sm text-[#1A1329] focus:outline-none focus:bg-white ${
                            fieldErrors.phoneOrEmail
                              ? 'border-rose-400 focus:border-rose-600'
                              : 'border-[#E5D9F2] focus:border-purple-600'
                          }`}
                        />
                      </div>
                      {fieldErrors.phoneOrEmail && (
                        <p className="text-xs font-medium text-rose-700 mt-1">
                          {fieldErrors.phoneOrEmail}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#4E3D6E] mb-1.5">
                        {t.auth.passwordLabel}
                      </label>
                      <div className="relative">
                        <Lock className="h-4 w-4 text-[#8B7DA8] absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="password"
                          value={password}
                          onChange={(e) => {
                            setPassword(e.target.value);
                            setFieldErrors((p) => ({ ...p, password: undefined }));
                          }}
                          placeholder={t.auth.passwordPlaceholder}
                          className={`w-full min-h-[46px] pl-10 pr-4 rounded-xl border bg-[#FAF8FC] text-sm text-[#1A1329] focus:outline-none focus:bg-white ${
                            fieldErrors.password
                              ? 'border-rose-400 focus:border-rose-600'
                              : 'border-[#E5D9F2] focus:border-purple-600'
                          }`}
                        />
                      </div>
                      {fieldErrors.password && (
                        <p className="text-xs font-medium text-rose-700 mt-1">
                          {fieldErrors.password}
                        </p>
                      )}
                    </div>

                    {standardTab === 'register' && (
                      <div>
                        <label className="block text-xs font-semibold text-[#4E3D6E] mb-1.5">
                          {t.auth.cityLabel}
                        </label>
                        <div className="relative">
                          <MapPin className="h-4 w-4 text-[#8B7DA8] absolute left-3.5 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                            placeholder={t.auth.cityPlaceholder}
                            className="w-full min-h-[46px] pl-10 pr-4 rounded-xl border border-[#E5D9F2] bg-[#FAF8FC] text-sm text-[#1A1329] focus:outline-none focus:border-purple-600 focus:bg-white"
                          />
                        </div>
                      </div>
                    )}

                    {formError && (
                      <p
                        role="alert"
                        className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2.5"
                      >
                        {formError}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full min-h-[48px] rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white text-sm font-semibold hover:opacity-95 active:scale-[0.99] transition-all shadow-sm disabled:opacity-60"
                    >
                      {standardTab === 'login' ? t.auth.loginBtn : t.auth.registerBtn}
                    </button>
                  </form>
                )}

                {/* User-Only Quick Prototype Access + Protected Portal Link */}
                <div className="mt-6 pt-5 border-t border-[#F2ECF9] space-y-3">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleDemoUser}
                    className="w-full min-h-[44px] px-4 py-2 rounded-xl border border-[#E5D9F2] bg-[#FAF8FC] hover:bg-[#F2E9FB] text-xs font-semibold text-[#4E3D6E] transition-colors"
                  >
                    {t.auth.demoUserBtn}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setPortalMode('privileged');
                      setFormError(null);
                    }}
                    className="w-full min-h-[42px] px-4 py-2 rounded-xl bg-[#1A1329] hover:bg-[#2C2144] text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
                  >
                    <KeyRound className="h-3.5 w-3.5 text-pink-400" />
                    <span>{t.auth.privilegedPortalToggle}</span>
                  </button>
                </div>
              </>
            ) : (
              /* Protected Admin & Owner Authentication Portal */
              <div className="space-y-5">
                <div className="grid grid-cols-2 gap-1 p-1 bg-[#F4EFFA] rounded-2xl">
                  <button
                    type="button"
                    onClick={() => {
                      setPrivilegedTab('admin');
                      setFormError(null);
                    }}
                    className={`min-h-[42px] rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${
                      privilegedTab === 'admin'
                        ? 'bg-[#1A1329] text-white shadow-sm'
                        : 'text-[#6E6287] hover:text-[#1A1329]'
                    }`}
                  >
                    <ShieldAlert className="h-3.5 w-3.5" />
                    <span>{t.auth.adminPortalTab}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPrivilegedTab('owner');
                      setFormError(null);
                    }}
                    className={`min-h-[42px] rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${
                      privilegedTab === 'owner'
                        ? 'bg-[#1A1329] text-white shadow-sm'
                        : 'text-[#6E6287] hover:text-[#1A1329]'
                    }`}
                  >
                    <Crown className="h-3.5 w-3.5" />
                    <span>{t.auth.ownerPortalTab}</span>
                  </button>
                </div>

                <div className="p-4 rounded-2xl bg-[#FAF8FC] border border-[#E5D9F2] space-y-1">
                  <h2 className="text-sm font-bold text-[#1A1329]">
                    {privilegedTab === 'admin'
                      ? adminStatus.adminSetupRequired
                        ? t.auth.adminBootstrapTitle
                        : t.auth.adminLoginTitle
                      : t.auth.ownerLoginTitle}
                  </h2>
                  <p className="text-xs text-[#53486B] leading-relaxed">
                    {privilegedTab === 'admin'
                      ? adminStatus.adminSetupRequired
                        ? t.auth.adminBootstrapSubtitle
                        : t.auth.adminLoginSubtitle
                      : t.auth.ownerLoginSubtitle}
                  </p>
                </div>

                <form onSubmit={handlePrivilegedSubmit} noValidate className="space-y-4">
                  {privilegedTab === 'admin' && adminStatus.adminSetupRequired && (
                    <div>
                      <label className="block text-xs font-semibold text-[#4E3D6E] mb-1.5">
                        {t.auth.adminNameLabel}
                      </label>
                      <input
                        type="text"
                        value={privName}
                        onChange={(e) => setPrivName(e.target.value)}
                        placeholder="Super Administrator"
                        className="w-full min-h-[46px] px-4 rounded-xl border border-[#E5D9F2] bg-[#FAF8FC] text-sm text-[#1A1329] focus:outline-none focus:border-purple-600 focus:bg-white"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-[#4E3D6E] mb-1.5">
                      {t.auth.adminEmailLabel}
                    </label>
                    <div className="relative">
                      <Mail className="h-4 w-4 text-[#8B7DA8] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        value={privEmail}
                        onChange={(e) => setPrivEmail(e.target.value)}
                        placeholder="admin@example.com"
                        className="w-full min-h-[46px] pl-10 pr-4 rounded-xl border border-[#E5D9F2] bg-[#FAF8FC] text-sm text-[#1A1329] focus:outline-none focus:border-purple-600 focus:bg-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#4E3D6E] mb-1.5">
                      {t.auth.passwordLabel}
                    </label>
                    <div className="relative">
                      <Lock className="h-4 w-4 text-[#8B7DA8] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="password"
                        value={privPassword}
                        onChange={(e) => setPrivPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full min-h-[46px] pl-10 pr-4 rounded-xl border border-[#E5D9F2] bg-[#FAF8FC] text-sm text-[#1A1329] focus:outline-none focus:border-purple-600 focus:bg-white"
                      />
                    </div>
                  </div>

                  {formError && (
                    <p
                      role="alert"
                      className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2.5"
                    >
                      {formError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full min-h-[48px] rounded-xl bg-[#1A1329] hover:bg-[#2C2144] text-white text-sm font-semibold transition-all shadow-sm disabled:opacity-60"
                  >
                    {privilegedTab === 'admin'
                      ? adminStatus.adminSetupRequired
                        ? t.auth.adminBootstrapBtn
                        : t.auth.adminLoginBtn
                      : t.auth.ownerLoginBtn}
                  </button>
                </form>

                <button
                  type="button"
                  onClick={() => {
                    setPortalMode('standard');
                    setFormError(null);
                  }}
                  className="w-full min-h-[40px] rounded-xl border border-[#E5D9F2] text-xs font-semibold text-[#4E3D6E] hover:bg-[#F5EFFB] transition-colors"
                >
                  {t.auth.standardPortalToggle}
                </button>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
