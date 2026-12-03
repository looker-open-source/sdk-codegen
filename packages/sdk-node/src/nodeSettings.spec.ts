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

// import * as fs from 'fs';
// import 'whatwg-fetch';
import type { IApiSettings } from '@looker/sdk-rtl';
import { ApiConfigMap } from '@looker/sdk-rtl';
import { TestConfig } from '@looker/sdk-codegen-utils';
import { ApiConfig, NodeSettings, NodeSettingsIniFile } from './nodeSettings';
import { specToModel } from '@looker/sdk-codegen';
const mockIni = `
[Looker]
base_url=https\x58//self-signed.looker.com:19999
client_id=id
client_secret=secret
verify_ssl=false
timeout=31
[Looker31]
base_url=https\x58//self-signed.looker.com:19999
verify_ssl=False
timeout=30
`;

jest.mock('fs', () => {
  const original = jest.requireActual('fs');
  return {
    ...original,
    existsSync: (path: string) => {
      if (path === 'mock.ini') return true;
      if (path === 'missing.ini') return false;
      return original.existsSync(path);
    },
    readFileSync: (path: string, options: any) => {
      if (path === 'mock.ini') return mockIni;
      return original.readFileSync(path, options);
    },
  };
});

const server = 'https\x58//self-signed.looker.com:19999';

const envPrefix = 'LOOKERSDK';
const section2 = 'Looker31';

