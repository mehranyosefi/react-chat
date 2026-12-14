import type { BaseTextInputV2Props } from "./input.types";

function BaseTextInputV2({
  type = "text",
  className = "",
  "aria-invalid": ariaInvalid,
  ...props
}: BaseTextInputV2Props) {
  return (
    <input
      {...props}
      type={type}
      aria-invalid={ariaInvalid}
      className={`w-full rounded-xl border ${
        ariaInvalid
          ? "border-red-500 focus:border-red-500 focus:ring-red-500"
          : "border-border focus:border-primary focus:ring-primary"
      } bg-surface px-3 py-2 text-sm text-text outline-none transition-colors placeholder:text-muted focus:ring-1 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    />
  );
}

export default BaseTextInputV2;
