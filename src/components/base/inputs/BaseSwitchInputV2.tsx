import type { BaseSwitchInputV2Props } from "./input.types";

function BaseSwitchInputV2({
  checked,
  defaultChecked,
  onChange,
  className = "",
  disabled,
  ...props
}: BaseSwitchInputV2Props) {
  return (
    <span className={`relative inline-flex h-6 w-11 shrink-0 items-center ${className}`}>
      <input
        {...props}
        type="checkbox"
        role="switch"
        checked={checked}
        defaultChecked={defaultChecked}
        disabled={disabled}
        onChange={(event) => onChange?.(event.target.checked)}
        className="peer absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
      />

      <span
        aria-hidden="true"
        className="pointer-events-none relative h-6 w-11 shrink-0 rounded-full bg-border transition-colors before:absolute before:left-1 before:top-1 before:size-4 before:rounded-full before:bg-white before:transition-transform before:content-[''] peer-checked:bg-primary peer-checked:before:translate-x-5 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary peer-disabled:opacity-50"
      />
    </span>
  );
}

export default BaseSwitchInputV2;
