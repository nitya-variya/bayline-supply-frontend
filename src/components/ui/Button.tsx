import { forwardRef } from "react";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import styles from "./Button.module.scss";

export type ButtonVariant = "primary" | "secondary" | "outline-white";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      variant = "primary",
      size = "md",
      fullWidth = false,
      className = "",
      disabled,
      type = "button",
      ...props
    },
    ref
  ) => {
    const variantClass =
      variant === "secondary"
        ? styles.secondary
        : variant === "outline-white"
        ? styles.outlineWhite
        : styles.primary;

    const sizeClass = styles[size] || styles.md;
    const fullWidthClass = fullWidth ? styles.fullWidth : "";

    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled}
        className={`${styles.button} ${variantClass} ${sizeClass} ${fullWidthClass} ${className}`.trim()}
        {...props}
      >
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";
