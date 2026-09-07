import { Label } from "@/components/ui/label";

export default function FormField({
  label,
  required = false,
  description,
  error,
  children,
}) {
  return (
    <div className="space-y-2">
      {/* Label */}
      <div className="flex items-center gap-1">
        <Label className="text-sm font-medium text-slate-700">
          {label}

          {required && (
            <span className="ml-1 text-red-500">*</span>
          )}
        </Label>
      </div>

      {/* Field */}
      {children}

      {/* Helper text */}
      {description && !error && (
        <p className="text-xs text-slate-500">
          {description}
        </p>
      )}

      {/* Error */}
      {error && (
        <p className="text-xs font-medium text-red-500">
          {error}
        </p>
      )}
    </div>
  );
}