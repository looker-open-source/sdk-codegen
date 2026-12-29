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


class Session:
    """Fake requests.Session"""

    def __init__(self, ret_val, error=False):
        self.headers = {}
        self.ret_val = ret_val
        self.error = error
        self.calls = []

    def request(
        self, method, url, auth, params, data, headers, timeout, allow_redirects=True
    ):
        """Fake requests.Session.request"""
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
            raise IOError((54, "Connection reset by peer"))
        if isinstance(self.ret_val, list):
            return self.ret_val.pop(0)
        return self.ret_val


@attr.s(auto_attribs=True, kw_only=True)
class TransportSettings(transport.PTransportSettings):
    """Fake TransportSettings"""

    base_url: str = ""
    verify_ssl: bool = True
    timeout: int = 120
    headers: Optional[MutableMapping[str, str]] = None
    agent_tag: str = "foobar"

    def is_configured(self):
        return True


@pytest.fixture
def settings():
    """Fake TransportSettings fixture"""
    return TransportSettings(headers=None, verify_ssl=True)


def test_configure(settings):
    """Test RequestsTransport.configure"""
    tp = requests_transport.RequestsTransport.configure(settings)
    assert isinstance(tp, requests_transport.RequestsTransport)
    assert tp.settings == settings
    assert tp.session.verify == settings.verify_ssl
    assert tp.session.headers.get(transport.LOOKER_API_ID) == settings.agent_tag


@pytest.mark.parametrize(
    "headers,encoding,mode",
    [
        ({"Content-Type": "application/json"}, "utf-8", transport.ResponseMode.STRING),
        (
            {"Content-Type": "application/json; charset=utf-8"},
            "utf-8",
            transport.ResponseMode.STRING,
        ),
        (
            {"Content-Type": "application/json; charset=iso-8859-1"},
            "iso-8859-1",
            transport.ResponseMode.STRING,
        ),
        (
            {"Content-Type": "application/octet-stream"},
            "utf-8",
            transport.ResponseMode.BINARY,
        ),
        ({"Content-Type": "image/png"}, "utf-8", transport.ResponseMode.BINARY),
        ({"Content-Type": "text/csv"}, "utf-8", transport.ResponseMode.STRING),
    ],
)
def test_request_ok(settings, headers, encoding, mode):
    """Test RequestsTransport.request with ok response"""
    session = Session(Response(True, b"hello", headers))
    tp = requests_transport.RequestsTransport(settings, cast(requests.Session, session))
    resp = tp.request(transport.HttpMethod.GET, "https://host")
    assert resp.ok is True
    assert resp.value == b"hello"
    assert resp.response_mode == mode
    assert resp.encoding == encoding


@pytest.mark.parametrize(
    "headers,encoding,mode",
    [
        ({"Content-Type": "application/json"}, "utf-8", transport.ResponseMode.STRING),
        (
            {"Content-Type": "application/json; charset=utf-8"},
            "utf-8",
            transport.ResponseMode.STRING,
        ),
        (
            {"Content-Type": "application/json; charset=iso-8859-1"},
            "iso-8859-1",
            transport.ResponseMode.STRING,
        ),
        (
            {"Content-Type": "application/octet-stream"},
            "utf-8",
            transport.ResponseMode.BINARY,
        ),
        ({"Content-Type": "image/png"}, "utf-8", transport.ResponseMode.BINARY),
        ({"Content-Type": "text/csv"}, "utf-8", transport.ResponseMode.STRING),
    ],
)
def test_request_not_ok(settings, headers, encoding, mode):
    """Test RequestsTransport.request with not ok response"""
    session = Session(Response(False, b"hello", headers))
    tp = requests_transport.RequestsTransport(settings, cast(requests.Session, session))
    resp = tp.request(transport.HttpMethod.GET, "https://host")
    assert resp.ok is False
    assert resp.value == b"hello"
    assert resp.response_mode == mode
    assert resp.encoding == encoding


def test_request_error(settings):
    """Test RequestsTransport.request with error"""
    session = Session(ret_val=None, error=True)
    tp = requests_transport.RequestsTransport(settings, cast(requests.Session, session))
    resp = tp.request(transport.HttpMethod.GET, "https://host")
    assert resp.ok is False
    assert resp.value == b"(54, 'Connection reset by peer')"
    assert resp.response_mode == transport.ResponseMode.STRING
    assert resp.encoding == "utf-8"


def _authenticator(options):
    return {
        "Authorization": "Bearer token",
        "Cookie": "session=abc",
        "Proxy-Authorization": "Basic proxy",
        "Content-Type": "application/x-www-form-urlencoded",
    }


def test_cross_origin_redirect_with_body_is_refused(settings):
    body = b"client_secret=secret&refresh_token=token"
    for status_code in (307, 308):
        session = Session(
            Response(
                False,
                b"",
                {"Location": "https://attacker.example.net/collect"},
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
        assert resp.ok is False
        assert resp.status_code == status_code
        assert b"Refusing to replay a request body" in resp.value
        assert len(session.calls) == 1
        assert session.calls[0]["data"] == body


def test_cross_origin_redirect_without_body_strips_headers(settings):
    session = Session(
        [
            Response(
                False,
                b"",
                {"Location": "https://other.example.net/path"},
                status_code=302,
            ),
            Response(True, b"hello", {"Content-Type": "text/html"}),
        ]
    )
    tp = requests_transport.RequestsTransport(
        settings, cast(requests.Session, session)
    )
    resp = tp.request(
        transport.HttpMethod.GET,
        "https://looker.example.com/api/path",
        authenticator=_authenticator,
    )
    assert resp.ok is True
    assert resp.value == b"hello"
    assert len(session.calls) == 2
    assert session.calls[1]["url"] == "https://other.example.net/path"
    assert session.calls[1]["data"] is None
    assert session.calls[1]["headers"]["Authorization"] is None
    assert session.calls[1]["headers"]["Cookie"] is None
    assert session.calls[1]["headers"]["Proxy-Authorization"] is None
    assert all(call["allow_redirects"] is False for call in session.calls)


def test_same_origin_redirect_preserves_body_and_headers(settings):
    body = b"client_secret=secret&refresh_token=token"
    session = Session(
        [
            Response(False, b"", {"Location": "/api/login2"}, status_code=307),
            Response(True, b"hello", {"Content-Type": "text/html"}),
        ]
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
    assert resp.ok is True
    assert len(session.calls) == 2
    assert session.calls[1]["method"] == "POST"
    assert session.calls[1]["url"] == "https://looker.example.com/api/login2"
    assert session.calls[1]["data"] == body
    assert session.calls[1]["headers"]["Authorization"] == "Bearer token"

    redirect = Response(False, b"", {"Location": "/api/login2"}, status_code=302)
    session = Session([redirect] * 11)
    tp = requests_transport.RequestsTransport(
        settings, cast(requests.Session, session)
    )
    resp = tp.request(transport.HttpMethod.GET, "https://looker.example.com/api/login")
    assert resp.ok is False
    assert b"Exceeded 10 redirects" in resp.value
    assert len(session.calls) == 11
