import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

import { Textarea } from "@/components/ui/textarea";

function TextareaField({
  form,
  name,
  label,
  placeholder,
  rows = 5,
  required = false,
}) {
  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>
            {label}

            {required && (
              <span className="ml-1 text-red-500">*</span>
            )}
          </FormLabel>

          <FormControl>
            <Textarea
              {...field}
              rows={rows}
              placeholder={placeholder}
            />
          </FormControl>

          <FormMessage />
        </FormItem>
      )}
    />
  );
}

export default TextareaField;