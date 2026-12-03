/*

 Copyright 2026 Google LLC

 Use of this source code is governed by an MIT-style
 license that can be found in the LICENSE file or at
 https://opensource.org/licenses/MIT

 */

import type {
  Authenticator,
  HttpMethod,
  IApiSection,
  IApiSettings,
  IRequestProps,
  SDKResponse,
} from '@looker/sdk-rtl';
import {
  APIMethods,
  ApiSettings,
  DefaultSettings,
  StatusCode,
} from '@looker/sdk-rtl';
import { NodeSession } from './nodeSession';
import { NodeTransport } from './nodeTransport';

class MockSettings extends ApiSettings {
  readConfig(_section?: string): IApiSection {
    return { client_id: 'id', client_secret: 'secret' };
  }
}

const tokenResponse = (access_token: string, expires_in = 3600) =>
  ({
    ok: true,
    value: { access_token, token_type: 'Bearer', expires_in },
  } as SDKResponse<any, any>);

describe('NodeSession', () => {
  const settings = new MockSettings({
    ...DefaultSettings(),
    base_url: 'https://myinstance.looker.com:19999',
  } as IApiSettings);

  it('logs in API user and sudoes when starting unauthenticated', async () => {
    const transport = new NodeTransport(settings);
    const seenCalls: Array<{
      method: HttpMethod;
      path: string;
      authHeader?: string;
    }> = [];
    const request = jest
      .spyOn(transport, 'request')
      .mockImplementation(
        async (
          method,
          path,
          _queryParams,
          _body,
          authenticator?: Authenticator
        ) => {
          const props = authenticator
            ? await authenticator({ headers: {} } as IRequestProps)
            : ({ headers: {} } as IRequestProps);
          seenCalls.push({
            method,
            path,
            authHeader: props.headers.Authorization,
          });
          return tokenResponse(path === '/api/4.0/login/5' ? 'sudo-5' : 'api');
        }
      );

    const session = new NodeSession(settings, transport);
    await session.login('5');

    expect(request).toHaveBeenCalledTimes(2);
    expect(seenCalls).toEqual([
      { method: 'POST', path: '/api/4.0/login', authHeader: undefined },
      { method: 'POST', path: '/api/4.0/login/5', authHeader: 'Bearer api' },
    ]);
    expect(session.isSudo()).toEqual(true);
    const props = await session.authenticate({ headers: {} } as IRequestProps);
    expect(props.headers.Authorization).toEqual('Bearer sudo-5');
  });

  it('renews expired sudo token using active API token instead of expired sudo token', async () => {
    const transport = new NodeTransport(settings);
    let sudoCount = 0;
    const seenCalls: Array<{
      method: HttpMethod;
      path: string;
      authHeader?: string;
    }> = [];
    jest
      .spyOn(transport, 'request')
      .mockImplementation(
        async (
          method,
          path,
          _queryParams,
          _body,
          authenticator?: Authenticator
        ) => {
          const props = authenticator
            ? await authenticator({ headers: {} } as IRequestProps)
            : ({ headers: {} } as IRequestProps);
          seenCalls.push({
            method,
            path,
            authHeader: props.headers.Authorization,
          });
          if (path === '/api/4.0/login') {
            return tokenResponse('api-token', 3600);
          }
          if (path === '/api/4.0/login/5') {
            sudoCount += 1;
            return tokenResponse(`sudo-token-${sudoCount}`, 900);
          }
          return { ok: true, value: '' } as SDKResponse<any, any>;
        }
      );

    const session = new NodeSession(settings, transport);
    await session.login('5');

    // Expire _sudoToken while _authToken remains active and _sudoToken.access_token is still populated
    session._sudoToken.expiresAt = new Date(Date.now() - 60_000);
    expect(session._sudoToken.access_token).toEqual('sudo-token-1');
    expect(session._authToken.isActive()).toEqual(true);
    expect(session.isSudo()).toEqual(false);
    expect(session.isAuthenticated()).toEqual(false);

    const props = await session.authenticate({ headers: {} } as IRequestProps);
    expect(props.headers.Authorization).toEqual('Bearer sudo-token-2');
    expect(session.isSudo()).toEqual(true);
    expect(seenCalls).toEqual([
      { method: 'POST', path: '/api/4.0/login', authHeader: undefined },
      {
        method: 'POST',
        path: '/api/4.0/login/5',
        authHeader: 'Bearer api-token',
      },
      {
        method: 'POST',
        path: '/api/4.0/login/5',
        authHeader: 'Bearer api-token',
      },
    ]);
  });

  it('reverts cleanly to active API token via login() or logout() after sudo token expires', async () => {
    const transport = new NodeTransport(settings);
    const seenPaths: string[] = [];
    jest
      .spyOn(transport, 'request')
      .mockImplementation(async (_method, path) => {
        seenPaths.push(path);
        if (path === '/api/4.0/login') {
          return tokenResponse('api-token', 3600);
        }
        if (path === '/api/4.0/login/5') {
          return tokenResponse('sudo-token', 900);
        }
        return { ok: true, value: '' } as SDKResponse<any, any>;
      });

    // Case 1: login() with no sudoId after _sudoToken expires
    const session1 = new NodeSession(settings, transport);
    await session1.login('5');
    session1._sudoToken.expiresAt = new Date(Date.now() - 60_000);

    const revertedToken = await session1.login();
    expect(revertedToken.access_token).toEqual('api-token');
    expect(session1.isSudo()).toEqual(false);
    expect(session1.isAuthenticated()).toEqual(true);
    const props1 = await session1.authenticate({
      headers: {},
    } as IRequestProps);
    expect(props1.headers.Authorization).toEqual('Bearer api-token');

    // Case 2: logout() after _sudoToken expires clears sudoId without calling DELETE /logout
    seenPaths.length = 0;
    const session2 = new NodeSession(settings, transport);
    await session2.login('5');
    session2._sudoToken.expiresAt = new Date(Date.now() - 60_000);

    const loggedOut = await session2.logout();
    expect(loggedOut).toEqual(false);
    expect(session2.sudoId).toEqual('');
    expect(session2.isSudo()).toEqual(false);
    expect(session2.isAuthenticated()).toEqual(true);
    expect(seenPaths).toEqual(['/api/4.0/login', '/api/4.0/login/5']);
    const props2 = await session2.authenticate({
      headers: {},
    } as IRequestProps);
    expect(props2.headers.Authorization).toEqual('Bearer api-token');
  });

  it('does not fall back to admin API token when sudo login fails', async () => {
    const transport = new NodeTransport(settings);
    let sudoAttempts = 0;
    jest
      .spyOn(transport, 'request')
      .mockImplementation(async (_method, path) => {
        if (path === '/api/4.0/login') {
          return tokenResponse('admin-api-token', 3600);
        }
        if (path === '/api/4.0/login/999') {
          sudoAttempts += 1;
          return {
            ok: false,
            error: { message: 'Not found', documentation_url: null },
            statusCode: StatusCode.NotFound,
          } as SDKResponse<any, any>;
        }
        return { ok: true, value: '' } as SDKResponse<any, any>;
      });

    const session = new NodeSession(settings, transport);
    await expect(session.login('999')).rejects.toThrow('Not found');

    // Admin _authToken was fetched, but session must NOT report authenticated or expose admin token
    expect(session._authToken.isActive()).toEqual(true);
    expect(session.sudoId).toEqual('999');
    expect(session.isSudo()).toEqual(false);
    expect(session.isAuthenticated()).toEqual(false);
    expect(session.activeToken.access_token).toEqual('');

    // Reusing session must retry sudo (and fail), never sending Bearer admin-api-token
    await expect(
      session.authenticate({ headers: {} } as IRequestProps)
    ).rejects.toThrow('Not found');
    expect(sudoAttempts).toEqual(2);
  });

  it('encodes sudoId as a single path segment and rejects invalid values', async () => {
    const transport = new NodeTransport(settings);
    const seenPaths: string[] = [];
    jest
      .spyOn(transport, 'request')
      .mockImplementation(async (_method, path) => {
        seenPaths.push(path);
        if (path === '/api/4.0/login') {
          return tokenResponse('api-token', 3600);
        }
        return tokenResponse('sudo-token', 900);
      });

    const session = new NodeSession(settings, transport);
    for (const invalidId of [
      '   ',
      '.',
      '..',
      '%2e%2e',
      'invalid/id',
      '../other',
      'invalid\\id',
      'foo%2Fbar',
    ]) {
      await expect(session.login(invalidId)).rejects.toThrow(
        /Invalid sudo user id/
      );
    }
    expect(seenPaths).toEqual([]);
    expect(session.sudoId).toEqual('');
    expect(session.isAuthenticated()).toEqual(false);

    await session.login('user-123');
    expect(seenPaths).toEqual(['/api/4.0/login', '/api/4.0/login/user-123']);

    seenPaths.length = 0;
    await session.login('user?tab=1#top');
    expect(seenPaths).toEqual([
      '/api/4.0/logout',
      '/api/4.0/login/user%3Ftab%3D1%23top',
    ]);
  });

  it('throws and resets sudo token when sudo login response lacks access_token', async () => {
    const transport = new NodeTransport(settings);
    jest
      .spyOn(transport, 'request')
      .mockImplementation(async (_method, path) => {
        if (path === '/api/4.0/login') {
          return tokenResponse('api-token', 3600);
        }
        return {
          ok: true,
          value: { token_type: 'Bearer', expires_in: 900 },
        } as SDKResponse<any, any>;
      });

    const session = new NodeSession(settings, transport);
    await expect(session.login('user-123')).rejects.toThrow(
      /did not include an access_token/
    );
    expect(session.sudoId).toEqual('user-123');
    expect(session.isSudo()).toEqual(false);
    expect(session.isAuthenticated()).toEqual(false);
    expect(session.activeToken.access_token).toEqual('');
  });

  it('keeps sudo session unauthenticated if sudo re-auth fails during 401 retry', async () => {
    const transport = new NodeTransport(settings);
    let sudoCallCount = 0;
    const userAuthHeaders: Array<string | undefined> = [];
    jest
      .spyOn(transport, 'request')
      .mockImplementation(
        async (
          _method,
          path,
          _queryParams,
          _body,
          authenticator?: Authenticator
        ) => {
          try {
            const props = authenticator
              ? await authenticator({ headers: {} } as IRequestProps)
              : ({ headers: {} } as IRequestProps);
            if (path === '/api/4.0/login') {
              return tokenResponse('api-token', 3600);
            }
            if (path === '/api/4.0/login/42') {
              sudoCallCount += 1;
              if (sudoCallCount === 1) {
                return tokenResponse('sudo-42-initial', 900);
              }
              return {
                ok: false,
                error: { message: 'User disabled' },
                statusCode: StatusCode.Forbidden,
              } as SDKResponse<any, any>;
            }
            userAuthHeaders.push(props.headers.Authorization);
            return {
              ok: false,
              error: { message: 'Requires authentication.' },
              statusCode: StatusCode.Unauthorized,
            } as SDKResponse<any, any>;
          } catch (e: any) {
            return {
              ok: false,
              error: { type: 'sdk_error', message: e.message },
            } as SDKResponse<any, any>;
          }
        }
      );

    const session = new NodeSession(settings, transport);
    await session.login('42');

    const sdk = new APIMethods(session, '4.0');
    sdk.apiVersion = '4.0';
    sdk.apiPath = `${settings.base_url}/api/4.0`;

    const res = await sdk.get('/user');
    expect(res.ok).toEqual(false);
    expect(userAuthHeaders).toEqual(['Bearer sudo-42-initial']);
    expect(session.sudoId).toEqual('42');
    expect(session.isAuthenticated()).toEqual(false);
    expect(session.isSudo()).toEqual(false);
    expect(session.activeToken.access_token).toEqual('');
  });
});
