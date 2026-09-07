import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

import { Input } from "@/components/ui/input";

function FileUploadField({
  form,
  name,
  label,
  accept = ".pdf,.doc,.docx",
}) {
  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field: { onChange, ...field } }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>

          <FormControl>
            <Input
              {...field}
              type="file"
              accept={accept}
              onChange={(e) =>
                onChange(e.target.files?.[0] || null)
              }
            />
          </FormControl>

          <p className="text-xs text-slate-500">
            Accepted: PDF, DOC, DOCX
          </p>

          <FormMessage />
        </FormItem>
      )}
    />
  );
}

export default FileUploadField;