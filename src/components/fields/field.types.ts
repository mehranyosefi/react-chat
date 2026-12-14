import type { ReactNode } from "react";

export interface BaseFieldProps {
  label: string;
  description?: string;
  error?: string;
  className?: string;
  children: ReactNode;
}
