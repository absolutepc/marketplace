'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@marketplace/shared';
import { AppLayout, Card, Input, Button } from '@marketplace/ui';

const nav = [
  { href: '/', label: 'Дашборд' },
  { href: '/products', label: 'Товары' },
  { href: '/orders', label: 'Заказы' },
  { href: '/finance', label: 'Финансы' },
];

interface Category {
  id: string;
  name: string;
}

export default function NewProductPage() {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState({
    categoryId: '',
    title: '',
    description: '',
    sku: '',
    price: '',
    stock: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api<Category[]>('/catalog/categories', { auth: false }).then(setCategories).catch(console.error);
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const product = await api<{ id: string }>('/catalog/seller/products', {
        method: 'POST',
        body: JSON.stringify({
          categoryId: form.categoryId,
          title: form.title,
          description: form.description,
          variants: [{
            sku: form.sku,
            price: parseFloat(form.price),
            stock: parseInt(form.stock),
          }],
        }),
      });
      router.push(`/products/${product.id}/images`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка');
    } finally {
      setLoading(false);
    }
  }

  return (
    <AppLayout title="Кабинет продавца" nav={nav}>
      <Card title="Новый товар">
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxWidth: '500px' }}>
          <label>
            Категория
            <select value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} required style={{ width: '100%', padding: '10px', marginTop: '4px' }}>
              <option value="">Выберите категорию</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          <Input label="Название" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          <Input label="Описание" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
          <Input label="SKU" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} required />
          <Input label="Цена" type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
          <Input label="Остаток" type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} required />
          {error && <p style={{ color: '#dc2626' }}>{error}</p>}
          <Button type="submit" loading={loading}>Создать</Button>
        </form>
      </Card>
    </AppLayout>
  );
}
