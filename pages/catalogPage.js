import { BasePage } from './basePage.js';
import { AdCards } from '../components/adCards.js';

export class CatalogPage extends BasePage {
  constructor(page) {
    super(page);
    this.searchInput = page.locator('[data-marker="search-input"]');
    this.cards = new AdCards(page);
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
    await this.cards.toggleFavorite(ad.id);
  }
}
