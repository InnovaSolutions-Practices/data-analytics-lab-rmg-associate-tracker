import { Card } from "@/components/ui/card";

const accentMap = {
  violet: "from-violet-500 to-purple-600",
  orange: "from-orange-500 to-amber-500",
  emerald: "from-emerald-500 to-teal-600",
  blue: "from-blue-500 to-indigo-600",
};

function SectionCard({
  title,
  subtitle,
  color = "blue",
  children,
}) {
  const gradient = accentMap[color] || accentMap.blue;

  return (
    <Card className="relative overflow-hidden rounded-3xl border border-white/70 bg-white shadow-[0_12px_40px_-16px_rgba(30,64,175,0.2)]">
      <div className={`section-accent-bar bg-gradient-to-b ${gradient}`} />

      <div className="flex items-center gap-4 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white px-6 py-5 pl-8">
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br ${gradient} text-sm font-bold text-white shadow-md`}
        >
          {title.charAt(0)}
        </div>

        <div>
          <h2 className="text-lg font-bold text-slate-900">{title}</h2>
          {subtitle && (
            <p className="text-sm text-slate-500">{subtitle}</p>
          )}
        </div>
      </div>

      <div className="p-6 pl-8">{children}</div>
    </Card>
  );
}

export default SectionCard;