function StatCard({ value, label, valueClassName = "" }) {
  return (
    <div className="rounded-xl border bg-white p-5 shadow-sm">
      <h2 className={`text-3xl font-bold ${valueClassName}`}>
        {value}
      </h2>

      <p className="mt-1 text-sm text-slate-500">
        {label}
      </p>
    </div>
  );
}

export default StatCard;