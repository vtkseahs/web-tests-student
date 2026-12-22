import { BasePage } from './basePage.js';

export class MyAdsPage extends BasePage {
  constructor(page) {
    super(page);
    this.grid = page.locator('[data-marker="my-ads-grid"]');
  }

  title(text) {
    return this.grid.getByText(text, { exact: true });
  }
}
