'use client';

import { useEffect, useState } from 'react';
import { api } from '@marketplace/shared';
import { AppLayout, Card, Badge, Button, Table } from '@marketplace/ui';

const nav = [
  { href: '/', label: 'Дашборд' },
  { href: '/sellers', label: 'Продавцы' },
  { href: '/moderation', label: 'Модерация' },
  { href: '/analytics', label: 'Аналитика' },
];

interface Seller {
  id: string;
  shopName: string;
  status: string;
  inn: string;
  user: { email: string };
}

export default function SellersPage() {
  const [sellers, setSellers] = useState<Seller[]>([]);

  useEffect(() => {
    api<{ data: Seller[] }>('/sellers').then((r) => setSellers(r.data)).catch(console.error);
  }, []);

  async function toggleStatus(id: string, action: 'suspend' | 'activate') {
    await api(`/sellers/${id}/${action}`, { method: 'PATCH' });
    const r = await api<{ data: Seller[] }>('/sellers');
    setSellers(r.data);
  }

  return (
    <AppLayout title="Админ-панель" nav={nav}>
      <h2>Продавцы</h2>
      <Card>
        <Table
          columns={[
            { key: 'shopName', header: 'Магазин' },
            { key: 'email', header: 'Email', render: (r) => r.user.email },
            { key: 'inn', header: 'ИНН' },
            { key: 'status', header: 'Статус', render: (r) => <Badge variant={r.status === 'active' ? 'success' : 'warning'}>{r.status}</Badge> },
            { key: 'actions', header: '', render: (r) => {
              return r.status === 'active' ? (
                <Button variant="danger" onClick={() => toggleStatus(r.id, 'suspend')}>Заблокировать</Button>
              ) : r.status === 'suspended' ? (
                <Button variant="secondary" onClick={() => toggleStatus(r.id, 'activate')}>Активировать</Button>
              ) : null;
            }},
          ]}
          data={sellers}
        />
      </Card>
    </AppLayout>
  );
}
