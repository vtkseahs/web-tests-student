import { test, expect } from '../../fixtures/ads.fixture.js';
import { CatalogPage } from '../../pages/catalogPage.js';
import { FavoritesPage } from '../../pages/favoritesPage.js';

async function checkFavorite(favorites, ad) {
  await expect(favorites.title(ad.id)).toHaveText(ad.title);
  await expect(favorites.title(ad.id)).toBeVisible();
  await expect(favorites.heart(ad.id)).toHaveAttribute('aria-pressed', 'true');
}

test('у нового гостя избранное пустое', async ({ page }) => {
  const favorites = new FavoritesPage(page);

  await favorites.open();

  await expect(favorites.heading).toBeVisible();
  await expect(favorites.heading).toHaveText('Избранное');
  await expect(favorites.empty).toBeVisible();
  await expect(favorites.cards).toHaveCount(0);
});

test('добавление объявления в избранное из каталога', async ({ page, prepareAd }) => {
  const ad = await prepareAd();
  const catalog = new CatalogPage(page);
  const favorites = new FavoritesPage(page);
  await catalog.open();

  await catalog.addToFavorites(ad);

  await expect(catalog.heart(ad.id)).toHaveAttribute('aria-pressed', 'true');
  await favorites.open();
  await checkFavorite(favorites, ad);
});

test('избранное сохраняется после обновления страницы', async ({ page, prepareAd }) => {
  const ad = await prepareAd();
  const catalog = new CatalogPage(page);
  const favorites = new FavoritesPage(page);
  await catalog.open();
  await catalog.addToFavorites(ad);
  await favorites.open();
  await checkFavorite(favorites, ad);

  await page.reload();

  await checkFavorite(favorites, ad);
});

test('удаление из избранного снимает сердечко в каталоге', async ({ page, prepareAd }) => {
  const ad = await prepareAd();
  const catalog = new CatalogPage(page);
  const favorites = new FavoritesPage(page);
  await catalog.open();
  await catalog.addToFavorites(ad);
  await favorites.open();
  await checkFavorite(favorites, ad);

  await favorites.heart(ad.id).click();

  await expect(favorites.card(ad.id)).toHaveCount(0);
  await expect(favorites.empty).toBeVisible();
  await expect(favorites.cards).toHaveCount(0);
  await catalog.open();
  await catalog.search(ad.title);
  await expect(catalog.heart(ad.id)).toHaveAttribute('aria-pressed', 'false');
});

test('поиск без совпадений и очистка поиска в избранном', async ({ page, prepareAd }) => {
  const first = await prepareAd();
  const second = await prepareAd();
  const catalog = new CatalogPage(page);
  const favorites = new FavoritesPage(page);
  await catalog.open();
  await catalog.addToFavorites(first);
  await catalog.addToFavorites(second);
  await favorites.open();
  await expect(favorites.cards).toHaveCount(2);
  await checkFavorite(favorites, first);
  await checkFavorite(favorites, second);

  await favorites.search('Холодильник');

  await expect(favorites.empty).toBeVisible();
  await expect(favorites.cards).toHaveCount(0);

  await favorites.search('');
  await expect(favorites.cards).toHaveCount(2);
  await checkFavorite(favorites, first);
  await checkFavorite(favorites, second);
});
