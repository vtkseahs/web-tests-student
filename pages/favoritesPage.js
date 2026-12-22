import { BasePage } from './basePage.js';
import { AdCards } from '../components/adCards.js';

export class FavoritesPage extends BasePage {
  constructor(page) {
    super(page);
    this.cards = new AdCards(page);
    this.heading = page.locator('[data-marker="favorites-title"]');
    this.empty = page.getByRole('heading', { name: 'В избранном пока пусто', exact: true });
    this.searchInput = page.locator('[data-marker="favorites-search"]');
  }

  async open() {
    await super.open('/favorites');
  }

  async reload() {
    await this.page.reload();
  }

  async remove(id) {
    await this.cards.toggleFavorite(id);
  }

  async filterByTitle(text) {
    await this.searchInput.fill(text);
  }

  async clearSearch() {
    await this.searchInput.clear();
  }
}
