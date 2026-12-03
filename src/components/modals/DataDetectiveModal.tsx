'use client';

import { useMemo, useState } from 'react';
import { CheckCircle2, ShieldAlert, ShieldCheck, X } from 'lucide-react';
import { DETECTIVE_ANOMALIES } from '@/lib/catalog';
import { computeGlobalImpact } from '@/lib/metrics';
import { useMuseumStore } from '@/store/useMuseumStore';

export function DataDetectiveModal() {
  const activeModal = useMuseumStore((s) => s.activeModal);
  const exhibits = useMuseumStore((s) => s.exhibits);
  const simulatedAnomalyId = useMuseumStore((s) => s.simulatedAnomalyId);
  const auditDecisions = useMuseumStore((s) => s.auditDecisions);
  const setActiveModal = useMuseumStore((s) => s.setActiveModal);
  const setSimulatedAnomaly = useMuseumStore((s) => s.setSimulatedAnomaly);
  const submitAuditDecision = useMuseumStore((s) => s.submitAuditDecision);
  const addTokens = useMuseumStore((s) => s.addTokens);
  const jumpToYear = useMuseumStore((s) => s.jumpToYear);
  const enterWing = useMuseumStore((s) => s.enterWing);

  const [reason, setReason] = useState('');

  const activeAnomaly = useMemo(
    () => DETECTIVE_ANOMALIES.find((a) => a.id === simulatedAnomalyId) ?? null,
    [simulatedAnomalyId]
  );

  const cleanImpact = useMemo(() => computeGlobalImpact(exhibits, null), [exhibits]);
  const liveImpact = useMemo(
    () => computeGlobalImpact(exhibits, activeAnomaly),
    [exhibits, activeAnomaly]
  );

  if (activeModal !== 'detective') return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md">
      <div className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-emerald-400/30 bg-slate-950/95 p-6 shadow-2xl">
        <button
          type="button"
          onClick={() => setActiveModal(null)}
          aria-label="Fermer"
          className="absolute right-4 top-4 rounded-full bg-white/10 p-1.5 text-slate-300 hover:bg-white/20"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="font-mono-tech text-[11px] uppercase tracking-widest text-emerald-400">
          Data Detective · BGH Experts &amp; Conseils
        </div>
        <h2 className="mt-1 font-display text-2xl font-bold text-white">
          Audit &amp; Traçabilité de l&apos;Impact Global
        </h2>
        <p className="mt-1 font-mono-tech text-xs text-slate-400">
          Formule exacte : Σ round(impactScore × eraMultiplier) [×1.0 | ×1.25 | ×1.5]
        </p>

        {/* Anomaly Simulation Controls */}
        <div className="mt-4 rounded-2xl border border-white/15 bg-white/5 p-4">
          <div className="text-xs font-semibold text-slate-200">
            Rejouer une anomalie simulée (Avant / Après) :
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {DETECTIVE_ANOMALIES.map((anom) => (
              <button
                key={anom.id}
                type="button"
                onClick={() =>
                  setSimulatedAnomaly(simulatedAnomalyId === anom.id ? null : anom.id)
                }
                className={`rounded-xl px-3 py-1.5 text-xs font-medium transition ${
                  simulatedAnomalyId === anom.id
                    ? 'bg-rose-500 text-white'
                    : 'border border-white/15 bg-slate-900 text-slate-300 hover:bg-white/10'
                }`}
              >
                {simulatedAnomalyId === anom.id ? `Stop: ${anom.label}` : `Simuler: ${anom.label}`}
              </button>
            ))}
          </div>

          <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl border border-emerald-400/25 bg-emerald-500/10 p-3">
              <div className="text-slate-400">Référence saine</div>
              <div className="font-mono-tech text-lg font-bold text-emerald-300">
                {cleanImpact.totalImpact.toLocaleString('fr-FR')} pts
              </div>
            </div>
            <div
              className={`rounded-xl border p-3 ${
                liveImpact.isCorrupted
                  ? 'border-rose-400/40 bg-rose-500/15'
                  : 'border-white/10 bg-slate-900'
              }`}
            >
              <div className="text-slate-400">État actuel (Delta: {liveImpact.delta})</div>
              <div
                className={`font-mono-tech text-lg font-bold ${
                  liveImpact.isCorrupted ? 'text-rose-300' : 'text-white'
                }`}
              >
                {liveImpact.totalImpact.toLocaleString('fr-FR')} pts
              </div>
            </div>
          </div>

          {activeAnomaly && (
            <div className="mt-3 space-y-2 rounded-xl border border-rose-400/30 bg-rose-500/10 p-3">
              <div className="flex items-center gap-1.5 text-xs font-bold text-rose-200">
                <ShieldAlert className="h-4 w-4" />
                {activeAnomaly.description}
              </div>
              <input
                type="text"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Justification d'audit (ex: doublon détecté en 2038)..."
                className="w-full rounded-lg border border-white/15 bg-slate-950/70 px-3 py-1.5 text-xs text-white"
              />
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    submitAuditDecision({
                      anomalyId: activeAnomaly.id,
                      action: 'accepted-fix',
                      reason: reason || activeAnomaly.expectedFixLabel,
                      timestamp: Date.now(),
                    });
                    addTokens(20);
                    setReason('');
                  }}
                  className="flex items-center gap-1 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-bold text-slate-950"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Accepter la correction (+20 🪙)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    submitAuditDecision({
                      anomalyId: activeAnomaly.id,
                      action: 'flagged',
                      reason: reason || 'Signalé pour revue manuelle',
                      timestamp: Date.now(),
                    });
                    setReason('');
                  }}
                  className="rounded-lg border border-rose-400/40 px-3 py-1.5 text-xs text-rose-200"
                >
                  Signaler pour revue
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveModal(null);
                    if (activeAnomaly.affectedExhibitId.includes('2020')) {
                      enterWing('ocean');
                    } else {
                      jumpToYear(2038);
                    }
                  }}
                  className="rounded-lg border border-amber-300/40 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-200"
                >
                  Inspecter en Salle 3D →
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Raw Records Table */}
        <div className="mt-4 overflow-x-auto rounded-2xl border border-white/10">
          <table className="w-full text-left text-xs">
            <thead className="bg-white/5 font-mono-tech text-[11px] text-slate-400">
              <tr>
                <th className="p-2.5">Année</th>
                <th className="p-2.5">Artefact</th>
                <th className="p-2.5">Base × Mult</th>
                <th className="p-2.5 text-right">Impact</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {liveImpact.rows.map((r) => (
                <tr
                  key={r.id}
                  className={
                    r.status !== 'normal' ? 'bg-rose-500/15 text-rose-200' : 'text-slate-200'
                  }
                >
                  <td className="p-2.5 font-mono-tech">{r.year}</td>
                  <td className="p-2.5">{r.title}</td>
                  <td className="p-2.5 font-mono-tech">
                    {r.baseScore} × {r.multiplier}
                  </td>
                  <td className="p-2.5 text-right font-mono-tech font-bold">
                    {r.weightedScore.toLocaleString('fr-FR')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {auditDecisions.length > 0 && (
          <div className="mt-4 space-y-1.5">
            <div className="text-xs font-semibold text-slate-300">
              Historique des décisions (IndexedDB) :
            </div>
            {auditDecisions.slice(0, 3).map((d, i) => (
              <div
                key={i}
                className="flex items-center gap-2 rounded-lg bg-white/5 px-3 py-1.5 text-xs text-slate-300"
              >
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                <span className="font-mono-tech uppercase">{d.action}</span> — {d.reason}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
