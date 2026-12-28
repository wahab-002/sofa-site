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
  return <Icon name={name} className={large ? "h-[26px] w-[26px]" : "h-[22px] w-[22px]"} strokeWidth={1.7} />;
}

export default function HowToOrder({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return (
      <ol className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-5">
        {steps.map((s, i) => (
          <li
            key={s.title}
            className="group relative overflow-hidden rounded-[6px] border border-stone bg-white p-7 transition-[transform,box-shadow,border-color] duration-300 ease-out hover:-translate-y-1 hover:border-navy/15 hover:shadow-lift md:p-8"
          >
            <span
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-coral transition-transform duration-300 ease-out group-hover:scale-x-100"
            />
            <div className="flex items-center justify-between">
              <span className="flex h-14 w-14 items-center justify-center rounded-full border border-coral/20 bg-blush/60 text-coral transition-colors duration-300 ease-out group-hover:border-coral group-hover:bg-coral group-hover:text-white">
                <StepIcon name={s.icon} large />
              </span>
              <span className="font-display text-[2.5rem] font-medium leading-none text-navy/10 transition-colors duration-300 group-hover:text-coral/25">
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
        <li key={s.title} className="relative rounded-3xl bg-linen/[0.06] p-7 ring-1 ring-linen/10">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gold text-charcoal">
              <StepIcon name={s.icon} />
            </span>
            <span className="font-body text-xs font-semibold uppercase tracking-[0.16em] text-linen/40">Step {i + 1}</span>
          </div>
          <h3 className="mt-5 font-display text-xl font-semibold text-linen">{s.title}</h3>
          <p className="mt-1.5 font-body text-sm leading-relaxed text-linen/65">{s.desc}</p>
        </li>
      ))}
    </ol>
  );
}
