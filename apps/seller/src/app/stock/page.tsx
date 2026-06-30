'use client';

import { useEffect, useState } from 'react';
import { api } from '@marketplace/shared';
import { AppLayout, Card, Table } from '@marketplace/ui';

const nav = [
  { href: '/', label: 'Дашборд' },
  { href: '/products', label: 'Товары' },
  { href: '/stock', label: 'Движение товара' },
];

export default function StockPage() {
  const [movements, setMovements] = useState<{ data: { productTitle: string; previousStock: number; newStock: number; reason: string; createdAt: string }[] } | null>(null);

  useEffect(() => {
    api<typeof movements>('/sellers/me/stock-movements').then(setMovements).catch(console.error);
  }, []);

  return (
    <AppLayout title="Кабинет продавца" nav={nav}>
      <h2>Движение товара</h2>
      <Card>
        <Table
          columns={[
            { key: 'createdAt', header: 'Дата', render: (r) => new Date(r.createdAt).toLocaleString('ru-RU') },
            { key: 'productTitle', header: 'Товар' },
            { key: 'previousStock', header: 'Было' },
            { key: 'newStock', header: 'Стало' },
            { key: 'reason', header: 'Причина' },
          ]}
          data={movements?.data || []}
        />
      </Card>
    </AppLayout>
  );
}
