import { test, expect } from '../../fixtures/ads.fixture.js';
import { photo } from '../../helpers/advertisements.js';
import { CreateAdPage } from '../../pages/createAdPage.js';
import { CatalogPage } from '../../pages/catalogPage.js';
import { AdPage } from '../../pages/adPage.js';

test('публикация объявления и поиск в каталоге', async ({ authedPage, createForm, submissions, ad }) => {
  const catalog = new CatalogPage(authedPage);
  const details = new AdPage(authedPage);

  await createForm.fill(ad, photo);
  await createForm.submit();

  await expect(authedPage).toHaveURL('/my/advertisements');
  expect(submissions, 'Количество запросов на публикацию').toHaveLength(1);
  const id = await submissions[0];
  await catalog.open();
  await catalog.openMyAds();
  await expect(authedPage).toHaveURL('/my/advertisements');
  await expect(catalog.myAds.getByText(ad.title, { exact: true })).toBeVisible();

  await catalog.open();
  const results = await catalog.search(ad.title);
  expect(results, 'Выдача по уникальному названию').toEqual([
    expect.objectContaining({ id, title: ad.title }),
  ]);
  await expect(catalog.cards).toHaveCount(1);
  await expect(catalog.title(id)).toHaveText(ad.title);
  await catalog.title(id).click();

  await expect(authedPage).toHaveURL(`/advertisements/${id}`);
  await expect(details.title).toHaveText(ad.title);
  await expect(details.description).toHaveText(ad.description);
  await expect(details.price).toHaveText(`${ad.price.toLocaleString('ru-RU')} ₽`);
  await expect(details.quantity).toHaveText(`В наличии ${ad.quantity} шт.`);
  const image = details.photo(ad.title);
  await expect(image).toBeVisible();
  await expect.poll(() => image.evaluate(img => img.naturalWidth), {
    message: 'Фотография объявления должна загрузиться',
  }).toBeGreaterThan(0);
});

test('пустая форма показывает ошибки названия, описания и фото', async ({ createForm, submissions }) => {
  await createForm.submit();

  await expect(createForm.form).toBeVisible();
  await expect(createForm.titleError).toBeVisible();
  await expect(createForm.titleError).toHaveText('Введите название объявления');
  await expect(createForm.descriptionError).toBeVisible();
  await expect(createForm.descriptionError).toHaveText('Добавьте описание');
  await expect(createForm.photoError).toBeVisible();
  await expect(createForm.photoError).toHaveText('Загрузите хотя бы одну фотографию');
  expect(submissions, 'Запрос на публикацию пустой формы').toHaveLength(0);
});

async function checkForm(form, ad, submissions) {
  await expect(form.form).toBeVisible();
  await expect(form.title).toHaveValue(ad.title);
  await expect(form.description).toHaveValue(ad.description);
  await expect(form.price).toHaveValue(String(ad.price));
  await expect(form.quantity).toHaveValue(String(ad.quantity));
  await expect(form.preview).toBeVisible();
  expect(submissions, 'Запрос на публикацию при ошибке в форме').toHaveLength(0);
}

test('цена выше миллиона блокирует публикацию', async ({ createForm, submissions, ad }) => {
  ad.price = 1000001;
  await createForm.fill(ad, photo);

  await createForm.submit();

  await expect(createForm.priceError).toBeVisible();
  await expect(createForm.priceError).toHaveText('Цена не должна превышать 1 000 000 ₽');
  await checkForm(createForm, ad, submissions);
});

test('количество больше 100 блокирует публикацию', async ({ createForm, submissions, ad }) => {
  ad.quantity = 101;
  await createForm.fill(ad, photo);

  await createForm.submit();

  await expect(createForm.quantityError).toBeVisible();
  await expect(createForm.quantityError).toHaveText('Количество не должно превышать 100');
  await checkForm(createForm, ad, submissions);
});

test('гостя перенаправляет на страницу входа при создании объявления', async ({ page }) => {
  const createForm = new CreateAdPage(page);

  await createForm.open();

  await expect(page).toHaveURL('/auth/login');
  await expect(createForm.loginHeading).toBeVisible();
});
