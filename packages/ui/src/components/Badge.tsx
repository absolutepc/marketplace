import React from 'react';
import { colors } from '../styles';

type BadgeVariant = 'default' | 'success' | 'warning' | 'danger' | 'info';

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
}

const variantColors: Record<BadgeVariant, { bg: string; text: string }> = {
  default: { bg: '#f1f5f9', text: colors.text },
  success: { bg: '#dcfce7', text: colors.success },
  warning: { bg: '#fef9c3', text: colors.warning },
  danger: { bg: '#fee2e2', text: colors.danger },
  info: { bg: '#dbeafe', text: colors.primary },
};

export function Badge({ children, variant = 'default' }: BadgeProps) {
  const c = variantColors[variant];
  return (
    <span
      style={{
        display: 'inline-block',
        padding: '4px 10px',
        borderRadius: '999px',
        fontSize: '12px',
        fontWeight: 600,
        backgroundColor: c.bg,
        color: c.text,
      }}
    >
      {children}
    </span>
  );
}
