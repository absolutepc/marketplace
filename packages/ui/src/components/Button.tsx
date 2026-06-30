import React from 'react';
import { colors } from '../styles';

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  loading?: boolean;
}

const variantStyles: Record<ButtonVariant, React.CSSProperties> = {
  primary: { backgroundColor: colors.primary, color: '#fff', border: 'none' },
  secondary: { backgroundColor: colors.surface, color: colors.text, border: `1px solid ${colors.border}` },
  danger: { backgroundColor: colors.danger, color: '#fff', border: 'none' },
  ghost: { backgroundColor: 'transparent', color: colors.primary, border: 'none' },
};

export function Button({ variant = 'primary', loading, children, disabled, style, ...props }: ButtonProps) {
  return (
    <button
      {...props}
      disabled={disabled || loading}
      style={{
        padding: '10px 20px',
        borderRadius: '8px',
        fontWeight: 600,
        cursor: disabled || loading ? 'not-allowed' : 'pointer',
        opacity: disabled || loading ? 0.6 : 1,
        ...variantStyles[variant],
        ...style,
      }}
    >
      {loading ? 'Загрузка...' : children}
    </button>
  );
}
