'use client';

import { Check } from 'lucide-react';
import { PLANS } from '@/lib/access.js';

export default function AccessPlans({ plan, onPlanChange }) {
  return (
    <section className="mt-10">
      <div className="mb-4">
        <p className="text-xs uppercase tracking-[0.18em] text-emerald-400">Plany dostępu</p>
        <h2 className="mt-1 text-2xl font-black">Dopasuj widok do swojego planu</h2>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {PLANS.map((item) => {
          const active = plan === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onPlanChange(item.id)}
              className={`rounded-2xl border p-5 text-left transition ${active ? 'border-emerald-400 bg-emerald-400/10' : 'border-slate-800 bg-panel hover:border-slate-600'}`}
            >
              <div className="flex items-center justify-between">
                <h3 className="font-bold">{item.name}</h3>
                {active && <Check className="text-emerald-400" size={18} />}
              </div>
              <p className="mt-2 text-sm text-slate-400">{item.description}</p>
              <ul className="mt-3 space-y-1 text-xs text-slate-300">
                {item.features.map((feature) => <li key={feature}>• {feature}</li>)}
              </ul>
            </button>
          );
        })}
      </div>
    </section>
  );
}
