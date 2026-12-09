import { test as base } from '@playwright/test';

import { RolnopolApi } from '../../api/rolnopol.api';

export const test = base.extend<{ rolnopolApi: RolnopolApi }>({
  rolnopolApi: async ({ request }, use) => {
    await use(new RolnopolApi(request));
  },
});
