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

import {
  ApiConfigMap,
  ApiSettings,
  ValueSettings,
  strBadConfiguration,
} from './apiSettings';
import { defaultTimeout } from './transport';

const envPrefix = 'LOOKERSDK';
const envKey = ApiConfigMap(envPrefix);
const strLookerBaseUrl = envKey.base_url;
const strLookerTimeout = envKey.timeout;
const strLookerVerifySsl = envKey.verify_ssl;

describe('SDK configuration', () => {
  describe('ValueSettings', () => {
    it('initializes to defaults', () => {
      const settings = ValueSettings({}, envPrefix);
      expect(settings.base_url).toEqual('');
      expect(settings.verify_ssl).toEqual(true);
      expect(settings.timeout).toEqual(defaultTimeout);
    });

    it('retrieves the first section by name', () => {
      const settings = ValueSettings(
        {
          [strLookerBaseUrl]: 'base',
          [strLookerTimeout]: '30',
          [strLookerVerifySsl]: 'false',
        },
        envPrefix
      );
      expect(settings.base_url).toEqual('base');
      expect(settings.verify_ssl).toEqual(false);
      expect(settings.timeout).toEqual(30);
    });

    it('unquotes ValueSettings', () => {
      const settings = ValueSettings(
        {
          [strLookerBaseUrl]: '"base"',
          [strLookerTimeout]: "'30'",
          [strLookerVerifySsl]: "'false'",
        },
        envPrefix
      );
      expect(settings.base_url).toEqual('base');
      expect(settings.verify_ssl).toEqual(false);
      expect(settings.timeout).toEqual(30);
    });

    it('strips trailing slashes in ValueSettings', () => {
      const settings = ValueSettings(
        {
          [strLookerBaseUrl]: '"https://my-instance.looker.com///"',
        },
        envPrefix
      );
      expect(settings.base_url).toEqual('https://my-instance.looker.com');
    });
  });

  describe('ApiSettings', () => {
    it('initialization', () => {
      const settings = new ApiSettings({
        base_url: 'base',
        timeout: 30,
        verify_ssl: false,
      });
      expect(settings.base_url).toEqual('base');
      expect(settings.verify_ssl).toEqual(false);
      expect(settings.timeout).toEqual(30);
    });

    it('unquotes initialization', () => {
      const settings = new ApiSettings({
        base_url: '"base"',
        timeout: 30,
        verify_ssl: false,
      });
      expect(settings.base_url).toEqual('base');
      expect(settings.verify_ssl).toEqual(false);
      expect(settings.timeout).toEqual(30);
    });

    it('fails with missing required values', () => {
      const values = {
        base_url: '',
      };

      expect(() => new ApiSettings(values)).toThrow(strBadConfiguration);
    });

    it('strips trailing slashes during initialization', () => {
      const settings = new ApiSettings({
        base_url: 'https://my-instance.looker.com/',
      });
      expect(settings.base_url).toEqual('https://my-instance.looker.com');

      const quotedSettings = new ApiSettings({
        base_url: "'https://my-instance.looker.com///'",
      });
      expect(quotedSettings.base_url).toEqual('https://my-instance.looker.com');
    });

    it('fails when base_url contains only slashes', () => {
      expect(() => new ApiSettings({ base_url: '///' })).toThrow(
        strBadConfiguration
      );
    });

    it('defaults verify_ssl to true for undefined, empty, or unrecognized values', () => {
      expect(
        new ApiSettings({ base_url: 'base', verify_ssl: undefined }).verify_ssl
      ).toEqual(true);
      expect(
        new ApiSettings({
          base_url: 'base',
          verify_ssl: '' as unknown as boolean,
        }).verify_ssl
      ).toEqual(true);
      expect(
        new ApiSettings({
          base_url: 'base',
          verify_ssl: '   ' as unknown as boolean,
        }).verify_ssl
      ).toEqual(true);
      expect(
        new ApiSettings({
          base_url: 'base',
          verify_ssl: 'invalid' as unknown as boolean,
        }).verify_ssl
      ).toEqual(true);
      expect(
        new ApiSettings({
          base_url: 'base',
          verify_ssl: ' true ' as unknown as boolean,
        }).verify_ssl
      ).toEqual(true);
      expect(
        new ApiSettings({
          base_url: 'base',
          verify_ssl: ' false ' as unknown as boolean,
        }).verify_ssl
      ).toEqual(false);
      expect(
        new ApiSettings({
          base_url: 'base',
          verify_ssl: '0' as unknown as boolean,
        }).verify_ssl
      ).toEqual(false);
    });
  });
});
