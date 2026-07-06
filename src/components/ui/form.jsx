"use client";

import * as React from "react";
import { Controller, FormProvider, useFormContext } from "react-hook-form";

export const Form = FormProvider;

const FormFieldContext = React.createContext({});

export function FormField({ ...props }) {
  return (
    <FormFieldContext.Provider value={{ name: props.name }}>
      <Controller {...props} />
    </FormFieldContext.Provider>
  );
}

export function FormItem({ className = "", ...props }) {
  return (
    <div className={`space-y-2 ${className}`} {...props} />
  );
}

export function FormLabel({ className = "", ...props }) {
  return (
    <label
      className={`text-sm font-medium ${className}`}
      {...props}
    />
  );
}

export function FormControl({ children }) {
  return children;
}

export function FormMessage() {
  const { getFieldState, formState } = useFormContext();
  const field = React.useContext(FormFieldContext);

  if (!field?.name) return null;

  const error = getFieldState(field.name, formState).error;

  if (!error) return null;

  return (
    <p className="text-sm text-red-500">
      {error.message}
    </p>
  );
}