describe('NodeSettings', () => {
  let config: ReturnType<typeof TestConfig>;

  beforeAll(() => {
    config = TestConfig(specToModel);
  });

  describe('ApiConfig', () => {
    it('discovers multiple sections', () => {
      const conf = ApiConfig(mockIni);
      expect(Object.keys(conf)).toEqual(['Looker', section2]);
    });
  });

  describe('NodeSettingsIni', () => {
    beforeAll(() => {
      // clear any environment variables
      const envKey = ApiConfigMap(envPrefix);
      delete process.env[envKey.timeout];
      delete process.env[envKey.client_id];
      delete process.env[envKey.client_secret];
      delete process.env[envKey.base_url];
      delete process.env[envKey.verify_ssl];
    });

    it('settings default to the first section', () => {
      const settings = new NodeSettings(envPrefix, mockIni);
      expect(settings.timeout).toEqual(31);
      expect(settings.verify_ssl).toEqual(false);
    });

    it('retrieves the first section by name', () => {
      const settings = new NodeSettings(envPrefix, mockIni, 'Looker');
      expect(settings.timeout).toEqual(31);
    });

    it('retrieves the second section by name', () => {
      const settings = new NodeSettings(envPrefix, mockIni, section2);
      expect(settings.timeout).toEqual(30);
      expect(settings.verify_ssl).toEqual(false);
    });

    it('fails with a bad section name', () => {
      expect(
        () => new NodeSettings(envPrefix, mockIni, 'NotAGoodLookForYou')
      ).toThrow(/No section named "NotAGoodLookForYou"/);
    });
  });

  describe('NodeSettingsEnv', () => {
    beforeAll(() => {
      const envKey = ApiConfigMap(envPrefix);
      process.env[envKey.timeout] = '30';
      process.env[envKey.client_id] = 'client_id';
      process.env[envKey.client_secret] = 'client_secret';
      process.env[envKey.base_url] = server;
      process.env[envKey.verify_ssl] = 'false';
    });

    afterAll(() => {
      // reset environment variables
      const envKey = ApiConfigMap(envPrefix);
      delete process.env[envKey.timeout];
      delete process.env[envKey.client_id];
      delete process.env[envKey.client_secret];
      delete process.env[envKey.base_url];
      delete process.env[envKey.verify_ssl];
    });

    it('settings are retrieved from environment variables', () => {
      const settings = new NodeSettings(envPrefix);
      expect(settings.base_url).toEqual(server);
      expect(settings.timeout).toEqual(30);
      expect(settings.verify_ssl).toEqual(false);
    });

    it('empty file name uses environment variables', () => {
      const settings = new NodeSettingsIniFile(envPrefix);
      expect(settings.base_url).toEqual(server);
      expect(settings.timeout).toEqual(30);
      expect(settings.verify_ssl).toEqual(false);
    });

    it('partial INI uses environment variables', () => {
      const settings = new NodeSettings(envPrefix, {
        base_url: server,
      } as IApiSettings);
      expect(settings.base_url).toEqual(server);
      expect(settings.timeout).toEqual(30);
      expect(settings.verify_ssl).toEqual(false);
      const creds = settings.readConfig();
      expect(creds.client_id).toBeDefined();
      expect(creds.client_secret).toBeDefined();
    });

    it('environment variables override ini values', () => {
      const envKey = ApiConfigMap(envPrefix);
      process.env[envKey.timeout] = '66';
      process.env[envKey.verify_ssl] = '1';
      const settings = new NodeSettingsIniFile(envPrefix, config.testIni);
      expect(settings.base_url).toEqual(server);
      expect(settings.timeout).toEqual(66);
      expect(settings.verify_ssl).toEqual(true);
      // process.env[strLookerTimeout] = config.testSection['timeout'] || defaultTimeout.toString()
      // process.env[strLookerVerifySsl] = verifySsl.toString()
    });

    it('environment variables override values passed to NodeSettings constructor', () => {
      const envKey = ApiConfigMap(envPrefix);
      const prevTimeout = process.env[envKey.timeout];
      const prevVerifySsl = process.env[envKey.verify_ssl];
      const prevBaseUrl = process.env[envKey.base_url];
      try {
        process.env[envKey.base_url] = 'https://env.looker.com:19999';
        process.env[envKey.timeout] = '90';
        process.env[envKey.verify_ssl] = 'true';

        const fromObject = new NodeSettings(envPrefix, {
          base_url: 'https://ctor.looker.com:19999',
          timeout: 15,
          verify_ssl: false,
        } as IApiSettings);
        expect(fromObject.base_url).toEqual('https://env.looker.com:19999');
        expect(fromObject.timeout).toEqual(90);
        expect(fromObject.verify_ssl).toEqual(true);

        const fromIni = new NodeSettings(envPrefix, mockIni);
        expect(fromIni.base_url).toEqual('https://env.looker.com:19999');
        expect(fromIni.timeout).toEqual(90);
        expect(fromIni.verify_ssl).toEqual(true);
      } finally {
        process.env[envKey.timeout] = prevTimeout;
        process.env[envKey.verify_ssl] = prevVerifySsl;
        process.env[envKey.base_url] = prevBaseUrl;
      }
    });

    it('ignores empty verify_ssl environment variable instead of disabling SSL verification', () => {
      const envKey = ApiConfigMap(envPrefix);
      const prevVerifySsl = process.env[envKey.verify_ssl];
      try {
        process.env[envKey.verify_ssl] = '';
        const settingsEmpty = new NodeSettings(envPrefix);
        expect(settingsEmpty.verify_ssl).toEqual(true);

        process.env[envKey.verify_ssl] = '   ';
        const settingsSpaces = new NodeSettings(envPrefix);
        expect(settingsSpaces.verify_ssl).toEqual(true);
      } finally {
        process.env[envKey.verify_ssl] = prevVerifySsl;
      }
    });
  });

  describe('NodeSettingsIniFile', () => {
    beforeEach(() => {
      const envKey = ApiConfigMap(envPrefix);
      delete process.env[envKey.timeout];
      delete process.env[envKey.verify_ssl];
      delete process.env[envKey.base_url];
    });

    it('settings default to the first section', () => {
      const settings = new NodeSettingsIniFile(envPrefix, 'mock.ini');
      expect(settings.timeout).toEqual(31);
      expect(settings.verify_ssl).toEqual(false);
    });

    it('retrieves the first section by name', () => {
      const settings = new NodeSettingsIniFile(envPrefix, 'mock.ini', 'Looker');
      expect(settings.timeout).toEqual(31);
      expect(settings.verify_ssl).toEqual(false);
    });

    it('retrieves the second section by name', () => {
      const settings = new NodeSettingsIniFile(envPrefix, 'mock.ini', section2);
      expect(settings.timeout).toEqual(30);
      expect(settings.verify_ssl).toEqual(false);
    });

    it('fails with a bad section name', () => {
      expect(
        () =>
          new NodeSettingsIniFile(envPrefix, 'mock.ini', 'NotAGoodLookForYou')
      ).toThrow(/No section named "NotAGoodLookForYou"/);
    });

    it('fails with a bad file name', () => {
      expect(
        () =>
          new NodeSettingsIniFile(
            envPrefix,
            'missing.ini',
            'NotAGoodLookForYou'
          )
      ).toThrow(/File missing.ini was not found/);
    });

    it('strips trailing slashes from base_url in ini and environment variables', () => {
      const expectedBaseUrl = 'https://self-signed.looker.com:19999';
      const iniWithSlash = `
[Looker]
base_url=${expectedBaseUrl}/
client_id=id
client_secret=secret
`;
      const fromIni = new NodeSettings(envPrefix, iniWithSlash);
      expect(fromIni.base_url).toEqual(expectedBaseUrl);

      const envKey = ApiConfigMap(envPrefix);
      process.env[envKey.base_url] = `${expectedBaseUrl}///`;
      try {
        const fromEnv = new NodeSettings(envPrefix);
        expect(fromEnv.base_url).toEqual(expectedBaseUrl);
        expect(fromEnv.readConfig().base_url).toEqual(expectedBaseUrl);
      } finally {
        delete process.env[envKey.base_url];
      }
    });
  });
});
