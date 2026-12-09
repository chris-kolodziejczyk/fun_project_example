import { config } from 'dotenv';

type TestEnvironment = {
  isCI: boolean;
  projectPrefix: 'local' | 'ci';
  baseURLs: {
    ui: string;
    api: string;
    mock: string;
  };
};

export function readEnvironment(): TestEnvironment {
  config({ quiet: true });

  if (process.env.CI === 'true') {
    return {
      isCI: true,
      projectPrefix: 'ci',
      baseURLs: {
        ui: readBaseURL('ROLNOPOL_UI_BASE_URL'),
        api: readBaseURL('ROLNOPOL_API_BASE_URL'),
        mock: readBaseURL('ROLNOPOL_MOCK_BASE_URL'),
      },
    };
  }

  const baseURL = readBaseURL('ROLNOPOL_BASE_URL');

  return {
    isCI: false,
    projectPrefix: 'local',
    baseURLs: { ui: baseURL, api: baseURL, mock: baseURL },
  };
}

function readBaseURL(variable: string): string {
  const value = process.env[variable]?.trim();
  if (!value) {
    throw new Error(`Set ${variable} to the base URL of the Rolnopol instance.`);
  }

  if (!URL.canParse(value)) {
    throw new Error(`${variable} must be a valid absolute URL.`);
  }

  const url = new URL(value);
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new Error(`${variable} must use HTTP or HTTPS.`);
  }

  return url.href;
}
