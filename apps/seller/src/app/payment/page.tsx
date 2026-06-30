'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@marketplace/shared';
import { Card, Button } from '@marketplace/ui';

export default function PaymentPage() {
  const router = useRouter();
  const [payment, setPayment] = useState<{ paymentUrl: string; amount: number } | null>(null);

  useEffect(() => {
    api<{ paymentUrl: string; amount: number }>('/payments/seller/registration')
      .then(setPayment)
      .catch(console.error);
  }, []);

  return (
    <div style={{ maxWidth: '450px', margin: '80px auto' }}>
      <Card title="Оплата регистрации">
        <p>Для активации аккаунта продавца необходимо оплатить регистрацию.</p>
        {payment && (
          <>
            <p style={{ fontSize: '24px', fontWeight: 700 }}>{payment.amount.toLocaleString('ru-RU')} ₽</p>
            <Button onClick={() => { window.location.href = payment.paymentUrl; }}>
              Оплатить
            </Button>
          </>
        )}
      </Card>
    </div>
  );
}
