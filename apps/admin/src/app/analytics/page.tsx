'use client';

import { useEffect, useState } from 'react';
import { api } from '@marketplace/shared';
import { AppLayout, Card, Button } from '@marketplace/ui';

const nav = [
  { href: '/', label: 'Дашборд' },
  { href: '/analytics', label: 'Аналитика' },
];

type Period = 'month' | 'quarter' | 'year';

interface Summary {
  period: string;
  sellersCount: number;
  ordersCount: number;
  gmv: number;
  platformProfit: number;
  registrationRevenue: number;
  commissionRevenue: number;
  averageOrderValue: number;
}

export default function AnalyticsPage() {
  const [period, setPeriod] = useState<Period>('month');
  const [summary, setSummary] = useState<Summary | null>(null);
  const [topSellers, setTopSellers] = useState<{ seller: { shopName: string }; gmv: number; ordersCount: number }[]>([]);

  useEffect(() => {
    api<Summary>(`/analytics/platform?period=${period}`).then(setSummary).catch(console.error);
    api<typeof topSellers>(`/analytics/platform/top-sellers?period=${period}`).then(setTopSellers).catch(console.error);
  }, [period]);

  const periods: { key: Period; label: string }[] = [
    { key: 'month', label: 'Месяц' },
    { key: 'quarter', label: 'Квартал' },
    { key: 'year', label: 'Год' },
  ];

  return (
    <AppLayout title="Админ-панель" nav={nav}>
      <div style={{ display: 'flex', gap: '8px', marginBottom: '24px' }}>
        {periods.map((p) => (
          <Button key={p.key} variant={period === p.key ? 'primary' : 'secondary'} onClick={() => setPeriod(p.key)}>
            {p.label}
          </Button>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '32px' }}>
        <Card title="Продажи (GMV)">
          <p style={{ fontSize: '24px', margin: 0, fontWeight: 700 }}>{Number(summary?.gmv ?? 0).toLocaleString('ru-RU')} ₽</p>
        </Card>
        <Card title="Прибыль">
          <p style={{ fontSize: '24px', margin: 0, fontWeight: 700, color: '#16a34a' }}>
            {Number(summary?.platformProfit ?? 0).toLocaleString('ru-RU')} ₽
          </p>
        </Card>
        <Card title="Комиссии">
          <p style={{ fontSize: '24px', margin: 0, fontWeight: 700 }}>{Number(summary?.commissionRevenue ?? 0).toLocaleString('ru-RU')} ₽</p>
        </Card>
        <Card title="Регистрации">
          <p style={{ fontSize: '24px', margin: 0, fontWeight: 700 }}>{Number(summary?.registrationRevenue ?? 0).toLocaleString('ru-RU')} ₽</p>
        </Card>
        <Card title="Заказов">
          <p style={{ fontSize: '24px', margin: 0, fontWeight: 700 }}>{summary?.ordersCount ?? 0}</p>
        </Card>
        <Card title="Средний чек">
          <p style={{ fontSize: '24px', margin: 0, fontWeight: 700 }}>{Number(summary?.averageOrderValue ?? 0).toLocaleString('ru-RU')} ₽</p>
        </Card>
      </div>

      <Card title="Топ продавцов">
        {topSellers.length === 0 ? (
          <p>Нет данных</p>
        ) : (
          <ul style={{ margin: 0, padding: 0, listStyle: 'none' }}>
            {topSellers.map((s, i) => (
              <li key={i} style={{ padding: '8px 0', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between' }}>
                <span>{s.seller?.shopName || '—'}</span>
                <span>{s.gmv.toLocaleString('ru-RU')} ₽ ({s.ordersCount} заказов)</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </AppLayout>
  );
}
