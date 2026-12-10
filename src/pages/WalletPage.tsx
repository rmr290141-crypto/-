import React, { useEffect, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  Gem,
  MessageCircle,
  Phone,
  Send,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { GiftIcon } from '../components/common/GiftIcon';
import { useApp } from '../context/AppContext';
import { GIFT_CATALOG } from '../data/mockData';
import { buildWhatsAppLink, validatePaymentPhone } from '../services/apiClient';

export function WalletPage() {
  const {
    t,
    language,
    currentUser,
    friends,
    paymentSettings,
    diamondPackages,
    paymentRequests,
    transactions,
    submitPaymentRequest,
    sendGiftToFriend,
    showToast,
  } = useApp();

  const activeFriends = friends.filter((f) => !f.isPendingRequest);
  const [selectedFriendId, setSelectedFriendId] = useState(activeFriends[0]?.id ?? '');

  const [selectedPkgId, setSelectedPkgId] = useState<string>('');
  const [payMethod, setPayMethod] = useState<'bkash' | 'nagad'>('bkash');
  const [senderNumber, setSenderNumber] = useState('');
  const [trxId, setTrxId] = useState('');
  const [payError, setPayError] = useState<string | null>(null);
  const [paySubmittedBanner, setPaySubmittedBanner] = useState(false);
  const [submittingPay, setSubmittingPay] = useState(false);

  useEffect(() => {
    if (diamondPackages.length > 0 && !diamondPackages.some((p) => p.id === selectedPkgId)) {
      setSelectedPkgId(diamondPackages[0].id);
    }
  }, [diamondPackages, selectedPkgId]);

  if (!currentUser) return null;

  const recipient = activeFriends.find((f) => f.id === selectedFriendId) ?? activeFriends[0];
  const selectedPkg = diamondPackages.find((p) => p.id === selectedPkgId) ?? diamondPackages[0];
  const activePayNumber =
    payMethod === 'bkash' ? paymentSettings.bkashNumber : paymentSettings.nagadNumber;

  const copyNumber = async (val: string) => {
    try {
      await navigator.clipboard.writeText(val);
      showToast(language === 'bn' ? `নম্বর কপি হয়েছে: ${val}` : `Copied: ${val}`);
    } catch {
      showToast(val);
    }
  };

  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPayError(null);
    setPaySubmittedBanner(false);

    if (!selectedPkg) return;
    if (!validatePaymentPhone(senderNumber)) {
      setPayError(t.wallet.invalidPaymentPhoneError);
      return;
    }
    const cleanTrx = trxId.trim().toUpperCase();
    if (!/^[A-Z0-9]{6,32}$/.test(cleanTrx)) {
      setPayError(t.wallet.invalidTrxError);
      return;
    }

    setSubmittingPay(true);
    try {
      const res = await submitPaymentRequest({
        packageId: selectedPkg.id,
        method: payMethod,
        senderNumber,
        trxId: cleanTrx,
      });
      if (!res.ok) {
        setPayError(res.error ?? t.auth.invalidFields);
        return;
      }
      setSenderNumber('');
      setTrxId('');
      setPaySubmittedBanner(true);
    } finally {
      setSubmittingPay(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Page Intro */}
      <div>
        <h2 className="text-2xl font-bold text-[#1A1329]">{t.wallet.title}</h2>
        <p className="text-sm text-[#53486B] mt-1">{t.wallet.subtitle}</p>
      </div>

      {/* Balance + Official Payment & WhatsApp Contact Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-4 rounded-3xl bg-gradient-to-br from-purple-700 via-purple-600 to-pink-600 text-white p-6 flex flex-col justify-between gap-6">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-purple-100">{t.wallet.currentBalance}</span>
            <Gem className="h-6 w-6 text-pink-200" />
          </div>
          <div>
            <p className="text-4xl font-bold font-mono tabular-nums">
              {currentUser.diamonds.toLocaleString()}
            </p>
            <p className="text-xs text-purple-100 mt-1">{t.wallet.diamondsUnit}</p>
          </div>
        </div>

        <div className="lg:col-span-8 rounded-3xl bg-white border border-[#EAE1F4] p-6 space-y-4">
          <div className="flex items-center gap-2 text-purple-900 font-bold text-sm">
            <ShieldCheck className="h-4 w-4 text-pink-600 shrink-0" />
            <span>{t.wallet.paymentNumbersTitle}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* bKash */}
            <div className="p-3.5 rounded-2xl bg-[#FAF8FC] border border-pink-200 space-y-1.5">
              <p className="text-xs font-semibold text-pink-700">{t.wallet.bkashLabel}</p>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono font-bold text-sm text-[#1A1329] tabular-nums">
                  {paymentSettings.bkashNumber}
                </span>
                <button
                  type="button"
                  onClick={() => void copyNumber(paymentSettings.bkashNumber)}
                  aria-label="Copy bKash"
                  className="h-8 w-8 rounded-lg bg-white border border-[#E5D9F2] flex items-center justify-center text-[#53486B] hover:text-purple-700"
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Nagad */}
            <div className="p-3.5 rounded-2xl bg-[#FAF8FC] border border-amber-200 space-y-1.5">
              <p className="text-xs font-semibold text-amber-800">{t.wallet.nagadLabel}</p>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono font-bold text-sm text-[#1A1329] tabular-nums">
                  {paymentSettings.nagadNumber}
                </span>
                <button
                  type="button"
                  onClick={() => void copyNumber(paymentSettings.nagadNumber)}
                  aria-label="Copy Nagad"
                  className="h-8 w-8 rounded-lg bg-white border border-[#E5D9F2] flex items-center justify-center text-[#53486B] hover:text-purple-700"
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* WhatsApp Contact */}
            <div className="p-3.5 rounded-2xl bg-emerald-50/60 border border-emerald-200 space-y-1.5">
              <p className="text-xs font-semibold text-emerald-800 flex items-center gap-1">
                <MessageCircle className="h-3.5 w-3.5" />
                <span>{t.wallet.whatsappSupportLabel}</span>
              </p>
              <p className="font-mono font-bold text-sm text-[#1A1329] tabular-nums">
                {paymentSettings.whatsappNumber}
              </p>
              <a
                href={buildWhatsAppLink(paymentSettings.whatsappNumber)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800 hover:underline"
              >
                <span>{t.wallet.whatsappContactBtn}</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>

          <p className="text-xs text-[#53486B] leading-relaxed">{t.wallet.paymentPendingHint}</p>
        </div>
      </div>

      {/* Diamond Packages + Manual Payment Verification Form */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-3">
          <h3 className="text-base font-bold text-[#1A1329]">{t.wallet.selectPackageLabel}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {diamondPackages.map((pkg) => {
              const isSelected = selectedPkg?.id === pkg.id;
              return (
                <button
                  key={pkg.id}
                  type="button"
                  onClick={() => setSelectedPkgId(pkg.id)}
                  className={`text-left rounded-2xl border p-4 transition-all space-y-1.5 ${
                    isSelected
                      ? 'bg-[#FAF5FF] border-purple-600 ring-2 ring-purple-200'
                      : 'bg-white border-[#EAE1F4] hover:border-purple-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-purple-800">
                      {language === 'bn' ? pkg.nameBn : pkg.name}
                    </span>
                    <span className="text-xs font-bold px-2 py-0.5 rounded-lg bg-pink-50 text-pink-700 tabular-nums">
                      ৳{pkg.priceBdt} {t.wallet.priceBdtUnit}
                    </span>
                  </div>
                  <p className="text-xl font-bold text-[#1A1329] tabular-nums">
                    {pkg.diamonds.toLocaleString()} {t.wallet.diamondsUnit}
                  </p>
                  <p className="text-xs font-semibold text-emerald-700 tabular-nums">
                    +{pkg.bonusDiamonds} {t.wallet.bonusLabel}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        <form
          onSubmit={handlePaymentSubmit}
          className="lg:col-span-5 bg-white rounded-3xl border border-[#EAE1F4] p-6 space-y-4"
        >
          <h3 className="text-base font-bold text-[#1A1329]">{t.wallet.requestTopupTitle}</h3>

          {selectedPkg && (
            <div className="p-3 rounded-2xl bg-[#FAF8FC] border border-[#EAE1F4] text-xs flex items-center justify-between">
              <span className="font-semibold text-[#1A1329]">
                {language === 'bn' ? selectedPkg.nameBn : selectedPkg.name} (
                {selectedPkg.diamonds + selectedPkg.bonusDiamonds} {t.wallet.diamondsUnit})
              </span>
              <span className="font-bold text-purple-800 tabular-nums">
                ৳{selectedPkg.priceBdt}
              </span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#4E3D6E] mb-1.5">
              {t.wallet.paymentMethodLabel}
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(['bkash', 'nagad'] as const).map((method) => (
                <button
                  key={method}
                  type="button"
                  onClick={() => setPayMethod(method)}
                  className={`min-h-[42px] rounded-xl border text-xs font-semibold transition-colors ${
                    payMethod === method
                      ? 'bg-[#1A1329] text-white border-[#1A1329]'
                      : 'bg-[#FAF8FC] text-[#4E3D6E] border-[#E5D9F2]'
                  }`}
                >
                  {method === 'bkash' ? t.wallet.bkashLabel : t.wallet.nagadLabel}
                </button>
              ))}
            </div>
            <p className="text-xs text-[#53486B] mt-2 flex items-center gap-1.5">
              <Phone className="h-3.5 w-3.5 text-pink-600" />
              <span>
                Send Money → <strong className="font-mono text-[#1A1329]">{activePayNumber}</strong>
              </span>
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#4E3D6E] mb-1">
              {t.wallet.senderNumberLabel}
            </label>
            <input
              type="text"
              value={senderNumber}
              onChange={(e) => setSenderNumber(e.target.value)}
              placeholder={t.wallet.senderNumberPlaceholder}
              className="w-full min-h-[42px] px-3.5 rounded-xl border border-[#E5D9F2] bg-[#FAF8FC] text-sm text-[#1A1329]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#4E3D6E] mb-1">
              {t.wallet.trxIdLabel}
            </label>
            <input
              type="text"
              value={trxId}
              onChange={(e) => setTrxId(e.target.value.toUpperCase())}
              placeholder={t.wallet.trxIdPlaceholder}
              className="w-full min-h-[42px] px-3.5 rounded-xl border border-[#E5D9F2] bg-[#FAF8FC] text-sm font-mono text-[#1A1329]"
            />
          </div>

          {payError && (
            <p className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
              {payError}
            </p>
          )}

          {paySubmittedBanner && (
            <div className="text-xs font-medium text-amber-900 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2.5 flex items-start gap-2">
              <Clock className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
              <span>{t.wallet.paymentPendingTitle}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submittingPay || !selectedPkg}
            className="w-full min-h-[44px] px-4 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white text-xs font-semibold hover:opacity-95 disabled:opacity-60"
          >
            {t.wallet.submitPaymentBtn}
          </button>
        </form>
      </section>

      {/* My Payment Requests Status */}
      <section className="space-y-3">
        <h3 className="text-base font-bold text-[#1A1329]">{t.wallet.myPaymentRequestsTitle}</h3>
        <div className="bg-white rounded-3xl border border-[#EAE1F4] divide-y divide-[#F5EFFB]">
          {paymentRequests.length === 0 ? (
            <p className="p-6 text-sm text-[#6E6287] text-center">
              {t.wallet.noPaymentRequests}
            </p>
          ) : (
            paymentRequests.map((req) => (
              <div
                key={req.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-0.5">
                  <p className="text-sm font-bold text-[#1A1329]">
                    {language === 'bn' ? req.packageNameBn : req.packageName} ·{' '}
                    <span className="tabular-nums">
                      {req.diamonds + req.bonusDiamonds} {t.wallet.diamondsUnit}
                    </span>
                  </p>
                  <p className="text-xs text-[#6E6287] font-mono">
                    {req.method.toUpperCase()} · {req.senderNumber} · TrxID: {req.trxId} · ৳
                    {req.amountBdt}
                  </p>
                </div>

                <span
                  className={`self-start sm:self-auto px-3 py-1 rounded-xl text-xs font-semibold flex items-center gap-1.5 ${
                    req.status === 'approved'
                      ? 'bg-emerald-50 text-emerald-700'
                      : req.status === 'rejected'
                      ? 'bg-rose-50 text-rose-700'
                      : 'bg-amber-50 text-amber-800'
                  }`}
                >
                  {req.status === 'approved' ? (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  ) : req.status === 'rejected' ? (
                    <XCircle className="h-3.5 w-3.5" />
                  ) : (
                    <Clock className="h-3.5 w-3.5" />
                  )}
                  <span>
                    {req.status === 'approved'
                      ? t.wallet.statusApproved
                      : req.status === 'rejected'
                      ? t.wallet.statusRejected
                      : t.wallet.statusPending}
                  </span>
                </span>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Virtual Gift Catalog */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="text-base font-bold text-[#1A1329]">{t.wallet.giftCatalogTitle}</h3>
          {recipient && (
            <div className="flex items-center gap-2">
              <label htmlFor="gift-recipient" className="text-xs font-semibold text-[#53486B]">
                {t.wallet.recipientLabel}:
              </label>
              <select
                id="gift-recipient"
                value={recipient.id}
                onChange={(e) => setSelectedFriendId(e.target.value)}
                className="min-h-[40px] px-3 rounded-xl bg-white border border-[#E5D9F2] text-xs font-semibold text-[#1A1329]"
              >
                {activeFriends.map((f) => (
                  <option key={f.id} value={f.id}>
                    {language === 'bn' ? f.nameBn : f.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          {GIFT_CATALOG.map((gift) => (
            <div
              key={gift.id}
              className="bg-white rounded-2xl border border-[#EAE1F4] p-4 flex flex-col justify-between gap-3"
            >
              <div className="flex items-center gap-3">
                <span className="h-11 w-11 rounded-2xl bg-[#F5EFFB] text-purple-700 flex items-center justify-center shrink-0">
                  <GiftIcon iconKey={gift.iconKey} className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#1A1329] truncate">
                    {language === 'bn' ? gift.nameBn : gift.name}
                  </p>
                  <p className="text-xs font-semibold text-pink-700 tabular-nums">
                    {gift.diamonds} {t.wallet.diamondsUnit}
                  </p>
                </div>
              </div>
              <button
                disabled={!recipient}
                onClick={() => {
                  if (!recipient) return;
                  void sendGiftToFriend(
                    gift,
                    language === 'bn' ? recipient.nameBn : recipient.name,
                    recipient.id,
                  );
                }}
                className="min-h-[40px] px-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white text-xs font-semibold hover:opacity-95 flex items-center justify-center gap-1.5"
              >
                <Send className="h-3.5 w-3.5" />
                <span>{t.wallet.sendGiftNow}</span>
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Diamond Ledger */}
      <section className="space-y-3">
        <h3 className="text-base font-bold text-[#1A1329]">{t.wallet.transactionsTitle}</h3>
        <div className="bg-white rounded-3xl border border-[#EAE1F4] divide-y divide-[#F5EFFB]">
          {transactions.length === 0 ? (
            <p className="p-6 text-sm text-[#6E6287] text-center">{t.wallet.noTransactions}</p>
          ) : (
            transactions.map((tx) => {
              const positive = tx.amount >= 0;
              return (
                <div key={tx.id} className="p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 ${
                        positive ? 'bg-emerald-50 text-emerald-700' : 'bg-pink-50 text-pink-700'
                      }`}
                    >
                      {positive ? (
                        <ArrowDownLeft className="h-4 w-4" />
                      ) : (
                        <ArrowUpRight className="h-4 w-4" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#1A1329] truncate">
                        {language === 'bn' ? tx.titleBn : tx.title}
                      </p>
                      <p className="text-xs text-[#6E6287]">
                        {(() => {
                          const d = new Date(tx.timestamp);
                          return Number.isNaN(d.getTime()) ? tx.timestamp : d.toLocaleString();
                        })()}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`text-sm font-bold font-mono tabular-nums shrink-0 ${
                      positive ? 'text-emerald-700' : 'text-pink-700'
                    }`}
                  >
                    {positive ? `+${tx.amount}` : tx.amount}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}
