'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { AppLayout, Card, Button } from '@marketplace/ui';

const nav = [
  { href: '/products', label: 'Товары' },
];

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/v1';

export default function UploadImagesPage() {
  const params = useParams();
  const router = useRouter();
  const [uploading, setUploading] = useState(false);

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    const token = localStorage.getItem('accessToken');
    await fetch(`${API_URL}/upload/products/${params.id}/images`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });

    setUploading(false);
    router.push('/products');
  }

  return (
    <AppLayout title="Кабинет продавца" nav={nav}>
      <Card title="Загрузка изображения">
        <p>Добавьте хотя бы одно изображение перед отправкой на модерацию.</p>
        <input type="file" accept="image/*" onChange={handleUpload} disabled={uploading} />
        {uploading && <p>Загрузка...</p>}
        <Button style={{ marginTop: '16px' }} onClick={() => router.push('/products')}>Готово</Button>
      </Card>
    </AppLayout>
  );
}
