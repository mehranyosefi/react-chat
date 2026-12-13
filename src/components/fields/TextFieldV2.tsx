import { useId } from "react";
import BaseTextInputV2 from "../base/inputs/BaseTextInputV2";
import type { BaseTextInputV2Props } from "../base/inputs/input.types";
import type { BaseFieldProps } from "./field.types";

type TextFieldV2Props = Omit<BaseTextInputV2Props, "className"> &
  Omit<BaseFieldProps, "children"> & {
    inputClassName?: string;
  };

function TextFieldV2({
  label,
  description,
  error,
  className = "",
  inputClassName = "",
  id,
  ...inputProps
}: TextFieldV2Props) {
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

      <BaseTextInputV2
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

export default TextFieldV2;
