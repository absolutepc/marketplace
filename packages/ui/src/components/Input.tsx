import React from 'react';
import { colors } from '../styles';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export function Input({ label, error, style, ...props }: InputProps) {
  return (
    <label style={{ display: 'flex', flexDirection: 'column', gap: '6px', width: '100%' }}>
      {label && <span style={{ fontSize: '14px', fontWeight: 500, color: colors.text }}>{label}</span>}
      <input
        {...props}
        style={{
          padding: '10px 12px',
          borderRadius: '8px',
          border: `1px solid ${error ? colors.danger : colors.border}`,
          fontSize: '14px',
          ...style,
        }}
      />
      {error && <span style={{ fontSize: '12px', color: colors.danger }}>{error}</span>}
    </label>
  );
}
