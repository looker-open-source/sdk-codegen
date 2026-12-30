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

import { TestConfig } from './testUtils';
import type { ITransportSettings } from './transport';
import {
  ResponseMode,
  encodeParam,
  encodePathParam,
  observeResponse,
  responseMode,
  mergeOptions,
  verifySsl,
} from './transport';
import { DelimArray } from './delimArray';
import { DefaultSettings } from './apiSettings';

const config = TestConfig();
const binaryTypes = config.testData.content_types.binary as [string];
const textTypes = config.testData.content_types.string as [string];

describe('Transport', () => {
  it('mergeOptions', () => {
    const base: ITransportSettings = DefaultSettings();
    // TODO header key values are case-sensitive. Should they be case-insensitive?
    base.headers = {
      'content-type': 'application/json',
      'x-looker-appid': 'TS-SDK',
    };
    const options = {
      verify_ssl: false,
      headers: {
        'content-type': 'application/x-www-form-urlencoded',
        'x-header': 'foo',
      },
    };
    const actual = mergeOptions(base, options);
    expect(actual).toEqual({
      agentTag: 'TS-SDK',
      base_url: '',
      headers: {
        'content-type': 'application/x-www-form-urlencoded',
        'x-header': 'foo',
        'x-looker-appid': 'TS-SDK',
      },
      timeout: 120,
      verify_ssl: false,
    });
  });

  describe('Content Type mode', () => {
    it('binary', () => {
      binaryTypes.forEach(x => {
        const actual = responseMode(x);
        expect(actual).toEqual(ResponseMode.binary);
      });
    });

    it('text or string', () => {
      textTypes.forEach(x => {
        const actual = responseMode(x);
        expect(actual).toEqual(ResponseMode.string);
      });
    });
  });

  it('encodeParam', () => {
    const today = new Date('01 January 2020 14:48 UTC');
    const ra = new DelimArray([1, 2, 3]);
    expect(encodeParam(ra)).toEqual('1%2C2%2C3');
    expect(encodeParam(today)).toEqual('2020-01-01T14%3A48%3A00.000Z');
    expect(encodeParam('foo%2Fbar')).toEqual('foo%2Fbar');
    expect(encodeParam('foo/bar')).toEqual('foo%2Fbar');
    expect(encodeParam('foo/bar?baz%20qux')).toEqual('foo%2Fbar%3Fbaz%20qux');
    expect(encodeParam(true)).toEqual('true');
    expect(encodeParam(2.3)).toEqual('2.3');
    expect(encodeParam({ created_date: 'this year to second' })).toEqual(
      '%7B%22created_date%22%3A%22this%20year%20to%20second%22%7D'
    );
  });

  it('encodePathParam rejects empty and dot-segment values', () => {
    expect(encodePathParam('foo/bar')).toEqual('foo%2Fbar');
    expect(encodePathParam('foo%2Fbar')).toEqual('foo%2Fbar');
    expect(encodePathParam('123')).toEqual('123');
    for (const bad of [null, undefined, '', '.', '..', '%2e', '%2e%2e', '%2E%2E']) {
      expect(() => encodePathParam(bad)).toThrow('Invalid path parameter');
    }
  });

  it('verifySsl defaults to true when omitted or undefined', () => {
    expect(verifySsl()).toEqual(true);
    expect(verifySsl({})).toEqual(true);
    expect(verifySsl({ verify_ssl: undefined })).toEqual(true);
    expect(verifySsl({ verify_ssl: true })).toEqual(true);
    expect(verifySsl({ verify_ssl: false })).toEqual(false);
  });

  it('observeResponse invokes transport observer before per-request observer', () => {
    const order: string[] = [];
    const raw = { url: 'https://example.com' } as any;
    const result = observeResponse(
      raw,
      r => {
        order.push('transport');
        return r;
      },
      r => {
        order.push('request');
        return r;
      }
    );
    expect(result).toBe(raw);
    expect(order).toEqual(['transport', 'request']);
  });
});
