'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { api, setTokens } from '@marketplace/shared';
import { Card, Input, Button } from '@marketplace/ui';

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ email: '', password: '', firstName: '', lastName: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await api<{ accessToken: string; refreshToken: string }>('/auth/register/buyer', {
        method: 'POST',
        auth: false,
        body: JSON.stringify(form),
      });
      setTokens(res.accessToken, res.refreshToken);
      router.push('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка регистрации');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ maxWidth: '400px', margin: '80px auto', padding: '0 16px' }}>
      <Card title="Регистрация покупателя">
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <Input label="Имя" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} required />
          <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          <Input label="Пароль" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
          {error && <p style={{ color: '#dc2626', margin: 0 }}>{error}</p>}
          <Button type="submit" loading={loading}>Зарегистрироваться</Button>
        </form>
        <p style={{ marginTop: '16px', textAlign: 'center' }}>
          Уже есть аккаунт? <Link href="/login">Вход</Link>
        </p>
      </Card>
    </div>
  );
}
