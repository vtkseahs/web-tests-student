export class AdCards {
  constructor(page) {
    this.page = page;
    this.all = page.locator('[data-marker="advertisement-card"]');
  }

  byId(id) {
    const link = this.page.locator(`a[href="/advertisements/${id}"]`);
    return this.all.filter({ has: link });
  }

  title(id) {
    return this.byId(id).locator('[data-marker="ad-card-title"]');
  }

  heart(id) {
    return this.byId(id).locator('[data-marker="favorite-button"]');
  }

  async open(id) {
    await this.title(id).click();
  }

  async toggleFavorite(id) {
    await this.heart(id).click();
  }
}
