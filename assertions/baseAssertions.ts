import { expect, type APIResponse, type Response } from '@playwright/test';

export abstract class BaseAssertions {
  expectHttpStatus(response: APIResponse | Response, expectedStatus: number): void {
    expect(response.status()).toBe(expectedStatus);
  }
}
