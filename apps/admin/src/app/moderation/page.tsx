'use client';

import { useEffect, useState } from 'react';
import { api } from '@marketplace/shared';
import { AppLayout, Card, Button } from '@marketplace/ui';

const nav = [
  { href: '/', label: 'Дашборд' },
  { href: '/moderation', label: 'Модерация' },
];

interface Product {
  id: string;
  title: string;
  description: string;
  seller: { shopName: string };
  images: { url: string }[];
}

export default function ModerationPage() {
  const [queue, setQueue] = useState<Product[]>([]);

  useEffect(() => {
    api<{ data: Product[] }>('/moderation/queue').then((r) => setQueue(r.data)).catch(console.error);
  }, []);

  async function approve(id: string) {
    await api(`/moderation/${id}/approve`, { method: 'POST' });
    const r = await api<{ data: Product[] }>('/moderation/queue');
    setQueue(r.data);
  }

  async function reject(id: string) {
    const reason = prompt('Причина отклонения:');
    if (!reason) return;
    await api(`/moderation/${id}/reject`, { method: 'POST', body: JSON.stringify({ reason }) });
    const r = await api<{ data: Product[] }>('/moderation/queue');
    setQueue(r.data);
  }

  return (
    <AppLayout title="Админ-панель" nav={nav}>
      <h2>Модерация товаров</h2>
      {queue.length === 0 ? (
        <Card><p>Очередь пуста</p></Card>
      ) : (
        queue.map((p) => (
          <Card key={p.id} style={{ marginBottom: '16px' }}>
            <div style={{ display: 'flex', gap: '20px' }}>
              {p.images[0] && <img src={p.images[0].url} alt={p.title} style={{ width: '120px', height: '120px', objectFit: 'cover', borderRadius: '8px' }} />}
              <div style={{ flex: 1 }}>
                <h3>{p.title}</h3>
                <p style={{ color: '#64748b' }}>Продавец: {p.seller.shopName}</p>
                <p>{p.description.slice(0, 200)}...</p>
                <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                  <Button onClick={() => approve(p.id)}>Одобрить</Button>
                  <Button variant="danger" onClick={() => reject(p.id)}>Отклонить</Button>
                </div>
              </div>
            </div>
          </Card>
        ))
      )}
    </AppLayout>
  );
}
