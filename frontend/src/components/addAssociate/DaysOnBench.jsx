import { useWatch } from "react-hook-form";

function calculateDays(startDate) {
  if (!startDate) return "";

  const today = new Date();
  const bench = new Date(startDate);

  const diff = today - bench;

  return Math.max(
    0,
    Math.floor(diff / (1000 * 60 * 60 * 24))
  );
}

function DaysOnBench({ form }) {
  const startDate = useWatch({
    control: form.control,
    name: "benchStartDate",
  });

  return (
    <input
      readOnly
      value={calculateDays(startDate)}
      className="flex h-11 w-full rounded-md border bg-slate-100 px-3 text-sm"
    />
  );
}

export default DaysOnBench;