import { useId } from "react";
import BasePasswordInputV2 from "../base/inputs/BasePasswordInputV2";
import type { BasePasswordInputV2Props } from "../base/inputs/input.types";
import type { BaseFieldProps } from "./field.types";

type PasswordFieldV2Props = Omit<BasePasswordInputV2Props, "className"> &
  Omit<BaseFieldProps, "children"> & {
    inputClassName?: string;
  };

function PasswordFieldV2({
  label,
  description,
  error,
  className = "",
  inputClassName = "",
  id,
  ...inputProps
}: PasswordFieldV2Props) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  const descriptionId = `${inputId}-description`;
  const errorId = `${inputId}-error`;

  const describedBy =
    [
      inputProps["aria-describedby"],
      description ? descriptionId : undefined,
      error ? errorId : undefined,
    ]
      .filter(Boolean)
      .join(" ") || undefined;

  return (
    <div className={`flex w-full flex-col gap-2 ${className}`}>
      <label htmlFor={inputId} className="text-sm font-medium text-text">
        {label}
      </label>

      <BasePasswordInputV2
        {...inputProps}
        id={inputId}
        aria-invalid={error ? true : inputProps["aria-invalid"]}
        aria-describedby={describedBy}
        className={inputClassName}
      />

      {description && (
        <p id={descriptionId} className="text-xs text-muted">
          {description}
        </p>
      )}

      {error && (
        <p id={errorId} role="alert" className="text-xs text-red-500">
          {error}
        </p>
      )}
    </div>
  );
}

export default PasswordFieldV2;
