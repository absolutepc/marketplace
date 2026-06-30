'use client';

import { useEffect, useState } from 'react';
import { api } from '@marketplace/shared';
import { AppLayout, Card, Table } from '@marketplace/ui';

const nav = [
  { href: '/', label: 'Дашборд' },
  { href: '/products', label: 'Товары' },
  { href: '/orders', label: 'Заказы' },
  { href: '/finance', label: 'Финансы' },
];

export default function FinancePage() {
  const [balance, setBalance] = useState<{ available: number; pending: number; totalEarned: number } | null>(null);
  const [ledger, setLedger] = useState<{ data: { type: string; amount: number; description: string; createdAt: string }[] } | null>(null);

  useEffect(() => {
    api<typeof balance>('/finance/seller/balance').then(setBalance).catch(console.error);
    api<typeof ledger>('/finance/seller/ledger').then(setLedger).catch(console.error);
  }, []);

  return (
    <AppLayout title="Кабинет продавца" nav={nav}>
      <h2>Финансы</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '24px' }}>
        <Card title="Доступно">
          <p style={{ fontSize: '28px', margin: 0, fontWeight: 700, color: '#16a34a' }}>
            {Number(balance?.available ?? 0).toLocaleString('ru-RU')} ₽
          </p>
        </Card>
        <Card title="В ожидании">
          <p style={{ fontSize: '28px', margin: 0, fontWeight: 700 }}>
            {Number(balance?.pending ?? 0).toLocaleString('ru-RU')} ₽
          </p>
        </Card>
        <Card title="Всего заработано">
          <p style={{ fontSize: '28px', margin: 0, fontWeight: 700 }}>
            {Number(balance?.totalEarned ?? 0).toLocaleString('ru-RU')} ₽
          </p>
        </Card>
      </div>
      <Card title="История операций">
        <Table
          columns={[
            { key: 'createdAt', header: 'Дата', render: (r) => new Date(r.createdAt).toLocaleString('ru-RU') },
            { key: 'type', header: 'Тип' },
            { key: 'amount', header: 'Сумма', render: (r) => `${Number(r.amount).toLocaleString('ru-RU')} ₽` },
            { key: 'description', header: 'Описание' },
          ]}
          data={ledger?.data || []}
        />
      </Card>
    </AppLayout>
  );
}
