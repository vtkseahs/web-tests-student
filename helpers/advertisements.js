import { randomUUID } from 'node:crypto';
import { createReadStream } from 'node:fs';

export const photo = 'assets/test-photo.png';
export const endpoint = '/api/v1/advertisement';

export function newAd() {
  return {
    title: `Лампа ${randomUUID()}`,
    description: 'Белая настольная лампа с регулируемой высотой',
    price: 1250,
    quantity: 2,
  };
}

export async function findCreatedId(request, seller, title) {
  const response = await request.get('/api/v1/my/advertisements', {
    headers: { Authorization: `Bearer ${seller.token}` },
    params: { search: title },
    failOnStatusCode: true,
  });
  const { items } = await response.json();
  const matches = items.filter(ad => ad.title === title && ad.user_id === seller.user.id);
  if (matches.length !== 1 || !matches[0].id) {
    throw new Error(`Не удалось однозначно определить ID объявления «${title}»`);
  }
  return matches[0].id;
}

export async function createAd(request, seller, data) {
  const response = await request.post(endpoint, {
    headers: { Authorization: `Bearer ${seller.token}` },
    multipart: { ...data, photos: createReadStream(photo) },
    failOnStatusCode: true,
  });
  return response.json();
}

export async function deleteAd(request, seller, id, title) {
  if (!id || !title || !seller.user.id) {
    throw new Error('Недостаточно данных для удаления объявления');
  }
  const options = {
    headers: { Authorization: `Bearer ${seller.token}` },
    params: { id },
    failOnStatusCode: true,
  };
  const response = await request.get(endpoint, options);
  const ad = await response.json();
  if (ad.user_id !== seller.user.id || ad.id !== id || ad.title !== title) {
    throw new Error(`У объявления ${id} не совпадает владелец, ID или название. Удаление отменено`);
  }
  await request.delete(endpoint, options);
}
