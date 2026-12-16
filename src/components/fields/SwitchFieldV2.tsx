import { useId } from "react";
import BaseSwitchInputV2 from "../base/inputs/BaseSwitchInputV2";
import type { BaseSwitchInputV2Props } from "../base/inputs/input.types";

type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

type SwitchFieldV2Props = DistributiveOmit<BaseSwitchInputV2Props, "className" | "id"> & {
  label: string;
  description?: string;
  className?: string;
};

function SwitchFieldV2({
  label,
  description,
  className = "",
  disabled,
  ...inputProps
}: SwitchFieldV2Props) {
  const generatedId = useId();
  const descriptionId = `${generatedId}-description`;

  const switchInput =
    inputProps.checked !== undefined ? (
      <BaseSwitchInputV2
        {...inputProps}
        id={generatedId}
        disabled={disabled}
        aria-describedby={description ? descriptionId : undefined}
      />
    ) : (
      <BaseSwitchInputV2
        {...inputProps}
        id={generatedId}
        disabled={disabled}
        aria-describedby={description ? descriptionId : undefined}
      />
    );

  return (
    <label
      className={`flex min-h-12 w-full items-center justify-between gap-4 ${className} ${
        disabled ? "cursor-not-allowed" : "cursor-pointer"
      }`}
    >
      <div className="flex flex-col gap-1">
        <span className="text-sm font-medium text-text">{label}</span>

        {description && (
          <p id={descriptionId} className="text-xs text-muted">
            {description}
          </p>
        )}
      </div>

      {switchInput}
    </label>
  );
}

export default SwitchFieldV2;
