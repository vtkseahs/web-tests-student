import { BasePage } from './basePage.js';

export class AdPage extends BasePage {
  constructor(page) {
    super(page);
    this.title = page.locator('[data-marker="ad-title"]');
    this.description = page.locator('[data-marker="ad-description"]');
    this.price = page.locator('[data-marker="ad-price"]');
    this.quantity = page.locator('[data-marker="ad-quantity"]');
  }

  photo(title) {
    return this.page.locator('[data-marker="ad-detail-page"]').getByRole('img', { name: title });
  }

  async photoWidth(title) {
    return this.photo(title).evaluate(img => img.naturalWidth);
  }
}
