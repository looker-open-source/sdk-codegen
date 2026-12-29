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

"""Transport implementation using requests package."""
import logging
from typing import cast, Callable, Dict, MutableMapping, Optional, Tuple
from urllib.parse import urljoin, urlparse

import requests

from looker_sdk.rtl import transport

MAX_REDIRECTS = 10
REDIRECT_STATUS_CODES = frozenset((301, 302, 303, 307, 308))
SENSITIVE_HEADERS = ("Authorization", "Cookie", "Proxy-Authorization")
BODY_HEADERS = ("Content-Length", "Content-Type", "Transfer-Encoding")
DEFAULT_PORTS = {"http": 80, "https": 443}


def _origin(url: str) -> Tuple[str, Optional[str], Optional[int]]:
    parsed = urlparse(url)
    scheme = parsed.scheme.lower()
    try:
        port = parsed.port
    except ValueError:
        port = None
    if port is None:
        port = DEFAULT_PORTS.get(scheme)
    hostname = parsed.hostname.lower() if parsed.hostname else None
    return scheme, hostname, port


def _remove_headers(
    headers: Dict[str, Optional[str]], names: Tuple[str, ...]
) -> Dict[str, Optional[str]]:
    lowered = {name.lower() for name in names}
    result = {
        name: value for name, value in headers.items() if name.lower() not in lowered
    }
    # A None value also prevents requests from merging the same header
    # back in from the session.
    for name in names:
        result[name] = None
    return result


class RequestsTransport(transport.Transport):
    """RequestsTransport implementation of Transport."""

    def __init__(self, settings: transport.PTransportSettings, session: requests.Session):
        self.settings = settings
        headers: Dict[str, str] = {transport.LOOKER_API_ID: settings.agent_tag}
        if settings.headers:
            headers.update(settings.headers)
        session.headers.update(headers)
        session.verify = settings.verify_ssl
        self.session = session
        self.logger = logging.getLogger(__name__)

    @classmethod
    def configure(cls, settings: transport.PTransportSettings) -> transport.Transport:
        session = requests.Session()
        return cls(settings, session)

    def request(
        self,
        method: transport.HttpMethod,
        path: str,
        query_params: Optional[MutableMapping[str, str]] = None,
        body: Optional[bytes] = None,
        authenticator: transport.TAuthenticator = None,
        transport_options: Optional[transport.TransportOptions] = None,
    ) -> transport.Response:
        headers: Dict[str, str] = {}
        timeout = self.settings.timeout

        if authenticator:
            headers.update(authenticator(transport_options or {}))

        if transport_options:
            if transport_options.get("headers"):
                headers.update(cast(Dict[str, str], transport_options.get("headers")))
            if transport_options.get("timeout"):
                timeout = cast(int, transport_options.get("timeout"))

        self.logger.info(f"{method.name} {path}")

        current_method = method.name
        current_url = path
        current_headers: Dict[str, Optional[str]] = dict(headers)
        current_body = body
        current_params = query_params

        try:
            for redirect_count in range(MAX_REDIRECTS + 1):
                resp = self.session.request(
                    current_method,
                    current_url,
                    auth=NullAuth(),
                    params=current_params,
                    data=current_body,
                    headers=current_headers,
                    timeout=timeout,
                    allow_redirects=False,
                )
                status_code = getattr(resp, "status_code", None)
                location = resp.headers.get("Location")
                if status_code not in REDIRECT_STATUS_CODES or not location:
                    break
                if redirect_count == MAX_REDIRECTS:
                    return transport.Response(
                        False,
                        f"Exceeded {MAX_REDIRECTS} redirects.".encode("utf-8"),
                        transport.ResponseMode.STRING,
                        status_code=status_code,
                    )

                next_url = urljoin(current_url, location)
                cross_origin = _origin(current_url) != _origin(next_url)
                next_method = current_method
                next_body = current_body
                drop_body = False
                if status_code == 303 and current_method != "HEAD":
                    next_method = "GET"
                    drop_body = True
                elif status_code in (301, 302) and current_method == "POST":
                    next_method = "GET"
                    drop_body = True
                if drop_body:
                    next_body = None

                # 307 and 308 preserve the method and body. A body can
                # carry credentials such as client_secret or a refresh
                # token, so it must never be replayed to another origin.
                # The same applies to any other redirect that would
                # preserve a body.
                if cross_origin and next_body:
                    return transport.Response(
                        False,
                        b"Refusing to replay a request body to a redirect "
                        b"target on another origin.",
                        transport.ResponseMode.STRING,
                        status_code=status_code,
                    )

                next_headers = dict(current_headers)
                if cross_origin:
                    next_headers = _remove_headers(next_headers, SENSITIVE_HEADERS)
                if drop_body:
                    next_headers = _remove_headers(next_headers, BODY_HEADERS)

                current_method = next_method
                current_url = next_url
                current_headers = next_headers
                current_body = next_body
                # Query parameters belong to the original request only.
                # The redirect target carries its own query string.
                current_params = None
        except IOError as exc:
            ret = transport.Response(
                False, bytes(str(exc), "utf-8"), transport.ResponseMode.STRING
            )
        else:
            ret = transport.Response(
                resp.ok,
                resp.content,
                transport.response_mode(resp.headers.get("content-type", "")),
                status_code=getattr(resp, "status_code", None),
            )
                encoding = cast(
                    Optional[str],
                    requests.utils.get_encoding_from_headers(resp.headers),
                )
                if encoding:
                    ret.encoding = encoding
        return ret


class NullAuth(requests.auth.AuthBase):
    """NullAuth implementation."""

    def __call__(self, r):
        return r
