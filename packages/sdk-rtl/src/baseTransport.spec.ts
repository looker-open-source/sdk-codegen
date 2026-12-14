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

import { BaseTransport } from './baseTransport';
import type {
  Authenticator,
  HttpMethod,
  IRawRequest,
  IRawResponse,
  ITransportSettings,
  SDKResponse,
  Values,
} from './transport';
import { DefaultSettings } from './apiSettings';

class TestTransport extends BaseTransport {
  constructor(options: ITransportSettings = DefaultSettings()) {
    super(options);
  }

  public callInitRequest(
    method: HttpMethod,
    path: string,
    body?: any,
    authenticator?: Authenticator,
    options?: Partial<ITransportSettings>
  ) {
    return this.initRequest(method, path, body, authenticator, options);
  }

  async parseResponse<TSuccess, TError>(
    _raw: IRawResponse
  ): Promise<SDKResponse<TSuccess, TError>> {
    throw new Error('Not implemented');
  }

  async rawRequest(
    _method: HttpMethod,
    _path: string,
    _queryParams?: Values,
    _body?: any,
    _authenticator?: Authenticator,
    _options?: Partial<ITransportSettings>
  ): Promise<IRawResponse> {
    throw new Error('Not implemented');
  }

  async request<TSuccess, TError>(
    _method: HttpMethod,
    _path: string,
    _queryParams?: any,
    _body?: any,
    _authenticator?: Authenticator,
    _options?: Partial<ITransportSettings>
  ): Promise<SDKResponse<TSuccess, TError>> {
    throw new Error('Not implemented');
  }

  async stream<TSuccess>(
    _callback: (response: Response) => Promise<TSuccess>,
    _method: HttpMethod,
    _path: string,
    _queryParams?: Values,
    _body?: any,
    _authenticator?: Authenticator,
    _options?: Partial<ITransportSettings>
  ): Promise<TSuccess> {
    throw new Error('Not implemented');
  }

  async retry(_wait: IRawRequest): Promise<IRawResponse> {
    throw new Error('Not implemented');
  }
}

describe('BaseTransport initRequest AbortSignal handling', () => {
  const originalTimeout = AbortSignal.timeout;
  const originalAny = (AbortSignal as any).any;
  let debugSpy: jest.SpyInstance;

  beforeEach(() => {
    debugSpy = jest.spyOn(console, 'debug').mockReturnValue(undefined);
  });

  afterEach(() => {
    AbortSignal.timeout = originalTimeout;
    (AbortSignal as any).any = originalAny;
    debugSpy.mockRestore();
  });

  it('sets timeout signal without logging when AbortSignal.timeout is defined and no caller signal is passed', async () => {
    const fakeTimeoutSignal = new AbortController().signal;
    const timeoutSpy = jest.fn().mockReturnValue(fakeTimeoutSignal);
    AbortSignal.timeout = timeoutSpy;

    const xp = new TestTransport();
    const props = await xp.callInitRequest(
      'GET',
      'https://example.com',
      undefined,
      undefined,
      {
        timeout: 30,
      }
    );

    expect(timeoutSpy).toHaveBeenCalledWith(30000);
    expect(props.signal).toBe(fakeTimeoutSignal);
    expect(debugSpy).not.toHaveBeenCalled();
  });

  it('combines caller signal and timeout signal when AbortSignal.any is available', async () => {
    const fakeTimeoutSignal = new AbortController().signal;
    const fakeCombinedSignal = new AbortController().signal;
    const callerSignal = new AbortController().signal;
    AbortSignal.timeout = jest.fn().mockReturnValue(fakeTimeoutSignal);
    const anySpy = jest.fn().mockReturnValue(fakeCombinedSignal);
    (AbortSignal as any).any = anySpy;

    const xp = new TestTransport();
    const props = await xp.callInitRequest(
      'GET',
      'https://example.com',
      undefined,
      undefined,
      {
        timeout: 15,
        signal: callerSignal,
      }
    );

    expect(anySpy).toHaveBeenCalledWith([callerSignal, fakeTimeoutSignal]);
    expect(props.signal).toBe(fakeCombinedSignal);
    expect(debugSpy).not.toHaveBeenCalled();
  });

  it('preserves caller signal when AbortSignal.any is unavailable', async () => {
    const fakeTimeoutSignal = new AbortController().signal;
    const callerSignal = new AbortController().signal;
    AbortSignal.timeout = jest.fn().mockReturnValue(fakeTimeoutSignal);
    (AbortSignal as any).any = undefined;

    const xp = new TestTransport();
    const props = await xp.callInitRequest(
      'GET',
      'https://example.com',
      undefined,
      undefined,
      {
        signal: callerSignal,
      }
    );

    expect(props.signal).toBe(callerSignal);
    expect(debugSpy).toHaveBeenCalledWith(
      'Cannot combine cancel signal and timeout. AbortSignal.any is not available in this transport.'
    );
  });

  it('logs debug message and preserves caller signal when AbortSignal.timeout is undefined', async () => {
    const callerSignal = new AbortController().signal;
    (AbortSignal as any).timeout = undefined;

    const xp = new TestTransport();
    const propsNoSignal = await xp.callInitRequest(
      'GET',
      'https://example.com'
    );
    expect(propsNoSignal.signal).toBeUndefined();
    expect(debugSpy).toHaveBeenCalledWith(
      'AbortSignal.timeout is not defined. Timeout will use default behavior'
    );

    debugSpy.mockClear();
    const propsWithSignal = await xp.callInitRequest(
      'GET',
      'https://example.com',
      undefined,
      undefined,
      { signal: callerSignal }
    );
    expect(propsWithSignal.signal).toBe(callerSignal);
    expect(debugSpy).toHaveBeenCalledWith(
      'AbortSignal.timeout is not defined. Timeout will use default behavior'
    );
  });
});
