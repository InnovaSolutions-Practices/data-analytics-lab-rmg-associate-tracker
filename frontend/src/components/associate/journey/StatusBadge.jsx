export default function StatusBadge({ children }) {
  const text = children.toLowerCase();

  let classes =
    "bg-gray-100 text-gray-700";

  if (text.includes("completed"))
    classes = "bg-green-100 text-green-700";

  if (text.includes("progress"))
    classes = "bg-yellow-100 text-yellow-700";

  if (text.includes("submitted"))
    classes = "bg-blue-100 text-blue-700";

  if (text.includes("pending"))
    classes = "bg-gray-100 text-gray-700";

  if (text.includes("not"))
    classes = "bg-red-100 text-red-700";

  return (
    <span
      className={`rounded-full px-2.5 py-1 text-xs font-medium ${classes}`}
    >
      {children}
    </span>
  );
}