/*

 MIT License

 Copyright (c) 2021 Looker Data Sciences, Inc.

 Permission is hereby granted, free of charge, to any person obtaining a copy
 of this software and associated documentation files (the "Software"), to deal
 in the Software without restriction, including without limitation the rights
 to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 copies of the Software, and to permit persons to whom the Software is
 furnished to do so, subject to the following conditions:

 The above copyright notice and this permission notice shall be included in all
 copies or substantial portions of the Software.

 THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 SOFTWARE.

 */
import type { ILookerVersions } from '@looker/sdk-codegen';
import { BrowserTransport, DefaultSettings } from '@looker/sdk-rtl';

import type { RunItValues } from '../..';

export const RunItConfigKey = 'RunItConfig';
export const RunItFormKey = 'RunItForm';
export const RunItNoConfig = { base_url: '', looker_url: '' };

const SHARED_LOOKER_SUFFIXES = new Set(['looker.com', 'cloud.looker.com']);

/**
 * Parses a URL string and ensures it uses an http or https scheme with a valid origin
 */
export const parseHttpUrl = (url: string): URL | undefined => {
  try {
    const result = new URL(url);
    if (
      (result.protocol !== 'https:' && result.protocol !== 'http:') ||
      result.origin === 'null'
    ) {
      return undefined;
    }
    return result;
  } catch {
    return undefined;
  }
};

/**
 * Returns true when the given value is a complete http(s) URL (excluding incomplete port input)
 */
export const isValidHttpUrl = (url: string): boolean =>
  Boolean(url && !url.endsWith(':') && parseHttpUrl(url));

/**
 * Verifies that a candidate server URL belongs to the same host as the configured URL.
 * Allows different ports on the same hostname, or direct parent/child HTTPS subdomains
 * (for example api.instance.looker.com and instance.looker.com).
 */
export const isMatchingServerHost = (
  configured: URL,
  candidate: URL
): boolean => {
  const configuredHost = configured.hostname.toLowerCase();
  const candidateHost = candidate.hostname.toLowerCase();
  if (configuredHost === candidateHost) {
    return true;
  }
  if (configured.protocol !== 'https:' || candidate.protocol !== 'https:') {
    return false;
  }
  const isParentSubdomain = (parent: string, child: string) => {
    const parentLabels = parent.split('.');
    if (parentLabels.length < 2 || SHARED_LOOKER_SUFFIXES.has(parent)) {
      return false;
    }
    return child.endsWith(`.${parent}`);
  };
  return (
    isParentSubdomain(configuredHost, candidateHost) ||
    isParentSubdomain(candidateHost, configuredHost)
  );
};

/**
 * Validates that versions endpoints are well-formed http(s) URLs whose hosts are consistent
 * with each other and with the configured server URL.
 */
export const validateVersionsEndpoints = (
  configuredUrl: string,
  versions?: Partial<ILookerVersions>
): ILookerVersions => {
  const apiUrlStr = versions?.api_server_url;
  const webUrlStr = versions?.web_server_url;
  if (
    typeof apiUrlStr !== 'string' ||
    typeof webUrlStr !== 'string' ||
    !isValidHttpUrl(apiUrlStr) ||
    !isValidHttpUrl(webUrlStr)
  ) {
    throw new Error('Invalid server configuration');
  }

  const apiUrl = parseHttpUrl(apiUrlStr);
  const webUrl = parseHttpUrl(webUrlStr);
  if (!apiUrl || !webUrl || !isMatchingServerHost(apiUrl, webUrl)) {
    throw new Error('Invalid server configuration');
  }

  if (configuredUrl) {
    const configured = parseHttpUrl(configuredUrl);
    if (
      !configured ||
      !isMatchingServerHost(configured, apiUrl) ||
      !isMatchingServerHost(configured, webUrl)
    ) {
      throw new Error('Invalid server configuration');
    }
  }

  return versions as ILookerVersions;
};

/**
 * Use the browser transport to GET a url
 * @param url to fetch
 */
export const getUrl = async (url: string): Promise<string | RunItValues> => {
  if (!parseHttpUrl(url)) {
    throw new Error('Invalid server configuration');
  }
  const settings = {
    ...DefaultSettings(),
    ...{ base_url: url, verify_ssl: false },
  };
  const xp = new BrowserTransport(settings);
  const response = await xp.rawRequest('GET', url);
  if (!response.ok) {
    throw new Error(
      `Request failed with status ${response.statusCode}: ${response.statusMessage}`
    );
  }
  return response.body;
};

/**
 * Gets the versions payload given a versions url
 * @param versionsUrl
 */
export const getVersions = async (
  versionsUrl: string
): Promise<ILookerVersions | undefined> => {
  let versions;
  try {
    if (!parseHttpUrl(versionsUrl)) {
      throw new Error('Invalid server configuration');
    }
    const content = await getUrl(versionsUrl);
    versions = typeof content === 'string' ? JSON.parse(content) : content;
    versions = validateVersionsEndpoints(versionsUrl, versions);
  } catch {
    throw new Error('Invalid server configuration');
  }
  return versions;
};

/**
 * Validates URL and standardizes it
 * @param url to validate
 * @returns the standardized url.origin if it's valid, or an empty string if it's not
 */
export const validateUrl = (url: string): string => {
  const result = parseHttpUrl(url);
  if (!result) return '';
  if (/^https?:\/\/[^/?#]+:$/i.test(url)) return url;
  return result.origin;
};
