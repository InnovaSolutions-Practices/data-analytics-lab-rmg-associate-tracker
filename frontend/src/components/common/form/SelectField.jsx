import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

function SelectField({
  form,
  name,
  label,
  placeholder,
  options,
  required = false,
  onValueChange,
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

          <Select
            value={field.value ?? ""}
            onValueChange={(value) => {
              console.log(name, value);

              field.onChange(value);
              onValueChange?.(value);
            }}
          >
            <FormControl>
              <SelectTrigger
                className="
                  h-11
                  w-full
                  rounded-lg
                  border-slate-300
                  bg-white
                  text-slate-900
                  shadow-sm
                  transition-all
                  duration-200
                  hover:border-slate-400
                  focus:border-blue-500
                  focus:ring-2
                  focus:ring-blue-500/20
                "
              >
                <SelectValue
                  placeholder={placeholder || "Select"}
                />
              </SelectTrigger>
            </FormControl>

            <SelectContent
              className="
                rounded-lg
                border
                border-slate-200
                bg-white
                shadow-xl
              "
            >
              {options.map((option) => (
                <SelectItem
                  key={option.value}
                  value={String(option.value)}
                >
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <FormMessage />
        </FormItem>
      )}
    />
  );
}

export default SelectField;