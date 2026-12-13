import { useState } from "react";
import type { BasePasswordInputV2Props } from "./input.types";

function BasePasswordInputV2({
  className = "",
  showPasswordToggle = true,
  disabled,
  "aria-invalid": ariaInvalid,
  ...props
}: BasePasswordInputV2Props) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div className="relative w-full">
      <input
        {...props}
        disabled={disabled}
        aria-invalid={ariaInvalid}
        type={isVisible ? "text" : "password"}
        className={`w-full rounded-xl border ${
          ariaInvalid
            ? "border-red-500 focus:border-red-500 focus:ring-red-500"
            : "border-border focus:border-primary focus:ring-primary"
        } bg-surface px-3 py-2 ${
          showPasswordToggle ? "pr-16" : ""
        } text-sm text-text outline-none transition-colors placeholder:text-muted focus:ring-1 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
      />

      {showPasswordToggle && (
        <button
          type="button"
          onClick={() => setIsVisible((previous) => !previous)}
          disabled={disabled}
          aria-label={isVisible ? "Hide password" : "Show password"}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted hover:text-text disabled:cursor-not-allowed"
        >
          {isVisible ? "Hide" : "Show"}
        </button>
      )}
    </div>
  );
}

export default BasePasswordInputV2;
