'use client';

import { useEffect, useState } from 'react';
import { api } from '@marketplace/shared';
import { AppLayout, Card, Input, Button } from '@marketplace/ui';

const nav = [
  { href: '/', label: 'Дашборд' },
  { href: '/settings', label: 'Настройки' },
];

export default function SettingsPage() {
  const [settings, setSettings] = useState({
    registrationFee: '',
    defaultCommissionPercent: '',
    autoCompleteDays: '',
  });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    api<{ registrationFee: number; defaultCommissionPercent: number; autoCompleteDays: number }>('/admin/settings')
      .then((s) => setSettings({
        registrationFee: String(s.registrationFee),
        defaultCommissionPercent: String(s.defaultCommissionPercent),
        autoCompleteDays: String(s.autoCompleteDays),
      }))
      .catch(console.error);
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    await api('/admin/settings', {
      method: 'PATCH',
      body: JSON.stringify({
        registrationFee: parseFloat(settings.registrationFee),
        defaultCommissionPercent: parseFloat(settings.defaultCommissionPercent),
        autoCompleteDays: parseInt(settings.autoCompleteDays),
      }),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  return (
    <AppLayout title="Админ-панель" nav={nav}>
      <Card title="Настройки платформы">
        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxWidth: '400px' }}>
          <Input label="Стоимость регистрации продавца (₽)" value={settings.registrationFee} onChange={(e) => setSettings({ ...settings, registrationFee: e.target.value })} />
          <Input label="Комиссия по умолчанию (%)" value={settings.defaultCommissionPercent} onChange={(e) => setSettings({ ...settings, defaultCommissionPercent: e.target.value })} />
          <Input label="Авто-завершение заказа (дней)" value={settings.autoCompleteDays} onChange={(e) => setSettings({ ...settings, autoCompleteDays: e.target.value })} />
          <Button type="submit">Сохранить</Button>
          {saved && <p style={{ color: '#16a34a' }}>Сохранено</p>}
        </form>
      </Card>
    </AppLayout>
  );
}
