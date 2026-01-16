"use client";

import { useState } from "react";
import { PricingTable } from "@/features/monetization/components/PricingTable";

export default function UpgradePage() {
  const [loading, setLoading] = useState(false);

  const handleUpgrade = async (priceId: string) => {
    setLoading(true);
    try {
      const response = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ priceId }),
      });

      const { url, error } = await response.json();
      if (error) throw new Error(error);

      window.location.href = url;
    } catch (error) {
      console.error("Upgrade failed:", error);
      alert("Something went wrong with the checkout process.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-zinc-50 py-20 px-6">
      <div className="max-w-4xl mx-auto space-y-12 text-center">
        <div className="space-y-4">
          <h1 className="text-4xl font-extrabold text-zinc-900 tracking-tight sm:text-5xl">
            Upgrade to <span className="text-rose-500">Premium</span>
          </h1>
          <p className="max-w-2xl mx-auto text-lg text-zinc-600">
            Get 3x more matches, advanced filtering, and a badge on your profile.
          </p>
        </div>

        <PricingTable onUpgrade={handleUpgrade} loading={loading} />
      </div>
    </main>
  );
}
