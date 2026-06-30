'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, setTokens } from '@marketplace/shared';
import { Card, Input, Button } from '@marketplace/ui';

export default function SellerRegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    email: '', password: '', shopName: '', legalType: 'ip' as 'ip' | 'ooo', inn: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api<{ accessToken: string; refreshToken: string }>('/auth/register/seller', {
        method: 'POST',
        auth: false,
        body: JSON.stringify(form),
      });
      setTokens(res.accessToken, res.refreshToken);
      router.push('/payment');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ maxWidth: '450px', margin: '40px auto', padding: '0 16px' }}>
      <Card title="Регистрация продавца">
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <Input label="Название магазина" value={form.shopName} onChange={(e) => setForm({ ...form, shopName: e.target.value })} required />
          <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          <Input label="Пароль" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
          <Input label="ИНН" value={form.inn} onChange={(e) => setForm({ ...form, inn: e.target.value })} required />
          <label>
            Тип:
            <select value={form.legalType} onChange={(e) => setForm({ ...form, legalType: e.target.value as 'ip' | 'ooo' })} style={{ marginLeft: '8px', padding: '8px' }}>
              <option value="ip">ИП</option>
              <option value="ooo">ООО</option>
            </select>
          </label>
          {error && <p style={{ color: '#dc2626' }}>{error}</p>}
          <Button type="submit" loading={loading}>Зарегистрироваться</Button>
        </form>
      </Card>
    </div>
  );
}
