'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { api } from '@marketplace/shared';
import { Card, Button, Input } from '@marketplace/ui';

interface Product {
  id: string;
  title: string;
  description: string;
  variants: { id: string; price: number; stock: number; sku: string }[];
  images: { url: string }[];
  seller?: { shopName: string };
}

export default function ProductPage() {
  const params = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [variantId, setVariantId] = useState('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    api<Product>(`/catalog/products/${params.id}`, { auth: false })
      .then((p) => {
        setProduct(p);
        if (p.variants[0]) setVariantId(p.variants[0].id);
      })
      .catch(console.error);
  }, [params.id]);

  function addToCart() {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const existing = cart.find((i: { variantId: string }) => i.variantId === variantId);
    if (existing) {
      existing.quantity += quantity;
    } else {
      cart.push({ variantId, quantity, productId: product?.id, title: product?.title });
    }
    localStorage.setItem('cart', JSON.stringify(cart));
    alert('Добавлено в корзину');
  }

  if (!product) return <p style={{ padding: '32px' }}>Загрузка...</p>;

  const variant = product.variants.find((v) => v.id === variantId);

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '32px' }}>
      <Link href="/">← Назад</Link>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px', marginTop: '24px' }}>
        <div>
          {product.images[0] && (
            <img src={product.images[0].url} alt={product.title} style={{ width: '100%', borderRadius: '12px' }} />
          )}
        </div>
        <Card>
          <h1 style={{ marginTop: 0 }}>{product.title}</h1>
          {product.seller && <p style={{ color: '#64748b' }}>Продавец: {product.seller.shopName}</p>}
          <p>{product.description}</p>
          <p style={{ fontSize: '24px', fontWeight: 700, color: '#2563eb' }}>
            {Number(variant?.price || 0).toLocaleString('ru-RU')} ₽
          </p>
          <p>В наличии: {variant?.stock || 0}</p>
          <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
            <Input
              type="number"
              label="Количество"
              min={1}
              max={variant?.stock}
              value={quantity}
              onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
            />
          </div>
          <Button onClick={addToCart} style={{ marginTop: '16px' }} disabled={!variant?.stock}>
            В корзину
          </Button>
        </Card>
      </div>
    </div>
  );
}
