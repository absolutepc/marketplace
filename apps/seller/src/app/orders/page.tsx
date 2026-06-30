'use client';

import { useEffect, useState } from 'react';
import { api } from '@marketplace/shared';
import { AppLayout, Card, Badge, Button, Input, Table } from '@marketplace/ui';

const nav = [
  { href: '/', label: 'Дашборд' },
  { href: '/products', label: 'Товары' },
  { href: '/orders', label: 'Заказы' },
  { href: '/finance', label: 'Финансы' },
];

interface SubOrder {
  id: string;
  status: string;
  items: { productTitle: string; quantity: number; sellerAmount: number }[];
  order: { createdAt: string; shippingAddress: Record<string, string> };
  shipment?: { trackingNumber: string; carrier: string };
}

export default function SellerOrdersPage() {
  const [orders, setOrders] = useState<SubOrder[]>([]);
  const [shipForm, setShipForm] = useState<{ id: string; tracking: string; carrier: string } | null>(null);

  useEffect(() => {
    api<SubOrder[]>('/orders/seller/my').then(setOrders).catch(console.error);
  }, []);

  async function ship(subOrderId: string) {
    if (!shipForm) return;
    await api(`/orders/seller/sub-orders/${subOrderId}/ship`, {
      method: 'POST',
      body: JSON.stringify({ trackingNumber: shipForm.tracking, carrier: shipForm.carrier }),
    });
    const updated = await api<SubOrder[]>('/orders/seller/my');
    setOrders(updated);
    setShipForm(null);
  }

  return (
    <AppLayout title="Кабинет продавца" nav={nav}>
      <h2>Заказы</h2>
      <Card>
        <Table
          columns={[
            { key: 'date', header: 'Дата', render: (r) => new Date(r.order.createdAt).toLocaleDateString('ru-RU') },
            { key: 'items', header: 'Товары', render: (r) => r.items.map((i) => i.productTitle).join(', ') },
            { key: 'status', header: 'Статус', render: (r) => <Badge>{r.status}</Badge> },
            { key: 'amount', header: 'Сумма', render: (r) => `${r.items.reduce((s, i) => s + Number(i.sellerAmount), 0).toLocaleString('ru-RU')} ₽` },
            { key: 'actions', header: '', render: (r) => {
              if (r.status === 'processing' && !r.shipment) {
                return (
                  <Button variant="secondary" onClick={() => setShipForm({ id: r.id, tracking: '', carrier: 'Почта России' })}>
                    Отправить
                  </Button>
                );
              }
              if (r.shipment) return <span>{r.shipment.trackingNumber}</span>;
              return null;
            }},
          ]}
          data={orders}
        />
      </Card>

      {shipForm && (
        <Card title="Данные отправки" style={{ marginTop: '16px', maxWidth: '400px' }}>
          <Input label="Трек-номер" value={shipForm.tracking} onChange={(e) => setShipForm({ ...shipForm, tracking: e.target.value })} />
          <Input label="Перевозчик" value={shipForm.carrier} onChange={(e) => setShipForm({ ...shipForm, carrier: e.target.value })} />
          <Button style={{ marginTop: '12px' }} onClick={() => ship(shipForm.id)}>Подтвердить отправку</Button>
        </Card>
      )}
    </AppLayout>
  );
}
