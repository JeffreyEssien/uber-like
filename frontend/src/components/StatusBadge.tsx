interface StatusBadgeProps {
  status: string;
}

const statusConfig: Record<
  string,
  { badge: string; dot: string; glow: string }
> = {
  requested: {
    badge: "bg-accent-amber/10 text-accent-amber border-accent-amber/15",
    dot: "bg-accent-amber",
    glow: "shadow-[0_0_6px_rgba(245,158,11,0.5)]",
  },
  accepted: {
    badge: "bg-accent-blue/10 text-accent-blue border-accent-blue/15",
    dot: "bg-accent-blue",
    glow: "shadow-[0_0_6px_rgba(59,130,246,0.5)]",
  },
  completed: {
    badge: "bg-accent-emerald/10 text-accent-emerald border-accent-emerald/15",
    dot: "bg-accent-emerald",
    glow: "shadow-[0_0_6px_rgba(16,185,129,0.5)]",
  },
};

const defaultConfig = {
  badge: "bg-gray-500/10 text-gray-400 border-gray-500/15",
  dot: "bg-gray-400",
  glow: "",
};

export default function StatusBadge({ status }: StatusBadgeProps) {
  const cfg = statusConfig[status] ?? defaultConfig;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-[11px] font-semibold tracking-wide capitalize border transition-all duration-300 hover:scale-105 ${cfg.badge}`}
    >
      <span className="relative flex h-2 w-2">
        <span
          className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-50 ${cfg.dot}`}
        />
        <span
          className={`relative inline-flex rounded-full h-2 w-2 ${cfg.dot} ${cfg.glow}`}
        />
      </span>
      {status}
    </span>
  );
}
