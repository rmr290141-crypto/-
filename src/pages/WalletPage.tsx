import React, { useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Gem, Info, Send } from 'lucide-react';
import { GiftIcon } from '../components/common/GiftIcon';
import { useApp } from '../context/AppContext';
import { DIAMOND_PACKAGES_PREVIEW, GIFT_CATALOG } from '../data/mockData';

export function WalletPage() {
  const {
    t,
    language,
    currentUser,
    friends,
    transactions,
    claimSandboxDiamonds,
    sendGiftToFriend,
  } = useApp();

  const activeFriends = friends.filter((f) => !f.isPendingRequest);
  const [selectedFriendId, setSelectedFriendId] = useState(activeFriends[0]?.id ?? '');

  if (!currentUser) return null;

  const recipient = activeFriends.find((f) => f.id === selectedFriendId) ?? activeFriends[0];

  return (
    <div className="space-y-8">
      {/* Page Intro */}
      <div>
        <h2 className="text-2xl font-bold text-[#1A1329]">{t.wallet.title}</h2>
        <p className="text-sm text-[#53486B] mt-1">{t.wallet.subtitle}</p>
      </div>

      {/* Balance + Safe Architecture Notice */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-5 rounded-3xl bg-gradient-to-br from-purple-700 via-purple-600 to-pink-600 text-white p-6 flex flex-col justify-between gap-6">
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

        <div className="lg:col-span-7 rounded-3xl bg-white border border-[#EAE1F4] p-6 flex flex-col justify-center gap-3">
          <div className="flex items-center gap-2 text-purple-800 font-bold text-sm">
            <Info className="h-4 w-4 text-pink-600 shrink-0" />
            <span>{t.wallet.prototypeNoticeTitle}</span>
          </div>
          <p className="text-sm text-[#53486B] leading-relaxed">{t.wallet.prototypeNoticeBody}</p>
        </div>
      </div>

      {/* Sandbox Diamond Preview Packages (No real-money checkout) */}
      <section className="space-y-3">
        <h3 className="text-base font-bold text-[#1A1329]">{t.wallet.packagesTitle}</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {DIAMOND_PACKAGES_PREVIEW.map((pkg) => (
            <div
              key={pkg.id}
              className="bg-white rounded-2xl border border-[#EAE1F4] p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-1">
                <p className="text-xs text-[#6E6287]">{pkg.referenceTier}</p>
                <p className="text-xl font-bold text-[#1A1329] tabular-nums">
                  {pkg.diamonds.toLocaleString()} {t.wallet.diamondsUnit}
                </p>
                <p className="text-xs font-semibold text-pink-700 tabular-nums">
                  +{pkg.bonusDiamonds} {t.wallet.bonusLabel}
                </p>
                <p className="text-sm text-[#53486B] pt-1">
                  {language === 'bn' ? pkg.labelBn : pkg.label}
                </p>
              </div>
              <button
                onClick={() =>
                  claimSandboxDiamonds(
                    pkg.diamonds + pkg.bonusDiamonds,
                    pkg.label,
                    pkg.labelBn,
                  )
                }
                className="min-h-[42px] px-4 rounded-xl bg-[#F5EFFB] hover:bg-purple-100 text-purple-900 text-xs font-semibold transition-colors"
              >
                {t.wallet.simulateSandboxGrant}
              </button>
            </div>
          ))}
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
                  sendGiftToFriend(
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
                      <p className="text-xs text-[#6E6287]">{tx.timestamp}</p>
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
