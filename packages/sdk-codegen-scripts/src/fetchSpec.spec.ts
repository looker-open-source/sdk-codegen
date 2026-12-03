/*

 Copyright 2026 Google LLC

 Use of this source code is governed by an MIT-style
 license that can be found in the LICENSE file or at
 https://opensource.org/licenses/MIT

 */

import { NodeTransport } from '@looker/sdk-node';
import { login } from './fetchSpec';
import type { ISDKConfigProps } from './sdkConfig';

describe('fetchSpec login', () => {
  const originalClientId = process.env.LOOKERSDK_CLIENT_ID;
  const originalClientSecret = process.env.LOOKERSDK_CLIENT_SECRET;

  afterEach(() => {
    if (originalClientId === undefined) {
      delete process.env.LOOKERSDK_CLIENT_ID;
    } else {
      process.env.LOOKERSDK_CLIENT_ID = originalClientId;
    }
    if (originalClientSecret === undefined) {
      delete process.env.LOOKERSDK_CLIENT_SECRET;
    } else {
      process.env.LOOKERSDK_CLIENT_SECRET = originalClientSecret;
    }
  });

  it('sends credentials in a form-encoded POST body without query parameters or mutating props', async () => {
    const requestSpy = jest
      .spyOn(NodeTransport.prototype, 'request')
      .mockResolvedValue({
        ok: true,
        value: { access_token: 'sample-token-123' },
      });

    const props: ISDKConfigProps = {
      api_version: '4.0',
      api_versions: '4.0',
      base_url: 'https://example.looker.com:19999/',
      client_id: 'test_client_id',
      client_secret: 'test_secret+1=2',
      verify_ssl: true,
    };
    const propsBefore = { ...props };

    const token = await login(props);

    expect(token).toBe('sample-token-123');
    expect(requestSpy).toHaveBeenCalledTimes(1);
    expect(requestSpy).toHaveBeenCalledWith(
      'POST',
      'https://example.looker.com:19999/api/4.0/login',
      undefined,
      'client_id=test_client_id&client_secret=test_secret%2B1%3D2',
      undefined,
      expect.objectContaining({
        headers: expect.objectContaining({
          'content-type': 'application/x-www-form-urlencoded',
        }),
        verify_ssl: true,
      })
    );
    expect(props).toEqual(propsBefore);
    expect((props as any).headers).toBeUndefined();
  });

  it('falls back to environment variables when props credentials are undefined', async () => {
    process.env.LOOKERSDK_CLIENT_ID = 'env_client_id';
    process.env.LOOKERSDK_CLIENT_SECRET = 'env_secret&part=3';

    const requestSpy = jest
      .spyOn(NodeTransport.prototype, 'request')
      .mockResolvedValue({
        ok: true,
        value: { access_token: 'env-token-456' },
      });

    const props = {
      api_version: '4.0',
      api_versions: '4.0',
      base_url: 'https://example.looker.com:19999',
      verify_ssl: false,
    } as ISDKConfigProps;

    const token = await login(props);

    expect(token).toBe('env-token-456');
    expect(requestSpy).toHaveBeenCalledWith(
      'POST',
      'https://example.looker.com:19999/api/4.0/login',
      undefined,
      'client_id=env_client_id&client_secret=env_secret%26part%3D3',
      undefined,
      expect.objectContaining({
        headers: expect.objectContaining({
          'content-type': 'application/x-www-form-urlencoded',
        }),
        verify_ssl: false,
      })
    );
  });

  it('throws when the login response does not include an access_token', async () => {
    jest.spyOn(console, 'log').mockImplementation(() => undefined);
    jest.spyOn(NodeTransport.prototype, 'request').mockResolvedValue({
      ok: true,
      value: {},
    });

    const props: ISDKConfigProps = {
      api_version: '4.0',
      api_versions: '4.0',
      base_url: 'https://example.looker.com:19999',
      client_id: 'test_client_id',
      client_secret: 'test_secret+1=2',
      verify_ssl: true,
    };

    await expect(login(props)).rejects.toThrow(
      'Access token could not be retrieved.'
    );
  });
});
