/*

 Copyright 2026 Google LLC

 Use of this source code is governed by an MIT-style
 license that can be found in the LICENSE file or at
 https://opensource.org/licenses/MIT

 */

import { BrowserTransport } from '@looker/sdk-rtl';
import { getVersions, isValidHttpUrl, validateUrl } from './utils';

describe('OAuthForm utils', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('validateUrl', () => {
    test('rejects invalid and non-http(s) urls', () => {
      expect(validateUrl('foo')).toEqual('');
      expect(validateUrl('custom-scheme:test')).toEqual('');
      expect(validateUrl('custom-scheme:')).toEqual('');
      expect(validateUrl('ftp://example.com')).toEqual('');
      expect(validateUrl('ftp://example.com:')).toEqual('');
      expect(validateUrl('data:text/plain,hello')).toEqual('');
      expect(validateUrl('mailto:user@example.com')).toEqual('');
    });

    test('normalizes valid http(s) urls and allows trailing port colon', () => {
      expect(validateUrl('https://myinstance.looker.com:19999/')).toEqual(
        'https://myinstance.looker.com:19999'
      );
      expect(validateUrl('http://localhost:')).toEqual('http://localhost:');
      expect(validateUrl('http://localhost:19999/path?a=b')).toEqual(
        'http://localhost:19999'
      );
    });
  });

  describe('isValidHttpUrl', () => {
    test('accepts complete http(s) urls and rejects incomplete or non-http urls', () => {
      expect(isValidHttpUrl('https://myinstance.looker.com')).toBe(true);
      expect(isValidHttpUrl('http://localhost:19999')).toBe(true);
      expect(isValidHttpUrl('http://localhost:')).toBe(false);
      expect(isValidHttpUrl('custom-scheme:test')).toBe(false);
      expect(isValidHttpUrl('ftp://example.com')).toBe(false);
    });
  });

  describe('getVersions', () => {
    const mockRawResponse = (body: any, ok = true, statusCode = 200) =>
      jest.spyOn(BrowserTransport.prototype, 'rawRequest').mockResolvedValue({
        ok,
        statusCode,
        statusMessage: ok ? 'OK' : 'Error',
        contentType: 'application/json',
        body: typeof body === 'string' ? body : JSON.stringify(body),
        url: '',
        method: 'GET',
        headers: {},
        requestStarted: 0,
        responseCompleted: 0,
      });

    test('accepts matching host across different ports', async () => {
      const payload = {
        api_server_url: 'https://myinstance.looker.com:19999',
        web_server_url: 'https://myinstance.looker.com',
      };
      mockRawResponse(payload);
      const versions = await getVersions(
        'https://myinstance.looker.com:19999/versions'
      );
      expect(versions).toEqual(payload);
    });

    test('accepts HTTPS parent/child subdomain endpoints', async () => {
      const payload = {
        api_server_url: 'https://api.myinstance.looker.com',
        web_server_url: 'https://myinstance.looker.com',
      };
      mockRawResponse(payload);
      const versions = await getVersions(
        'https://api.myinstance.looker.com/versions'
      );
      expect(versions).toEqual(payload);
    });

    test('rejects non-2xx HTTP status responses', async () => {
      mockRawResponse(
        {
          api_server_url: 'https://myinstance.looker.com:19999',
          web_server_url: 'https://myinstance.looker.com',
        },
        false,
        404
      );
      await expect(
        getVersions('https://myinstance.looker.com:19999/versions')
      ).rejects.toThrow('Invalid server configuration');
    });

    test('rejects non-http(s) endpoint urls', async () => {
      mockRawResponse({
        api_server_url: 'https://myinstance.looker.com:19999',
        web_server_url: 'data:text/plain,hello',
      });
      await expect(
        getVersions('https://myinstance.looker.com:19999/versions')
      ).rejects.toThrow('Invalid server configuration');
    });

    test('rejects mismatched hosts in versions payload', async () => {
      mockRawResponse({
        api_server_url: 'https://myinstance.looker.com:19999',
        web_server_url: 'https://other-host.example.com',
      });
      await expect(
        getVersions('https://myinstance.looker.com:19999/versions')
      ).rejects.toThrow('Invalid server configuration');
    });

    test('rejects sibling subdomains under shared Looker domain', async () => {
      mockRawResponse({
        api_server_url: 'https://tenant-a.cloud.looker.com',
        web_server_url: 'https://tenant-b.cloud.looker.com',
      });
      await expect(
        getVersions('https://tenant-a.cloud.looker.com/versions')
      ).rejects.toThrow('Invalid server configuration');
    });
  });
});
