import React from 'react';
import { colors, spacing } from '../styles';

interface CardProps {
  title?: string;
  children: React.ReactNode;
  style?: React.CSSProperties;
}

export function Card({ title, children, style }: CardProps) {
  return (
    <div
      style={{
        backgroundColor: colors.surface,
        borderRadius: '12px',
        border: `1px solid ${colors.border}`,
        padding: spacing.lg,
        ...style,
      }}
    >
      {title && <h3 style={{ margin: `0 0 ${spacing.md}`, fontSize: '18px' }}>{title}</h3>}
      {children}
    </div>
  );
}
