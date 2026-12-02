import { ButtonHTMLAttributes } from "react";
import { useNavigate } from "react-router"; // Use useNavigate for client-side navigation
import { ReactNode } from "react";

// 1. Define supported color variants
export type ButtonVariant =
  "primary" | "secondary" | "danger" | "success" | "outline" | "none" | "main";
export interface BaseButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  isLoading?: boolean;
  emitOnClick?: () => void;
  to?: string;
  prepend?: ReactNode;
  append?: ReactNode;
  children: ReactNode;
  className?: string;
  paddingY?: string;
  paddingX?: string;
  variant?: ButtonVariant;
  rounded?:
    | "rounded-none"
    | "rounded-sm"
    | "rounded-md"
    | "rounded-lg"
    | "rounded-xl"
    | "rounded-2xl"
    | "rounded-3xl"
    | "rounded-full";
  disabled?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary: "bg-primary hover:brightness-95 text-white",
  secondary: "bg-surface-secondary hover:bg-border text-text",
  danger: "bg-red-600 hover:bg-red-700 text-white",
  success: "bg-green-600 hover:bg-green-700 text-white",
  outline: "bg-transparent border border-border hover:bg-surface-secondary text-text",
  main: "bg-primary hover:brightness-95 text-white",
  none: "",
};

function BaseButton({
  type = "button",
  isLoading = false,
  emitOnClick,
  to,
  prepend,
  append,
  children,
  disabled,
  className = "",
  paddingY = "py-2",
  paddingX = "px-12",
  variant = "primary",
  rounded = "rounded-xl",
  ...rest
}: BaseButtonProps) {
  const navigate = useNavigate();

  function handleClick() {
    if (isLoading) return;
    if (to) {
      navigate(to); // Note: react-router redirect() is for loaders/actions, useNavigate is for event handlers
    } else {
      emitOnClick?.();
    }
  }

  const buttonClassName = `
    ${paddingY} ${paddingX} 
    ${variantClasses[variant]}
    ${rounded}
    cursor-pointer transition-colors duration-300 text-sm font-medium
    disabled:opacity-60 disabled:cursor-not-allowed
    ${className}
  `
    .trim()
    .replace(/\s+/g, " ");

  return (
    <button
      {...rest}
      className={buttonClassName}
      type={type}
      onClick={handleClick}
      disabled={isLoading || disabled}
    >
      {isLoading ? (
        <div className="loader">Loading...</div>
      ) : (
        <div className="inline-flex items-center justify-center gap-2">
          {prepend}
          {children}
          {append}
        </div>
      )}
    </button>
  );
}

export default BaseButton;
