'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Card, Button } from '@marketplace/ui';

interface CartItem {
  variantId: string;
  quantity: number;
  title: string;
}

export default function CartPage() {
  const [cart, setCart] = useState<CartItem[]>([]);

  useEffect(() => {
    setCart(JSON.parse(localStorage.getItem('cart') || '[]'));
  }, []);

  function removeItem(variantId: string) {
    const updated = cart.filter((i) => i.variantId !== variantId);
    setCart(updated);
    localStorage.setItem('cart', JSON.stringify(updated));
  }

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '32px' }}>
      <h1>Корзина</h1>
      {cart.length === 0 ? (
        <p>Корзина пуста. <Link href="/">Перейти в каталог</Link></p>
      ) : (
        <>
          {cart.map((item) => (
            <Card key={item.variantId} style={{ marginBottom: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <strong>{item.title}</strong>
                <p style={{ margin: '4px 0 0' }}>Кол-во: {item.quantity}</p>
              </div>
              <Button variant="danger" onClick={() => removeItem(item.variantId)}>Удалить</Button>
            </Card>
          ))}
          <Link href="/checkout">
            <Button>Оформить заказ</Button>
          </Link>
        </>
      )}
    </div>
  );
}
