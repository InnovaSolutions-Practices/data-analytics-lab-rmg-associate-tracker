export default function JourneyDot({ status }) {
  const colors = {
    completed: "bg-green-500",
    progress: "bg-yellow-500",
    submitted: "bg-blue-500",
    rejected: "bg-red-500",
    default: "bg-gray-400",
  };

  return (
    <div
      className={`h-3 w-3 rounded-full border-2 border-white shadow ${
        colors[status] || colors.default
      }`}
    />
  );
}