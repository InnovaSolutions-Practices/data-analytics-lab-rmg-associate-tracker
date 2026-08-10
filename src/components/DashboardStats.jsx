import {
  AlertTriangle,
  Percent,
  UserCheck,
  UsersRound,
} from "lucide-react";

import { isDateInCurrentQuarter } from "@/lib/associateMappers";

function getCurrentQuarterLabel(date = new Date()) {
  const month = date.getMonth();
  const year = date.getFullYear();

  if (month >= 6 && month <= 8) {
    return { label: "Q3 (Jul–Sep)", year };
  }
  if (month >= 9 && month <= 11) {
    return { label: "Q4 (Oct–Dec)", year };
  }
  if (month >= 0 && month <= 2) {
    return { label: "Q1 (Jan–Mar)", year };
  }
  return { label: "Q2 (Apr–Jun)", year };
}

/**
 * Deployment % for the current quarter:
 * Proposed associates stamped this quarter / total associates.
 * (allocation_date is set in-app when status becomes Proposed)
 */
function calcDeploymentPct(associates) {
  const total = associates.length;
  if (!total) return 0;

  const proposedThisQuarter = associates.filter(
    (a) =>
      a.status === "Proposed" && isDateInCurrentQuarter(a.allocationDate)
  ).length;

  return Math.round((proposedThisQuarter / total) * 100);
}

function DashboardStats({ associates }) {
  const proposed = associates.filter((a) => a.status === "Proposed").length;
  const available = associates.filter((a) => a.status === "Available").length;
  const aging = associates.filter((a) => (a.benchDays ?? 0) >= 30).length;
  const deploymentPct = calcDeploymentPct(associates);
  const quarter = getCurrentQuarterLabel();
  const proposedThisQuarter = associates.filter(
    (a) =>
      a.status === "Proposed" && isDateInCurrentQuarter(a.allocationDate)
  ).length;

  const stats = [
    {
      label: "Proposed Associates",
      value: proposed,
      hint: `${available} Available`,
      icon: UsersRound,
      gradient: "from-violet-500 to-purple-600",
      bg: "from-violet-50 to-purple-50",
      text: "text-violet-700",
    },
    {
      label: "Deployment %",
      value: `${deploymentPct}%`,
      hint: `${quarter.label} · ${proposedThisQuarter} proposed`,
      icon: Percent,
      gradient: "from-blue-500 to-indigo-600",
      bg: "from-blue-50 to-indigo-50",
      text: "text-blue-700",
    },
    {
      label: "Aging Associates",
      value: aging,
      hint: "30+ days on bench",
      icon: AlertTriangle,
      gradient: "from-rose-500 to-red-600",
      bg: "from-rose-50 to-red-50",
      text: "text-rose-700",
    },
    {
      label: "Available",
      value: available,
      hint: "Ready for deployment",
      icon: UserCheck,
      gradient: "from-emerald-500 to-teal-600",
      bg: "from-emerald-50 to-teal-50",
      text: "text-emerald-700",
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
                {stat.hint && (
                  <p className="mt-1 text-xs font-medium text-slate-500">
                    {stat.hint}
                  </p>
                )}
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
