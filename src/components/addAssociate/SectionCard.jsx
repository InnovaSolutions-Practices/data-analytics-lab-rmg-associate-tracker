import { Card } from "@/components/ui/card";

function SectionCard({
  title,
  subtitle,
  color,
  children,
}) {
  return (
    <Card className="overflow-hidden rounded-xl border border-slate-200 shadow-sm">

      <div className="flex items-center gap-3 border-b bg-slate-50 px-6 py-4">

        <div
          className={`h-3 w-3 rounded-full ${color}`}
        />

        <div>
          <h2 className="text-lg font-semibold text-slate-800">
            {title}
          </h2>

          {subtitle && (
            <p className="text-sm text-slate-500">
              {subtitle}
            </p>
          )}
        </div>

      </div>

      <div className="p-6">
        {children}
      </div>

    </Card>
  );
}

export default SectionCard;