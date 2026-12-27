import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { GRADING_GUIDE, TESTIMONIALS, WHOLESALE_TIERS } from '../data/catalog';
import { CosmeticGrade } from '../types/store';
import { playTabSwitch } from '../utils/soundEffects';

interface GradingAndWholesaleProps {
  onOpenWholesale: () => void;
}

export function GradingAndWholesale({ onOpenWholesale }: GradingAndWholesaleProps) {
  const [activeGrade, setActiveGrade] = useState<CosmeticGrade>('Grade A');
  const current =
    GRADING_GUIDE.find((item) => item.grade === activeGrade) ?? GRADING_GUIDE[1];

  return (
    <section
      id="wholesale"
      className="border-t border-[#D8E2DC] bg-white py-16"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-12">
          {/* Left: Interactive Cosmetic Grading Guide */}
          <div className="lg:col-span-6">
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#070B08]">
              Transparent Cosmetic Grading
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#425249]">
              Every unit passes the same 27-point hardware test. Grades describe exterior cosmetics
              only so you never overpay for appearance inside a closet or back office.
            </p>

            <div
              role="tablist"
              aria-label="Cosmetic grade standards"
              className="mt-6 flex flex-wrap gap-1 rounded-lg bg-[#EAF0EC] p-1"
            >
              {GRADING_GUIDE.map((entry) => {
                const selected = entry.grade === activeGrade;
                return (
                  <button
                    key={entry.grade}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => {
                      playTabSwitch();
                      setActiveGrade(entry.grade);
                    }}
                    className={`flex-1 whitespace-nowrap rounded-md px-3 py-2 text-xs font-semibold transition-colors ${
                      selected
                        ? 'bg-[#050806] text-[#39FF14] shadow-xs'
                        : 'text-[#425249] hover:text-[#070B08]'
                    }`}
                  >
                    {entry.grade}
                  </button>
                );
              })}
            </div>

            <div className="mt-6 divide-y divide-[#D8E2DC] border-t border-b border-[#D8E2DC]">
              <div className="flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:justify-between">
                <span className="text-xs font-semibold tracking-wide text-[#5C6F64] uppercase">
                  Summary
                </span>
                <span className="text-sm font-semibold text-[#070B08] sm:text-right">
                  {current.tagline}
                </span>
              </div>
              <div className="flex flex-col gap-1 py-4 sm:flex-row sm:gap-8">
                <span className="w-28 shrink-0 text-xs font-semibold tracking-wide text-[#5C6F64] uppercase">
                  Display
                </span>
                <span className="text-sm leading-relaxed text-[#2C3A32]">
                  {current.screen}
                </span>
              </div>
              <div className="flex flex-col gap-1 py-4 sm:flex-row sm:gap-8">
                <span className="w-28 shrink-0 text-xs font-semibold tracking-wide text-[#5C6F64] uppercase">
                  Chassis
                </span>
                <span className="text-sm leading-relaxed text-[#2C3A32]">
                  {current.chassis}
                </span>
              </div>
              <div className="flex flex-col gap-1 py-4 sm:flex-row sm:gap-8">
                <span className="w-28 shrink-0 text-xs font-semibold tracking-wide text-[#5C6F64] uppercase">
                  Best For
                </span>
                <span className="text-sm leading-relaxed text-[#2C3A32]">
                  {current.bestFor}
                </span>
              </div>
              <div className="flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:justify-between">
                <span className="text-xs font-semibold tracking-wide text-[#5C6F64] uppercase">
                  Coverage
                </span>
                <span className="text-sm font-semibold text-[#065F46]">
                  {current.warranty}
                </span>
              </div>
            </div>
          </div>

          {/* Right: Bulk & Wholesale Program */}
          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-[#070B08]">
                Bulk &amp; Wholesale Procurement
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#425249]">
                Outfitting a call center, clinic, school district, or reseller pallet? Request a
                custom quote with matched configurations, BIOS asset tagging, and Net 30 terms for
                qualified US organizations.
              </p>

              <div className="mt-6 overflow-x-auto rounded-lg border border-[#D8E2DC]">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[#14532D] bg-[#050806] text-xs font-semibold text-white">
                    <tr>
                      <th className="px-4 py-3 text-[#39FF14]">Quantity</th>
                      <th className="px-4 py-3">Pricing</th>
                      <th className="px-4 py-3">Logistics &amp; Terms</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#D8E2DC]">
                    {WHOLESALE_TIERS.map((tier) => (
                      <tr key={tier.volume} className="bg-white">
                        <td className="font-mono whitespace-nowrap px-4 py-3.5 text-xs font-semibold text-[#070B08] tabular-nums">
                          {tier.volume}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-xs font-bold text-[#065F46]">
                          {tier.discount}
                        </td>
                        <td className="px-4 py-3.5 text-xs text-[#425249]">
                          {tier.shipping} · {tier.support}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#D8E2DC] pt-5">
              <div>
                <p className="text-xs text-[#5C6F64]">Direct B2B Desk</p>
                <p className="font-mono text-sm font-semibold text-[#070B08] tabular-nums">
                  1-800-555-0194 · Mon–Fri, 8:30 AM – 6 PM EST
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenWholesale}
                className="inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-md bg-[#39FF14] px-5 text-xs font-bold text-[#050806] transition-colors hover:bg-[#2BE00C]"
              >
                Request Volume Quote
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Attributable customer proof adjacent to grading & wholesale claims */}
        <div className="mt-14 border-t border-[#D8E2DC] pt-10">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {TESTIMONIALS.map((item) => (
              <blockquote key={item.name} className="flex flex-col justify-between">
                <p className="text-sm leading-relaxed text-[#2C3A32]">
                  &ldquo;{item.quote}&rdquo;
                </p>
                <footer className="mt-4 pt-3 text-xs text-[#5C6F64]">
                  <span className="font-semibold text-[#070B08]">{item.name}</span>
                  <span aria-hidden="true"> · </span>
                  <span>
                    {item.role}, {item.org}
                  </span>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
