import type { Page, Response } from '@playwright/test';

type ResponseMatch = {
  method: string;
  pathname: string;
};

export async function waitForResponseDuring(
  page: Page,
  { method, pathname }: ResponseMatch,
  action: () => Promise<unknown>,
): Promise<Response> {
  const expectedMethod = method.toUpperCase();
  const [response] = await Promise.all([
    page.waitForResponse(
      (candidate) =>
        candidate.request().method() === expectedMethod &&
        new URL(candidate.url()).pathname === pathname,
    ),
    Promise.resolve().then(action),
  ]);

  return response;
}
