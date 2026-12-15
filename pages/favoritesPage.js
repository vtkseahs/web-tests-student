import { CatalogPage } from './catalogPage.js';

export class FavoritesPage extends CatalogPage {
  constructor(page) {
    super(page);
    this.heading = page.locator('[data-marker="favorites-title"]');
    this.empty = page.getByRole('heading', { name: 'В избранном пока пусто', exact: true });
    this.searchInput = page.locator('[data-marker="favorites-search"]');
  }

  async open() {
    await this.page.goto('/favorites');
  }

  async search(text) {
    await this.searchInput.fill(text);
  }
}
