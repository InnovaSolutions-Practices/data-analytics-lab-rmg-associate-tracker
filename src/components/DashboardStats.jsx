import {
  AlertTriangle,
  Clock3,
  UserCheck,
  Users,
} from "lucide-react";

function DashboardStats({ associates }) {
  const total = associates.length;
  const available = associates.filter((a) => a.status === "Available").length;
  const onBenchLong = associates.filter((a) => (a.benchDays ?? 0) >= 45).length;
  const avgBench =
    total > 0
      ? Math.round(
          associates.reduce((sum, a) => sum + (a.benchDays ?? 0), 0) / total
        )
      : 0;

  const stats = [
    {
      label: "Total Associates",
      value: total,
      icon: Users,
      gradient: "from-blue-500 to-indigo-600",
      bg: "from-blue-50 to-indigo-50",
      text: "text-blue-700",
    },
    {
      label: "Available",
      value: available,
      icon: UserCheck,
      gradient: "from-emerald-500 to-teal-600",
      bg: "from-emerald-50 to-teal-50",
      text: "text-emerald-700",
    },
    {
      label: "Avg. Bench Days",
      value: `${avgBench}d`,
      icon: Clock3,
      gradient: "from-amber-500 to-orange-600",
      bg: "from-amber-50 to-orange-50",
      text: "text-amber-700",
    },
    {
      label: "45+ Days on Bench",
      value: onBenchLong,
      icon: AlertTriangle,
      gradient: "from-rose-500 to-red-600",
      bg: "from-rose-50 to-red-50",
      text: "text-rose-700",
    },
  ];

  return (
    <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div key={stat.label} className="kpi-card group">
            <div
              className={`absolute -right-4 -top-4 h-20 w-20 rounded-full bg-gradient-to-br ${stat.bg} opacity-80 blur-2xl transition group-hover:scale-110`}
            />

            <div className="relative flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {stat.label}
                </p>
                <p className={`mt-2 text-3xl font-bold tracking-tight ${stat.text}`}>
                  {stat.value}
                </p>
              </div>

              <div
                className={`flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br ${stat.gradient} text-white shadow-lg`}
              >
                <Icon className="h-5 w-5" />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default DashboardStats;
