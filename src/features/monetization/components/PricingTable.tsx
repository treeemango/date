"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";

interface PricingTableProps {
  onUpgrade: (priceId: string) => void;
  loading: boolean;
}

export function PricingTable({ onUpgrade, loading }: PricingTableProps) {
  const plans = [
    {
      name: "Free",
      price: "$0",
      features: ["5 matches per day", "Standard filters", "Basic messaging"],
      priceId: null,
      cta: "Current Plan",
    },
    {
      name: "Premium",
      price: "$9.99/mo",
      features: ["Unlimited matches", "Advanced filters", "See who likes you", "Priority matching"],
      priceId: "price_placeholder_premium", // User replaces this
      cta: "Upgrade Now",
      popular: true,
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto p-4">
      {plans.map((plan) => (
        <div
          key={plan.name}
          className={`relative p-8 rounded-3xl border ${plan.popular ? "border-rose-500 shadow-xl ring-2 ring-rose-500/20" : "border-zinc-200"
            } bg-white space-y-6 flex flex-col`}
        >
          {plan.popular && (
            <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-rose-500 text-white px-4 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
              Most Popular
            </span>
          )}

          <div className="space-y-2">
            <h3 className="text-xl font-bold text-zinc-900">{plan.name}</h3>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-extrabold">{plan.price}</span>
              {plan.priceId && <span className="text-zinc-500 text-sm">/month</span>}
            </div>
          </div>

          <ul className="space-y-3 flex-1">
            {plan.features.map((feature) => (
              <li key={feature} className="flex items-center gap-3 text-sm text-zinc-600">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5 text-rose-500">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                </svg>
                {feature}
              </li>
            ))}
          </ul>

          <Button
            className="w-full"
            variant={plan.popular ? "primary" : "outline"}
            onClick={() => plan.priceId && onUpgrade(plan.priceId)}
            disabled={!plan.priceId || loading}
          >
            {plan.cta}
          </Button>
        </div>
      ))}
    </div>
  );
}
