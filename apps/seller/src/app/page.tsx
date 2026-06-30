'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@marketplace/shared';
import { AppLayout, Card, Badge } from '@marketplace/ui';

const nav = [
  { href: '/', label: 'Дашборд' },
  { href: '/products', label: 'Товары' },
  { href: '/orders', label: 'Заказы' },
  { href: '/finance', label: 'Финансы' },
  { href: '/stock', label: 'Движение товара' },
  { href: '/register', label: 'Регистрация' },
  { href: '/login', label: 'Вход' },
];

export default function SellerDashboard() {
  const [dashboard, setDashboard] = useState<{
    ordersToday: number;
    balance: { available: number; pending: number; totalEarned: number };
    pendingModeration: number;
  } | null>(null);

  useEffect(() => {
    api<typeof dashboard>('/analytics/seller/dashboard').then(setDashboard).catch(() => {});
  }, []);

  return (
    <AppLayout title="Кабинет продавца" nav={nav}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
        <Card title="Заказы сегодня">
          <p style={{ fontSize: '32px', margin: 0, fontWeight: 700 }}>{dashboard?.ordersToday ?? '—'}</p>
        </Card>
        <Card title="На модерации">
          <p style={{ fontSize: '32px', margin: 0, fontWeight: 700 }}>{dashboard?.pendingModeration ?? '—'}</p>
        </Card>
        <Card title="Доступно">
          <p style={{ fontSize: '32px', margin: 0, fontWeight: 700, color: '#16a34a' }}>
            {Number(dashboard?.balance?.available ?? 0).toLocaleString('ru-RU')} ₽
          </p>
        </Card>
        <Card title="В ожидании">
          <p style={{ fontSize: '32px', margin: 0, fontWeight: 700, color: '#ca8a04' }}>
            {Number(dashboard?.balance?.pending ?? 0).toLocaleString('ru-RU')} ₽
          </p>
        </Card>
      </div>
    </AppLayout>
  );
}
