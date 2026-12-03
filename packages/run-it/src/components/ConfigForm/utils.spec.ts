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

import { BrowserTransport } from '@looker/sdk-rtl';
import { getVersions, isValidHttpUrl, validateUrl } from './utils';

describe('configUtils', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('validateUrl', () => {
    test('invalid urls are empty', () => {
      const actual = validateUrl('foo');
      expect(actual).toEqual('');
    });

    test('non-http(s) schemes are rejected', () => {
      expect(validateUrl('custom-scheme:test')).toEqual('');
      expect(validateUrl('custom-scheme:')).toEqual('');
      expect(validateUrl('ftp://example.com')).toEqual('');
      expect(validateUrl('ftp://example.com:')).toEqual('');
      expect(validateUrl('data:text/plain,hello')).toEqual('');
      expect(validateUrl('mailto:user@example.com')).toEqual('');
    });

    test('parseable urls are normalized', () => {
      let actual = validateUrl('h');
      expect(actual).toEqual('');
      actual = validateUrl('http');
      expect(actual).toEqual('');
      actual = validateUrl('http:foo');
      expect(actual).toEqual('http://foo');
      actual = validateUrl('http:foo?bar');
      expect(actual).toEqual('http://foo');
      actual = validateUrl('http://foo?bar');
      expect(actual).toEqual('http://foo');
      actual = validateUrl('http://foo/bar');
      expect(actual).toEqual('http://foo');
      actual = validateUrl('http:/foo');
      expect(actual).toEqual('http://foo');
      actual = validateUrl('http://foo');
      expect(actual).toEqual('http://foo');
      actual = validateUrl('http://foo:');
      expect(actual).toEqual('http://foo:');
      actual = validateUrl('http://foo:1');
      expect(actual).toEqual('http://foo:1');
      actual = validateUrl('https:/foo:19999/');
      expect(actual).toEqual('https://foo:19999');
      actual = validateUrl('https:/foo:19999/?foo=bar');
      expect(actual).toEqual('https://foo:19999');
      actual = validateUrl('https://foo:19999/');
      expect(actual).toEqual('https://foo:19999');
    });
  });

  describe('isValidHttpUrl', () => {
    test('accepts complete http(s) urls and rejects incomplete or non-http urls', () => {
      expect(isValidHttpUrl('https://myinstance.looker.com')).toBe(true);
      expect(isValidHttpUrl('http://localhost:19999')).toBe(true);
      expect(isValidHttpUrl('http://foo:')).toBe(false);
      expect(isValidHttpUrl('custom-scheme:test')).toBe(false);
      expect(isValidHttpUrl('ftp://example.com')).toBe(false);
      expect(isValidHttpUrl('data:text/plain,hello')).toBe(false);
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

    test('accepts matching host with different ports', async () => {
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

    test('accepts HTTPS subdomain relationship for Looker instance', async () => {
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

    test('rejects non-2xx responses', async () => {
      mockRawResponse(
        {
          api_server_url: 'https://myinstance.looker.com:19999',
          web_server_url: 'https://myinstance.looker.com',
        },
        false,
        500
      );
      await expect(
        getVersions('https://myinstance.looker.com:19999/versions')
      ).rejects.toThrow('Invalid server configuration');
    });

    test('rejects non-http(s) endpoint urls in versions response', async () => {
      mockRawResponse({
        api_server_url: 'https://myinstance.looker.com:19999',
        web_server_url: 'custom-scheme:test',
      });
      await expect(
        getVersions('https://myinstance.looker.com:19999/versions')
      ).rejects.toThrow('Invalid server configuration');
    });

    test('rejects mismatched hosts in versions response', async () => {
      mockRawResponse({
        api_server_url: 'https://myinstance.looker.com:19999',
        web_server_url: 'https://other-host.example.com',
      });
      await expect(
        getVersions('https://myinstance.looker.com:19999/versions')
      ).rejects.toThrow('Invalid server configuration');
    });

    test('rejects sibling subdomains under shared Looker suffix', async () => {
      mockRawResponse({
        api_server_url: 'https://tenant-a.looker.com:19999',
        web_server_url: 'https://tenant-b.looker.com',
      });
      await expect(
        getVersions('https://tenant-a.looker.com:19999/versions')
      ).rejects.toThrow('Invalid server configuration');
    });
  });
});
