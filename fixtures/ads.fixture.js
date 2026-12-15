import { test as base, expect } from './auth.fixture.js';
import { createAd, deleteAd, endpoint, findCreatedId, newAd } from '../helpers/advertisements.js';
import { CreateAdPage } from '../pages/createAdPage.js';

export const test = base.extend({
  createdAds: async ({ request, seller }, use) => {
    const ads = new Map();
    try {
      await use(ads);
    } finally {
      const results = await Promise.allSettled(
        [...ads].map(([id, title]) => deleteAd(request, seller, id, title))
      );
      const errors = results.filter(result => result.status === 'rejected');
      if (errors.length) throw new Error(errors.map(result => result.reason.message).join('\n'));
    }
  },

  prepareAd: async ({ request, seller, createdAds }, use) => {
    await use(async () => {
      const data = newAd();
      const result = await createAd(request, seller, data);
      const id = result.id || await findCreatedId(request, seller, data.title);
      createdAds.set(id, data.title);
      return { ...data, id };
    });
  },

  ad: async ({}, use) => {
    await use(newAd());
  },

  submissions: async ({ authedPage, createdAds, request, seller, ad }, use) => {
    const submissions = [];
    let failure;

    async function saveId(post) {
      const response = await post.response();
      if (response && !response.ok()) {
        throw new Error(`Ошибка публикации: HTTP ${response.status()}`);
      }
      const result = await response?.json().catch(() => null);
      const id = result?.id || await findCreatedId(request, seller, ad.title);
      createdAds.set(id, ad.title);
      return id;
    }

    function track(post) {
      if (post.method() !== 'POST' || new URL(post.url()).pathname !== endpoint) return;
      submissions.push(saveId(post).catch(error => {
        failure = error;
      }));
    }

    authedPage.on('request', track);
    try {
      await use(submissions);
    } finally {
      authedPage.off('request', track);
      await Promise.all(submissions);
      if (failure) throw failure;
    }
  },

  createForm: async ({ authedPage, submissions }, use) => {
    const form = new CreateAdPage(authedPage);
    await form.open();
    await use(form);
  },
});

export { expect };
