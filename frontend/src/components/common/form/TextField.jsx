import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

import { Input } from "@/components/ui/input";

function TextField({
  form,
  name,
  label,
  placeholder,
  type = "text",
  required = false,
  disabled = false,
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
            <Input
              {...field}
              type={type}
              placeholder={placeholder}
              disabled={disabled}
              className="h-11"
            />
          </FormControl>

          <FormMessage />
        </FormItem>
      )}
    />
  );
}

export default TextField;