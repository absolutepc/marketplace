'use client';

import { useEffect, useState } from 'react';
import { api } from '@marketplace/shared';
import { AppLayout, Card } from '@marketplace/ui';

const nav = [
  { href: '/', label: 'Дашборд' },
  { href: '/sellers', label: 'Продавцы' },
  { href: '/moderation', label: 'Модерация' },
  { href: '/analytics', label: 'Аналитика' },
  { href: '/settings', label: 'Настройки' },
  { href: '/login', label: 'Вход' },
];

export default function AdminDashboard() {
  const [overview, setOverview] = useState<{
    sellersTotal: number;
    sellersActive: number;
    productsPublished: number;
    ordersTotal: number;
  } | null>(null);
  const [summary, setSummary] = useState<{
    gmv: number;
    platformProfit: number;
    ordersCount: number;
  } | null>(null);

  useEffect(() => {
    api<typeof overview>('/admin/overview').then(setOverview).catch(() => {});
    api<typeof summary>('/analytics/platform?period=month').then(setSummary).catch(() => {});
  }, []);

  return (
    <AppLayout title="Админ-панель" nav={nav}>
      <h2>Обзор платформы</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '32px' }}>
        <Card title="Продавцов">
          <p style={{ fontSize: '28px', margin: 0, fontWeight: 700 }}>{overview?.sellersTotal ?? '—'}</p>
          <p style={{ color: '#64748b', margin: '4px 0 0' }}>активных: {overview?.sellersActive ?? '—'}</p>
        </Card>
        <Card title="Товаров">
          <p style={{ fontSize: '28px', margin: 0, fontWeight: 700 }}>{overview?.productsPublished ?? '—'}</p>
        </Card>
        <Card title="Заказов">
          <p style={{ fontSize: '28px', margin: 0, fontWeight: 700 }}>{overview?.ordersTotal ?? '—'}</p>
        </Card>
        <Card title="GMV (месяц)">
          <p style={{ fontSize: '28px', margin: 0, fontWeight: 700 }}>{Number(summary?.gmv ?? 0).toLocaleString('ru-RU')} ₽</p>
        </Card>
        <Card title="Прибыль (месяц)">
          <p style={{ fontSize: '28px', margin: 0, fontWeight: 700, color: '#16a34a' }}>
            {Number(summary?.platformProfit ?? 0).toLocaleString('ru-RU')} ₽
          </p>
        </Card>
      </div>
    </AppLayout>
  );
}
