import BaseInput from "./BaseInput";
import { BaseInputProps } from "../../types/components";

type BaseSwitchInputProps = Omit<BaseInputProps, "type" | "children" | "model">;

function BaseSwitchInput(props: BaseSwitchInputProps) {
  const {
    label = "",
    checked = false,
    updateModel,
    value,
    className = "",
    errorMessage = "",
    prepend = null,
    append = null,
    onChange,
    ...inputProps
  } = props;

  return (
    <BaseInput
      label={label}
      type="checkbox"
      className={`flex items-center gap-3 ${className}`}
      errorMessage={errorMessage}
      prepend={prepend}
      append={append}
    >
      <label className="relative inline-flex cursor-pointer items-center">
        <input
          {...inputProps}
          type="checkbox"
          value={value}
          role="switch"
          aria-checked={checked}
          aria-label={label || inputProps["aria-label"] || undefined}
          checked={checked}
          onChange={(event) => {
            updateModel?.(event.target.checked);
            onChange?.(event);
          }}
          className="peer sr-only"
        />

        <span
          aria-hidden="true"
          className="relative h-6 w-11 rounded-full bg-border transition-colors before:absolute before:left-1 before:top-1 before:size-4 before:rounded-full before:bg-white before:transition-transform before:content-[''] peer-checked:bg-primary peer-checked:before:translate-x-5 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary peer-disabled:cursor-not-allowed peer-disabled:opacity-50"
        />
      </label>
    </BaseInput>
  );
}

export default BaseSwitchInput;
