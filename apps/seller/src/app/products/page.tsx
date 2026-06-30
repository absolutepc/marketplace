'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@marketplace/shared';
import { AppLayout, Card, Badge, Button, Table } from '@marketplace/ui';

const nav = [
  { href: '/', label: 'Дашборд' },
  { href: '/products', label: 'Товары' },
  { href: '/orders', label: 'Заказы' },
  { href: '/finance', label: 'Финансы' },
  { href: '/stock', label: 'Движение товара' },
];

interface Product {
  id: string;
  title: string;
  status: string;
  variants: { price: number; stock: number }[];
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    api<{ data: Product[] }>('/catalog/seller/products').then((r) => setProducts(r.data)).catch(console.error);
  }, []);

  async function submitForModeration(id: string) {
    await api(`/catalog/seller/products/${id}/submit`, { method: 'POST' });
    const r = await api<{ data: Product[] }>('/catalog/seller/products');
    setProducts(r.data);
  }

  const statusBadge = (s: string) => {
    const map: Record<string, 'default' | 'warning' | 'success' | 'danger'> = {
      draft: 'default', moderation: 'warning', published: 'success', rejected: 'danger',
    };
    return <Badge variant={map[s] || 'default'}>{s}</Badge>;
  };

  return (
    <AppLayout title="Кабинет продавца" nav={nav}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '24px' }}>
        <h2>Мои товары</h2>
        <Link href="/products/new"><Button>Добавить товар</Button></Link>
      </div>
      <Card>
        <Table
          columns={[
            { key: 'title', header: 'Название' },
            { key: 'status', header: 'Статус', render: (r) => statusBadge(r.status) },
            { key: 'price', header: 'Цена', render: (r) => `${Number(r.variants[0]?.price || 0).toLocaleString('ru-RU')} ₽` },
            { key: 'stock', header: 'Остаток', render: (r) => String(r.variants[0]?.stock || 0) },
            { key: 'actions', header: '', render: (r) => (
              r.status === 'draft' ? (
                <Button variant="secondary" onClick={() => submitForModeration(r.id)}>На модерацию</Button>
              ) : null
            )},
          ]}
          data={products}
        />
      </Card>
    </AppLayout>
  );
}
