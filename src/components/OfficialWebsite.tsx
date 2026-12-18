import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  Hospital as HospitalIcon,
  MessageSquare,
  PhoneCall,
  Route,
  ShieldAlert,
  WifiOff,
} from 'lucide-react';
import type { AppView } from './Navbar';

interface OfficialWebsiteProps {
  onNavigate: (view: AppView) => void;
}

export function OfficialWebsite({ onNavigate }: OfficialWebsiteProps) {
  return (
    <div className="space-y-16 pb-16">
      {/* Hero Section */}
      <section className="border-b border-[#E4DFD5] bg-gradient-to-b from-[#FAF8F4] to-[#F3EFE6]/60 pt-10 pb-14 sm:pt-16 sm:pb-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="space-y-6 lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#D4DFD9] bg-[#EAF2EE] px-3.5 py-1.5 text-xs font-semibold text-[#133C2E]">
                <span className="h-2 w-2 rounded-full bg-[#133C2E]" />
                Road Safety Hackathon Prototype • Simulated Demo
              </div>

              <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#1A1D1B] sm:text-5xl sm:leading-[1.12]">
                Right hospital. Ready team.{' '}
                <span className="text-[#133C2E]">Before the ambulance arrives.</span>
              </h1>

              <p className="max-w-2xl text-base leading-relaxed text-[#4B544F] sm:text-lg">
                After a highway crash, taking a patient to the closest clinic often leads to
                delayed secondary transfers when trauma equipment or specialists aren&apos;t
                available. LifeRoute coordinates emergency reporting, capability-aware hospital
                routing, and pre-arrival preparation in one fast workflow.
              </p>

              <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center">
                <button
                  type="button"
                  onClick={() => onNavigate('report')}
                  className="inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-xl bg-[#C83228] px-6 py-3.5 text-base font-semibold text-white shadow-sm transition-colors hover:bg-[#A8251C]"
                >
                  <ShieldAlert className="h-5 w-5" />
                  Request Demo Help
                  <ArrowRight className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('dashboard')}
                  className="inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-xl border border-[#133C2E] bg-white px-6 py-3.5 text-base font-semibold text-[#133C2E] transition-colors hover:bg-[#EAF2EE]"
                >
                  <Building2 className="h-5 w-5" />
                  Open Hospital Dashboard
                </button>
              </div>

              <p className="text-xs text-[#6E7772]">
                Zero-install web portal • Works with low-bandwidth SMS fallback • Demo environment
                only (does not contact 108/112)
              </p>
            </div>

            {/* Core Flow Visual Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-[#E4DFD5] bg-white p-6 shadow-sm">
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#6E7772]">
                    How LifeRoute Coordinates Care
                  </span>
                  <span className="rounded-full bg-[#EAF2EE] px-2.5 py-0.5 text-xs font-medium text-[#133C2E]">
                    3-Step Flow
                  </span>
                </div>

                <div className="space-y-4">
                  <div className="flex items-start gap-3.5 rounded-xl border border-[#E4DFD5] bg-[#FAF8F4] p-4">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FDF0EE] text-[#C83228] font-display font-bold text-sm">
                      1
                    </span>
                    <div>
                      <h3 className="font-display text-sm font-bold text-[#1A1D1B]">
                        Report in seconds
                      </h3>
                      <p className="mt-0.5 text-sm text-[#4B544F]">
                        Tap injury type and highway location—via web or compact SMS if data is down.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5 rounded-xl border border-[#E4DFD5] bg-[#FAF8F4] p-4">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EAF2EE] text-[#133C2E] font-display font-bold text-sm">
                      2
                    </span>
                    <div>
                      <h3 className="font-display text-sm font-bold text-[#1A1D1B]">
                        Match by capability, not just distance
                      </h3>
                      <p className="mt-0.5 text-sm text-[#4B544F]">
                        Routes to a ready hospital with CT, Trauma OT, or Blood Bank to avoid
                        secondary transfers.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5 rounded-xl border border-[#E4DFD5] bg-[#FAF8F4] p-4">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#133C2E] text-white font-display font-bold text-sm">
                      3
                    </span>
                    <div>
                      <h3 className="font-display text-sm font-bold text-[#1A1D1B]">
                        Prepare the trauma bay ahead of arrival
                      </h3>
                      <p className="mt-0.5 text-sm text-[#4B544F]">
                        Hospital teams see live ETA, injury checklist, and acknowledge readiness
                        before handover.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Problem & Evidence Section */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-8 max-w-2xl space-y-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#133C2E]">
            The Post-Crash Gap
          </span>
          <h2 className="font-display text-2xl font-bold text-[#1A1D1B] sm:text-3xl">
            Why &ldquo;nearest hospital&rdquo; isn&apos;t always the safest choice
          </h2>
          <p className="text-sm leading-relaxed text-[#4B544F] sm:text-base">
            Highway crashes often happen far from Level-1 trauma centers, in areas with patchy
            mobile internet and fragmented communication between bystanders, ambulances, and hospitals.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#E4DFD5] bg-white p-6">
            <p className="tabular-nums font-display text-3xl font-extrabold text-[#C83228]">
              36.3
            </p>
            <p className="mt-1 text-sm font-semibold text-[#1A1D1B]">
              Deaths per 100 road accidents
            </p>
            <p className="mt-2 text-xs leading-relaxed text-[#6E7772]">
              India&apos;s road crash severity rose from 21.6 (2005) to 36.3 (2024), making rapid
              post-crash trauma care critical.
            </p>
          </div>

          <div className="rounded-2xl border border-[#E4DFD5] bg-white p-6">
            <p className="tabular-nums font-display text-3xl font-extrabold text-[#133C2E]">
              54%
            </p>
            <p className="mt-1 text-sm font-semibold text-[#1A1D1B]">
              Ambulances exceeded 20-min response
            </p>
            <p className="mt-2 text-xs leading-relaxed text-[#6E7772]">
              2024 audit of 19 high-fatality Indian highway stretches found critical delays reaching
              crash sites.
            </p>
          </div>

          <div className="rounded-2xl border border-[#E4DFD5] bg-white p-6">
            <p className="tabular-nums font-display text-3xl font-extrabold text-[#133C2E]">
              26.7%
            </p>
            <p className="mt-1 text-sm font-semibold text-[#1A1D1B]">
              Surveyed facilities had required gear
            </p>
            <p className="mt-2 text-xs leading-relaxed text-[#6E7772]">
              When nearby clinics lack CT or surgical readiness, patients lose golden-hour minutes
              in secondary transfers.
            </p>
          </div>
        </div>
      </section>

      {/* Key Capabilities */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="rounded-2xl border border-[#E4DFD5] bg-white p-6 sm:p-10">
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="space-y-1.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#133C2E]">
                Built for Real Highway Conditions
              </span>
              <h2 className="font-display text-2xl font-bold text-[#1A1D1B]">
                Simple under pressure. Reliable on low bandwidth.
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('report')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#133C2E] hover:underline"
            >
              Try the interactive demo
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF2EE] text-[#133C2E]">
                <Route className="h-5 w-5" />
              </div>
              <h3 className="font-display text-base font-bold text-[#1A1D1B]">
                Capability-Aware Routing
              </h3>
              <p className="text-sm leading-relaxed text-[#4B544F]">
                Matches patient injury needs with hospital equipment, open trauma bays, and travel
                time.
              </p>
            </div>

            <div className="space-y-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF2EE] text-[#133C2E]">
                <WifiOff className="h-5 w-5" />
              </div>
              <h3 className="font-display text-base font-bold text-[#1A1D1B]">
                Compact SMS Fallback
              </h3>
              <p className="text-sm leading-relaxed text-[#4B544F]">
                Encodes vital crash details into a single structured SMS when mobile internet is
                unavailable.
              </p>
            </div>

            <div className="space-y-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF2EE] text-[#133C2E]">
                <HospitalIcon className="h-5 w-5" />
              </div>
              <h3 className="font-display text-base font-bold text-[#1A1D1B]">
                Pre-Arrival Preparation
              </h3>
              <p className="text-sm leading-relaxed text-[#4B544F]">
                Sends ETA and trauma bay checklists ahead of arrival so teams are ready at the door.
              </p>
            </div>

            <div className="space-y-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF2EE] text-[#133C2E]">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <h3 className="font-display text-base font-bold text-[#1A1D1B]">
                Handover Acknowledgement
              </h3>
              <p className="text-sm leading-relaxed text-[#4B544F]">
                Hospitals confirm readiness in one click—preventing blind arrivals and delays.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA Strip */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-6 rounded-2xl bg-[#133C2E] p-6 text-white sm:flex-row sm:items-center sm:p-10">
          <div className="max-w-xl space-y-2">
            <h2 className="font-display text-2xl font-bold">
              See the end-to-end coordination demo
            </h2>
            <p className="text-sm leading-relaxed text-white/80">
              Submit a simulated road emergency to see capability-based hospital matching, sample
              SMS generation, and live updates on the Hospital Dashboard.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => onNavigate('report')}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#C83228] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#A8251C]"
            >
              <MessageSquare className="h-4 w-4" />
              Start Demo Report
            </button>
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-white/10 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/20"
            >
              <Clock className="h-4 w-4" />
              Hospital View
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mx-auto max-w-6xl border-t border-[#E4DFD5] px-4 pt-8 text-xs text-[#6E7772] sm:px-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <p>
            <strong className="text-[#1A1D1B]">LifeRoute Prototype</strong> — Road Safety
            Hackathon Demo. Simulated data only; does not contact 108/112, hospitals, or phone
            numbers.
          </p>
          <p className="inline-flex items-center gap-1.5 text-[#4B544F]">
            <PhoneCall className="h-3.5 w-3.5" />
            Real emergency in India? Dial <strong>108</strong> or <strong>112</strong>.
          </p>
        </div>
      </footer>
    </div>
  );
}
