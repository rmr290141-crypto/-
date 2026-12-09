import React, { useState } from 'react';
import { Check, Crown, Gem } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { VIP_PLANS } from '../data/mockData';

export function VipPage() {
  const { t, language, currentUser, activateVipPreview, deactivateVipPreview } = useApp();
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');

  if (!currentUser) return null;

  return (
    <div className="space-y-7">
      {/* Header + Billing Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#1A1329]">{t.vip.title}</h2>
          <p className="text-sm text-[#53486B] mt-1 max-w-2xl">{t.vip.subtitle}</p>
        </div>

        <div className="inline-flex p-1 bg-[#F4EFFA] rounded-2xl self-start">
          <button
            onClick={() => setBillingCycle('monthly')}
            className={`min-h-[40px] px-4 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
              billingCycle === 'monthly'
                ? 'bg-white text-[#1A1329] shadow-sm'
                : 'text-[#6E6287] hover:text-[#1A1329]'
            }`}
          >
            {t.vip.billingMonthly}
          </button>
          <button
            onClick={() => setBillingCycle('yearly')}
            className={`min-h-[40px] px-4 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
              billingCycle === 'yearly'
                ? 'bg-white text-[#1A1329] shadow-sm'
                : 'text-[#6E6287] hover:text-[#1A1329]'
            }`}
          >
            {t.vip.billingYearly}
          </button>
        </div>
      </div>

      {/* Current VIP Status Banner */}
      <div className="bg-white rounded-3xl border border-[#EAE1F4] p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="h-11 w-11 rounded-2xl bg-gradient-to-br from-purple-600 to-pink-600 text-white flex items-center justify-center">
            <Crown className="h-5 w-5" />
          </span>
          <div>
            <p className="text-xs text-[#6E6287]">{t.vip.currentPlanLabel}</p>
            <p className="text-base font-bold text-[#1A1329]">
              {currentUser.vipTier === 'none'
                ? t.vip.noPlan
                : language === 'bn'
                ? VIP_PLANS.find((p) => p.id === currentUser.vipTier)?.nameBn
                : VIP_PLANS.find((p) => p.id === currentUser.vipTier)?.name}
            </p>
          </div>
        </div>
        {currentUser.vipTier !== 'none' && (
          <button
            onClick={deactivateVipPreview}
            className="min-h-[40px] px-4 rounded-xl border border-[#E5D9F2] text-xs font-semibold text-[#53486B] hover:bg-[#FAF8FC]"
          >
            {t.vip.cancelPreview}
          </button>
        )}
      </div>

      {/* VIP Tiers Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {VIP_PLANS.map((plan) => {
          const isCurrent = currentUser.vipTier === plan.id;
          const refAmount =
            billingCycle === 'monthly' ? plan.monthlyDiamondsRef : plan.yearlyDiamondsRef;

          return (
            <article
              key={plan.id}
              className={`rounded-3xl bg-white border p-6 flex flex-col justify-between gap-6 ${
                isCurrent ? 'border-pink-500 ring-2 ring-pink-100' : 'border-[#EAE1F4]'
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`h-10 w-10 rounded-2xl bg-gradient-to-br ${plan.accentGradient} text-white flex items-center justify-center`}
                  >
                    <Crown className="h-5 w-5" />
                  </span>
                  {isCurrent && (
                    <span className="text-xs font-bold text-pink-700">{t.vip.activePlanBadge}</span>
                  )}
                </div>

                <div>
                  <h3 className="text-xl font-bold text-[#1A1329]">
                    {language === 'bn' ? plan.nameBn : plan.name}
                  </h3>
                  <p className="text-xs text-[#6E6287] mt-1">
                    {language === 'bn' ? plan.audienceBn : plan.audience}
                  </p>
                </div>

                <div className="pt-2 border-t border-[#F4EFFA]">
                  <p className="text-2xl font-bold text-[#1A1329] font-mono tabular-nums flex items-center gap-1.5">
                    <Gem className="h-5 w-5 text-pink-600" />
                    <span>{refAmount.toLocaleString()}</span>
                  </p>
                  <p className="text-xs text-[#6E6287] mt-0.5 tabular-nums">
                    +{plan.dailyBonusDiamonds} {t.vip.dailyBonus}
                  </p>
                </div>

                <ul className="space-y-2.5 pt-2">
                  {plan.perks.map((perk, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm text-[#4E3D6E]">
                      <Check className="h-4 w-4 text-purple-600 shrink-0 mt-0.5" />
                      <span>{language === 'bn' ? perk.bn : perk.en}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                onClick={() => activateVipPreview(plan.id, plan.dailyBonusDiamonds)}
                disabled={isCurrent}
                className={`w-full min-h-[46px] rounded-xl text-sm font-semibold transition-opacity ${
                  isCurrent
                    ? 'bg-[#F4EFFA] text-[#6E6287] cursor-default'
                    : `bg-gradient-to-r ${plan.accentGradient} text-white hover:opacity-95`
                }`}
              >
                {isCurrent ? t.vip.activePlanBadge : t.vip.activatePreview}
              </button>
            </article>
          );
        })}
      </div>

      {/* Prototype Disclaimer */}
      <p className="text-xs text-[#6E6287] bg-white border border-[#EAE1F4] rounded-2xl px-4 py-3">
        {t.vip.prototypeDisclaimer}
      </p>
    </div>
  );
}
