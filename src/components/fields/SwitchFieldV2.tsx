import { useId } from "react";
import BaseSwitchInputV2 from "../base/inputs/BaseSwitchInputV2";
import type { BaseSwitchInputV2Props } from "../base/inputs/input.types";

type SwitchFieldV2Props = Omit<BaseSwitchInputV2Props, "className" | "id"> & {
  label: string;
  description?: string;
  className?: string;
};

function SwitchFieldV2({
  label,
  description,
  className = "",
  checked,
  defaultChecked,
  onChange,
  disabled,
  ...inputProps
}: SwitchFieldV2Props) {
  const generatedId = useId();
  const descriptionId = `${generatedId}-description`;

  return (
    <div className={`flex w-full items-center justify-between gap-4 ${className}`}>
      <div className="flex flex-col gap-1">
        <label
          htmlFor={generatedId}
          className={`text-sm font-medium text-text ${
            disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"
          }`}
        >
          {label}
        </label>

        {description && (
          <p id={descriptionId} className="text-xs text-muted">
            {description}
          </p>
        )}
      </div>

      <BaseSwitchInputV2
        {...inputProps}
        id={generatedId}
        checked={checked}
        defaultChecked={defaultChecked}
        onChange={onChange}
        disabled={disabled}
        aria-describedby={description ? descriptionId : undefined}
      />
    </div>
  );
}

export default SwitchFieldV2;
