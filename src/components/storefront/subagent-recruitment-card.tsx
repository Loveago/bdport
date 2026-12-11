"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Users, Copy, Check, ArrowRight, Loader2, ExternalLink } from "lucide-react";

interface SubagentRecruitmentCardProps {
  initialEnabled: boolean;
  storeStatus: string;
  initialAffiliateCode: string;
  mainDomain: string;
}

/**
 * Dedicated storefront dashboard control allowing agents to toggle the
 * "Become a subagent" button on their public storefront and configure
 * sub-agent affiliate pricing.
 */
export function SubagentRecruitmentCard({
  initialEnabled,
  storeStatus,
  initialAffiliateCode,
  mainDomain,
}: SubagentRecruitmentCardProps) {
  const router = useRouter();
  const [enabled, setEnabled] = React.useState(initialEnabled);
  const [affiliateCode, setAffiliateCode] = React.useState(initialAffiliateCode);
  const [busy, setBusy] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const isStoreApproved = storeStatus === "ENABLED";

  const registerUrl = React.useMemo(() => {
    if (!affiliateCode) return "";
    if (typeof window !== "undefined") {
      const host = window.location.host;
      if (host.startsWith("localhost") || host.startsWith("127.0.0.1")) {
        return `http://${host}/register?ref=${encodeURIComponent(affiliateCode)}`;
      }
    }
    const protocol =
      mainDomain.startsWith("localhost") || mainDomain.startsWith("127.0.0.1")
        ? "http"
        : "https";
    return `${protocol}://${mainDomain}/register?ref=${encodeURIComponent(affiliateCode)}`;
  }, [affiliateCode, mainDomain]);

  async function toggleEnabled() {
    if (!isStoreApproved || busy) return;
    const next = !enabled;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/storefront/subagent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled: next }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to update sub-agent setting");
      setEnabled(Boolean(data.subagentEnabled));
      if (data.affiliateCode) {
        setAffiliateCode(data.affiliateCode);
      }
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update setting");
    } finally {
      setBusy(false);
    }
  }

  async function copyUrl() {
    if (!registerUrl) return;
    try {
      await navigator.clipboard.writeText(registerUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  }

  return (
    <div className="rounded-3xl border border-slate-200 dark:border-[#162740] bg-white dark:bg-[#0b1322] p-5 sm:p-6 shadow-xl space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border transition-colors ${
              enabled
                ? "border-[#00df82]/30 bg-[#00df82]/10 text-[#00df82]"
                : "border-slate-200 dark:border-[#162740] bg-slate-100 dark:bg-[#070d18] text-slate-400"
            }`}
          >
            <Users className="h-5 w-5" />
          </div>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-black uppercase tracking-wider text-slate-900 dark:text-white">
                Sub-Agent Recruitment Button
              </h2>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider border ${
                  enabled
                    ? "bg-[#00df82]/15 text-[#00df82] border-[#00df82]/30"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700"
                }`}
              >
                {enabled ? "Visible on Storefront" : "Hidden"}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-2xl">
              Show a <strong className="text-slate-700 dark:text-slate-200">&ldquo;🤝 Become a subagent&rdquo;</strong> button in your storefront header. Visitors who click it open registration with your affiliate code (<span className="font-mono font-bold text-[#00df82]">{affiliateCode || "—"}</span>) pre-applied so they register directly under you.
            </p>
          </div>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={enabled}
          disabled={!isStoreApproved || busy}
          onClick={toggleEnabled}
          className={`relative inline-flex h-8 w-14 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none disabled:opacity-40 disabled:cursor-not-allowed ${
            enabled ? "bg-[#00df82]" : "bg-slate-300 dark:bg-slate-700"
          }`}
          title={isStoreApproved ? "Toggle Become a subagent button" : "Storefront must be enabled first"}
        >
          {busy ? (
            <Loader2 className="h-4 w-4 animate-spin text-slate-900 mx-auto" />
          ) : (
            <span
              className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white dark:bg-[#060b13] shadow-lg transition duration-200 ease-in-out ${
                enabled ? "translate-x-6" : "translate-x-0.5"
              }`}
            />
          )}
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs text-rose-600 dark:text-rose-300">
          {error}
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-slate-200 dark:border-[#162740]">
        {registerUrl ? (
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate bg-slate-50 dark:bg-[#070d18] border border-slate-200 dark:border-[#162740] rounded-xl px-3 py-2 flex-1">
              {registerUrl}
            </span>
            <button
              type="button"
              onClick={copyUrl}
              className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 dark:border-[#162740] bg-slate-50 dark:bg-[#070d18] px-3 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-[#00df82]/40 transition cursor-pointer"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-[#00df82]" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? "Copied" : "Copy Link"}</span>
            </button>
            <a
              href={registerUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 dark:border-[#162740] bg-slate-50 dark:bg-[#070d18] text-slate-500 hover:text-[#00df82] transition"
              title="Preview registration link"
            >
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        ) : null}

        <Link
          href="/dashboard/affiliate"
          className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#00df82]/15 border border-[#00df82]/30 px-4 text-xs font-black text-emerald-700 dark:text-[#00df82] hover:bg-[#00df82]/25 transition"
        >
          <span>Set Sub-Agent Pricing</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
