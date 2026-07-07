import {
  Briefcase,
  CalendarClock,
  GraduationCap,
  TrendingUp,
} from "lucide-react";

const iconMap = {
  "Days on Bench": CalendarClock,
  Experience: TrendingUp,
  Opportunities: Briefcase,
  "Trainings Active": GraduationCap,
};

const styles = {
  "Days on Bench": {
    card: "from-rose-50 via-white to-orange-50 border-rose-100",
    icon: "from-rose-500 to-orange-500",
    value: "text-rose-600",
  },
  Experience: {
    card: "from-blue-50 via-white to-cyan-50 border-blue-100",
    icon: "from-blue-500 to-cyan-500",
    value: "text-blue-600",
  },
  Opportunities: {
    card: "from-violet-50 via-white to-purple-50 border-violet-100",
    icon: "from-violet-500 to-purple-500",
    value: "text-violet-600",
  },
  "Trainings Active": {
    card: "from-emerald-50 via-white to-teal-50 border-emerald-100",
    icon: "from-emerald-500 to-teal-500",
    value: "text-emerald-600",
  },
};

function StatCard({ value, label, valueClassName = "" }) {
  const Icon = iconMap[label] || TrendingUp;
  const style = styles[label] || {
    card: "from-slate-50 via-white to-slate-50 border-slate-100",
    icon: "from-slate-500 to-slate-600",
    value: "text-slate-700",
  };

  return (
    <div
      className={`group relative overflow-hidden rounded-2xl border bg-gradient-to-br p-5 shadow-[0_8px_30px_-12px_rgba(30,64,175,0.18)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_16px_40px_-12px_rgba(30,64,175,0.28)] ${style.card}`}
    >
      <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white/60 blur-2xl" />

      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
            {label}
          </p>
          <h2
            className={`mt-2 text-4xl font-black tracking-tight ${valueClassName || style.value}`}
          >
            {value}
          </h2>
        </div>

        <div
          className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${style.icon} text-white shadow-lg`}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}

export default StatCard;
