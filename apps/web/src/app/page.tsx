'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@marketplace/shared';
import { Card, Badge } from '@marketplace/ui';

interface Category {
  id: string;
  slug: string;
  name: string;
}

interface Product {
  id: string;
  title: string;
  variants: { price: number }[];
  images: { url: string }[];
  seller?: { shopName: string };
}

export default function HomePage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    api<Category[]>('/catalog/categories', { auth: false }).then(setCategories).catch(console.error);
    api<{ data: Product[] }>('/catalog/products?limit=12', { auth: false })
      .then((r) => setProducts(r.data))
      .catch(console.error);
  }, []);

  return (
    <div>
      <header style={{ background: '#fff', borderBottom: '1px solid #e2e8f0', padding: '16px 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Link href="/" style={{ fontSize: '22px', fontWeight: 700, color: '#2563eb', textDecoration: 'none' }}>
          Маркетплейс
        </Link>
        <nav style={{ display: 'flex', gap: '20px' }}>
          <Link href="/cart">Корзина</Link>
          <Link href="/login">Вход</Link>
          <Link href="/register">Регистрация</Link>
        </nav>
      </header>

      <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '32px' }}>
        <h1 style={{ marginBottom: '24px' }}>Каталог товаров</h1>

        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '32px' }}>
          {categories.map((cat) => (
            <Link key={cat.id} href={`/category/${cat.slug}`}>
              <Badge>{cat.name}</Badge>
            </Link>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '20px' }}>
          {products.map((p) => (
            <Link key={p.id} href={`/product/${p.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
              <Card>
                {p.images[0] && (
                  <img src={p.images[0].url} alt={p.title} style={{ width: '100%', height: '160px', objectFit: 'cover', borderRadius: '8px', marginBottom: '12px' }} />
                )}
                <h3 style={{ margin: '0 0 8px', fontSize: '16px' }}>{p.title}</h3>
                <p style={{ margin: 0, fontWeight: 700, color: '#2563eb' }}>
                  от {Number(p.variants[0]?.price || 0).toLocaleString('ru-RU')} ₽
                </p>
                {p.seller && <p style={{ margin: '8px 0 0', fontSize: '12px', color: '#64748b' }}>{p.seller.shopName}</p>}
              </Card>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}
