import { faker } from '@faker-js/faker';

export type LoginCredentials = {
  readonly email: string;
  readonly password: string;
};

type TestUser = {
  readonly runId: string;
  readonly credentials: LoginCredentials;
  readonly displayedName: string;
};

export function createTestUser(scenario: string): TestUser {
  const runId = faker.string.alphanumeric({ length: 12, casing: 'lower' });

  return {
    runId,
    credentials: {
      email: `${scenario.toLowerCase()}-${runId}@example.com`,
      password: `Test9!${runId}`,
    },
    displayedName: 'Rolnopol Test',
  };
}
