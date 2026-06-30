import React from 'react';
import { colors, spacing } from '../styles';

interface LayoutProps {
  title: string;
  nav?: { href: string; label: string }[];
  children: React.ReactNode;
}

export function AppLayout({ title, nav = [], children }: LayoutProps) {
  return (
    <div style={{ minHeight: '100vh', backgroundColor: colors.background }}>
      <header
        style={{
          backgroundColor: colors.surface,
          borderBottom: `1px solid ${colors.border}`,
          padding: `${spacing.md} ${spacing.xl}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <h1 style={{ margin: 0, fontSize: '20px', color: colors.primary }}>{title}</h1>
        <nav style={{ display: 'flex', gap: spacing.lg }}>
          {nav.map((item) => (
            <a key={item.href} href={item.href} style={{ color: colors.text, textDecoration: 'none', fontWeight: 500 }}>
              {item.label}
            </a>
          ))}
        </nav>
      </header>
      <main style={{ maxWidth: '1200px', margin: '0 auto', padding: spacing.xl }}>{children}</main>
    </div>
  );
}
