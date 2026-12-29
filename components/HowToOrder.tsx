import Icon, { WhatsAppIcon } from "./Icon";

const steps = [
  { icon: "palette", title: "Pick your sofa", desc: "Choose the size and colour. The price updates as you go." },
  { icon: "whatsapp", title: "Order on WhatsApp", desc: "One tap sends us your order. A real person confirms it and books your delivery." },
  { icon: "cash", title: "Pay on delivery", desc: "No deposit, no card details. Pay cash when your sofa arrives." },
];

/** Step icon, optically balanced: the solid WhatsApp glyph is drawn smaller than the outline icons. */
function StepIcon({ name, large = false }: { name: string; large?: boolean }) {
  if (name === "whatsapp") {
    return <WhatsAppIcon className={large ? "h-[21px] w-[21px]" : "h-[18px] w-[18px]"} />;
  }
  return <Icon name={name} className={large ? "h-[26px] w-[26px]" : "h-[22px] w-[22px]"} strokeWidth={1.6} />;
}

export default function HowToOrder({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return (
      <ol className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-5">
        {steps.map((s, i) => (
          <li
            key={s.title}
            className="card card-line p-7 md:p-8"
          >
            <div className="flex items-center justify-between">
              <span className="icon-chip">
                <StepIcon name={s.icon} large />
              </span>
              <span className="font-display text-[2.5rem] font-medium leading-none text-navy/10">
                0{i + 1}
              </span>
            </div>
            <p className="mt-7 font-body text-[11px] font-semibold uppercase tracking-[0.2em] text-coral-deep">Step {i + 1}</p>
            <h3 className="mt-2 font-display text-[1.65rem] font-semibold leading-tight text-navy">{s.title}</h3>
            <p className="mt-2 font-body text-sm leading-relaxed text-graphite/70">{s.desc}</p>
          </li>
        ))}
      </ol>
    );
  }

  return (
    <ol className="grid gap-4 md:grid-cols-3 md:gap-6">
      {steps.map((s, i) => (
        <li key={s.title} className="card card-line p-7">
          <div className="flex items-center gap-3">
            <span className="icon-chip">
              <StepIcon name={s.icon} />
            </span>
            <span className="font-body text-xs font-semibold uppercase tracking-[0.16em] text-graphite/50">Step {i + 1}</span>
          </div>
          <h3 className="mt-5 font-display text-xl font-semibold text-navy">{s.title}</h3>
          <p className="mt-1.5 font-body text-sm leading-relaxed text-graphite/70">{s.desc}</p>
        </li>
      ))}
    </ol>
  );
}
