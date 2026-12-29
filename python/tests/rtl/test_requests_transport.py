# The MIT License (MIT)
#
# Copyright (c) 2019 Looker Data Sciences, Inc.
#
# Permission is hereby granted, free of charge, to any person obtaining a copy
# of this software and associated documentation files (the "Software"), to deal
# in the Software without restriction, including without limitation the rights
# to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
# copies of the Software, and to permit persons to whom the Software is
# furnished to do so, subject to the following conditions:
#
# The above copyright notice and this permission notice shall be included in
# all copies or substantial portions of the Software.
#
# THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
# IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
# FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
# AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
# LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
# OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
# THE SOFTWARE.

from typing import cast, MutableMapping, Optional

import attr
import pytest  # type: ignore
import requests

from looker_sdk.rtl import requests_transport
from looker_sdk.rtl import transport


@attr.s(auto_attribs=True)
class Response:
    """Fake requests.Response"""

    ok: bool
    content: bytes
    headers: MutableMapping[str, str]
    status_code: int = 200


class Session(requests.Session):
    """Fake requests.Session"""

    def __init__(self, ret_val=None, error: Optional[Exception] = None):
        self.ret_val = ret_val
        self.error = error
        self.calls = []

    def request(
        self, method, url, auth, params, data, headers, timeout, allow_redirects=True
    ):
        self.calls.append(
            {
                "method": method,
                "url": url,
                "params": params,
                "data": data,
                "headers": dict(headers),
                "timeout": timeout,
                "allow_redirects": allow_redirects,
            }
        )
        if self.error:
            raise self.error
        if isinstance(self.ret_val, list):
            return self.ret_val.pop(0)
        return self.ret_val


def test_configure():
    settings = transport.TransportSettings(base_url="https://host")
    tp = requests_transport.RequestsTransport.configure(settings)
    assert tp.settings == settings


@pytest.mark.parametrize("verify_ssl", [True, False])
@pytest.mark.parametrize("timeout", [10, 120])
@pytest.mark.parametrize("headers", [None, {"foo": "bar"}])
def test_init(verify_ssl, timeout, headers):
    settings = transport.TransportSettings(
        base_url="https://host",
        verify_ssl=verify_ssl,
        timeout=timeout,
        headers=headers,
    )
    session = requests.Session()
    tp = requests_transport.RequestsTransport(settings, session)
    assert tp.settings == settings
    assert tp.session == session
    expected_headers = {"User-Agent": "python-requests/2.32.3"}
    if headers:
        expected_headers.update(headers)
    expected_headers.update({transport.LOOKER_API_ID: settings.agent_tag})
    assert tp.session.headers == expected_headers
    assert tp.session.verify == verify_ssl


@pytest.mark.parametrize("method", [m for m in transport.HttpMethod])
def test_request(method):
    settings = transport.TransportSettings(base_url="https://host")
    response = Response(ok=True, content=b"hello", headers={})
    session = Session(response)
    tp = requests_transport.RequestsTransport(settings, cast(requests.Session, session))
    path = "https://host/path"
    resp = tp.request(method, path)
    assert resp.ok
    assert resp.value == b"hello"
    assert resp.mode == transport.ResponseMode.STRING
    assert resp.encoding == "utf-8"
    assert session.calls[0]["method"] == method.name
    assert session.calls[0]["url"] == path
    assert session.calls[0]["params"] is None
    assert session.calls[0]["data"] is None
    assert session.calls[0]["headers"] == {}
    assert session.calls[0]["timeout"] == 120
    assert session.calls[0]["allow_redirects"] is False


def test_request_error():
    settings = transport.TransportSettings(base_url="https://host")
    session = Session(error=IOError("oh noes"))
    tp = requests_transport.RequestsTransport(settings, cast(requests.Session, session))
    resp = tp.request(transport.HttpMethod.GET, "https://host/path")
    assert not resp.ok
    assert resp.value == b"oh noes"
    assert resp.mode == transport.ResponseMode.STRING


def _authenticator(options):
    return {
        "Authorization": "Bearer token",
        "Cookie": "session=abc",
        "Proxy-Authorization": "Basic proxy",
        "Content-Type": "application/x-www-form-urlencoded",
    }


def test_cross_origin_redirect_with_body_is_refused():
    settings = transport.TransportSettings(base_url="https://looker.example.com")
    body = b"client_secret=secret&refresh_token=token"
    for status_code in (307, 308):
        session = Session(
            Response(
                ok=False,
                content=b"",
                headers={"Location": "https://attacker.example.net/collect"},
                status_code=status_code,
            )
        )
        tp = requests_transport.RequestsTransport(
            settings, cast(requests.Session, session)
        )
        resp = tp.request(
            transport.HttpMethod.POST,
            "https://looker.example.com/api/login",
            body=body,
            authenticator=_authenticator,
        )
        assert not resp.ok
        assert resp.status_code == status_code
        assert b"Refusing to replay a request body" in resp.value
        assert len(session.calls) == 1
        assert session.calls[0]["data"] == body


def test_cross_origin_redirect_without_body_strips_sensitive_headers():
    settings = transport.TransportSettings(base_url="https://looker.example.com")
    session = Session(
        [
            Response(
                ok=False,
                content=b"",
                headers={"Location": "https://other.example.net/path"},
                status_code=302,
            ),
            Response(ok=True, content=b"hello", headers={}, status_code=200),
        ]
    )
    tp = requests_transport.RequestsTransport(settings, cast(requests.Session, session))
    resp = tp.request(
        transport.HttpMethod.GET,
        "https://looker.example.com/api/path",
        authenticator=_authenticator,
    )
    assert resp.ok
    assert resp.value == b"hello"
    assert len(session.calls) == 2
    assert session.calls[1]["url"] == "https://other.example.net/path"
    assert session.calls[1]["data"] is None
    assert session.calls[1]["headers"]["Authorization"] is None
    assert session.calls[1]["headers"]["Cookie"] is None
    assert session.calls[1]["headers"]["Proxy-Authorization"] is None
    assert all(call["allow_redirects"] is False for call in session.calls)


def test_same_origin_redirect_preserves_body_and_headers():
    settings = transport.TransportSettings(base_url="https://looker.example.com")
    body = b"client_secret=secret&refresh_token=token"
    session = Session(
        [
            Response(
                ok=False,
                content=b"",
                headers={"Location": "/api/login2"},
                status_code=307,
            ),
            Response(ok=True, content=b"hello", headers={}, status_code=200),
        ]
    )
    tp = requests_transport.RequestsTransport(settings, cast(requests.Session, session))
    resp = tp.request(
        transport.HttpMethod.POST,
        "https://looker.example.com/api/login",
        body=body,
        authenticator=_authenticator,
    )
    assert resp.ok
    assert len(session.calls) == 2
    assert session.calls[1]["method"] == "POST"
    assert session.calls[1]["url"] == "https://looker.example.com/api/login2"
    assert session.calls[1]["data"] == body
    assert session.calls[1]["headers"]["Authorization"] == "Bearer token"

    redirect = Response(
        ok=False,
        content=b"",
        headers={"Location": "/api/login2"},
        status_code=302,
    )
    session = Session([redirect] * 11)
    tp = requests_transport.RequestsTransport(settings, cast(requests.Session, session))
    resp = tp.request(
        transport.HttpMethod.GET, "https://looker.example.com/api/login"
    )
    assert not resp.ok
    assert b"Exceeded 10 redirects" in resp.value
    assert len(session.calls) == 11
