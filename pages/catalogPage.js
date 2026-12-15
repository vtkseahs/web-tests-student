import { MainPage } from './mainPage.js';

export class CatalogPage extends MainPage {
  constructor(page) {
    super(page);
    this.searchInput = page.locator('[data-marker="search-input"]');
    this.cards = page.locator('[data-marker="advertisement-card"]');
    this.myAdsLink = page.locator('[data-marker="my-ads-dropdown-link"]');
    this.myAds = page.locator('[data-marker="my-ads-grid"]');
  }

  card(id) {
    return this.cards.filter({ has: this.page.locator(`a[href="/advertisements/${id}"]`) });
  }

  title(id) {
    return this.card(id).locator('[data-marker="ad-card-title"]');
  }

  heart(id) {
    return this.card(id).locator('[data-marker="favorite-button"]');
  }

  async search(title) {
    const [response] = await Promise.all([
      this.page.waitForResponse(response => {
        const url = new URL(response.url());
        return response.request().method() === 'GET'
          && url.pathname === '/api/v1/advertisements'
          && url.searchParams.get('search') === title;
      }),
      this.searchInput.fill(title),
    ]);
    if (!response.ok()) {
      throw new Error(`Ошибка поиска «${title}»: HTTP ${response.status()}`);
    }
    const { items } = await response.json();
    return items;
  }

  async addToFavorites(ad) {
    await this.search(ad.title);
    await this.heart(ad.id).click();
  }

  async openMyAds() {
    await this.userMenu.click();
    await this.myAdsLink.click();
  }
}
