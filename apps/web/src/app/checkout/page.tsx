'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@marketplace/shared';
import { Card, Input, Button } from '@marketplace/ui';

export default function CheckoutPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [address, setAddress] = useState({
    city: '',
    street: '',
    building: '',
    postalCode: '',
    recipientName: '',
    recipientPhone: '',
  });

  async function handleCheckout(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');

    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    if (!cart.length) {
      setError('Корзина пуста');
      setLoading(false);
      return;
    }

    try {
      const res = await api<{ paymentUrl: string; orderId: string }>('/orders/checkout', {
        method: 'POST',
        body: JSON.stringify({
          items: cart.map((i: { variantId: string; quantity: number }) => ({
            variantId: i.variantId,
            quantity: i.quantity,
          })),
          shippingAddress: address,
        }),
      });

      localStorage.removeItem('cart');
      window.location.href = res.paymentUrl;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка оформления');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ maxWidth: '500px', margin: '0 auto', padding: '32px' }}>
      <Card title="Оформление заказа">
        <form onSubmit={handleCheckout} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <Input label="Город" value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })} required />
          <Input label="Улица" value={address.street} onChange={(e) => setAddress({ ...address, street: e.target.value })} required />
          <Input label="Дом" value={address.building} onChange={(e) => setAddress({ ...address, building: e.target.value })} required />
          <Input label="Индекс" value={address.postalCode} onChange={(e) => setAddress({ ...address, postalCode: e.target.value })} required />
          <Input label="Получатель" value={address.recipientName} onChange={(e) => setAddress({ ...address, recipientName: e.target.value })} required />
          <Input label="Телефон" value={address.recipientPhone} onChange={(e) => setAddress({ ...address, recipientPhone: e.target.value })} required />
          {error && <p style={{ color: '#dc2626' }}>{error}</p>}
          <Button type="submit" loading={loading}>Оплатить</Button>
        </form>
      </Card>
    </div>
  );
}
