import type { InputHTMLAttributes } from "react";

export type BaseTextInputV2Props = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  type?: "text" | "email" | "number" | "search" | "tel" | "url";
};

export type BasePasswordInputV2Props = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  showPasswordToggle?: boolean;
};

export type BaseSwitchInputV2Props = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type" | "checked" | "defaultChecked" | "onChange"
> &
  (
    | {
        checked: boolean;
        defaultChecked?: never;
        onChange: (checked: boolean) => void;
      }
    | {
        checked?: never;
        defaultChecked?: boolean;
        onChange?: (checked: boolean) => void;
      }
  );
