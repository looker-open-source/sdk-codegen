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

import datetime
import json
import operator
import sys
from typing import MutableMapping, Optional, Union

import pytest  # type: ignore

from looker_sdk import error
from looker_sdk.rtl import auth_session
from looker_sdk.rtl import api_settings
from looker_sdk.rtl import api_methods
from looker_sdk.rtl import requests_transport
from looker_sdk.rtl import serialize
from looker_sdk.rtl import transport
from looker_sdk.sdk import constants
from looker_sdk.sdk.api40 import methods as methods40
from looker_sdk.sdk.api40 import models


@pytest.fixture(scope="module")
def api() -> api_methods.APIMethods:
    settings = api_settings.ApiSettings(
        filename="../looker.ini", env_prefix=constants.environment_prefix
    )
    transport = requests_transport.RequestsTransport.configure(settings)
    auth = auth_session.AuthSession(settings, transport, serialize.deserialize40, "4.0")
    return api_methods.APIMethods(
        auth, serialize.deserialize40, serialize.serialize40, transport, "4.0"
    )


@pytest.mark.parametrize(
    "test_query_params, expected",
    [
        ({"a": None}, {}),
        ({"a": True}, {"a": "true"}),
        ({"a": "text"}, {"a": "text"}),
        ({"a": 1}, {"a": "1"}),
        ({"a": [1, 2, 3]}, {"a": "[1, 2, 3]"}),
        ({"a": models.DelimSequence([1, 2, 3])}, {"a": "1,2,3"}),
        ({"a": models.DelimSequence(["a", "b", "c"])}, {"a": "a,b,c"}),
        (
            {
                "a": models.DelimSequence(
                    ["a", "b", "c"], prefix="<", suffix=">", separator="|"
                )
            },
            {"a": "<a|b|c>"},
        ),
        ({"a": ["x", "xy", "xyz"]}, {"a": '["x", "xy", "xyz"]'}),
        ({"a": datetime.datetime(2019, 8, 14, 8, 4, 2)}, {"a": "2019-08-14T08:04Z"}),
    ],
)
def test_convert_query_params(
    api: api_methods.APIMethods,
    test_query_params: api_methods.TQueryParams,
    expected: MutableMapping[str, str],
):
    actual = api._convert_query_params(test_query_params)
    assert actual == expected


@pytest.mark.parametrize(
    "test_body, expected",
    [
        ("some body text", b"some body text"),
        ("", b""),
        ([1, 2, 3], b"[1, 2, 3]"),
        (["a", "b", "c"], b'["a", "b", "c"]'),
        ({"foo": "bar"}, b'{"foo": "bar"}'),
        (None, None),
        (models.WriteApiSession(workspace_id="dev"), b'{"workspace_id": "dev"}'),
        (
            [
                models.WriteApiSession(workspace_id="dev"),
                models.WriteApiSession(workspace_id="dev"),
            ],
            b'[{"workspace_id": "dev"}, {"workspace_id": "dev"}]',
        ),
    ],
)
def test_get_serialized(
    api: api_methods.APIMethods, test_body: api_methods.TBody, expected: Optional[bytes]
):
    actual = api._get_serialized(test_body)
    assert actual == expected


@pytest.mark.parametrize(
    "test_response, test_structure, expected",
    [
        (
            transport.Response(
                ok=True,
                value=bytes(range(0, 10)),
                response_mode=transport.ResponseMode.BINARY,
            ),
            Union[str, bytes],
            bytes(range(0, 10)),
        ),
        (
            transport.Response(
                ok=True,
                value=b"some response text",
                response_mode=transport.ResponseMode.STRING,
            ),
            Union[str, bytes],
            "some response text",
        ),
        (
            transport.Response(
                ok=True,
                value=bytes("ئ", encoding="arabic"),
                response_mode=transport.ResponseMode.STRING,
                encoding="arabic",
            ),
            Union[str, bytes],
            "ئ",
        ),
        (
            transport.Response(
                ok=True, value=b"", response_mode=transport.ResponseMode.STRING
            ),
            None,
            None,
        ),
        (
            transport.Response(
                ok=True,
                value=bytes(
                    json.dumps(
                        {
                            "current_version": {
                                "full_version": "6.18.4",
                                "status": "fully functional",
                                "swagger_url": None,
                                "version": None,
                            },
                            "looker_release_version": "6.18",
                            "supported_versions": None,
                        }
                    ),
                    encoding="utf-8",
                ),
                response_mode=transport.ResponseMode.STRING,
            ),
            models.ApiVersion,
            models.ApiVersion(
                looker_release_version="6.18",
                current_version=models.ApiVersionElement(
                    version=None,
                    full_version="6.18.4",
                    status="fully functional",
                    swagger_url=None,
                ),
                supported_versions=None,
            ),
        ),
    ],
)
def test_return(
    api: api_methods.APIMethods,
    test_response: transport.Response,
    test_structure: api_methods.TStructure,
    expected: api_methods.TReturn,
):
    actual = api._return(test_response, test_structure)
    assert actual == expected


def test_return_raises_an_SDKError_for_bad_responses(api):
    with pytest.raises(error.SDKError) as exc:
        api._return(
            transport.Response(
                ok=False,
                value=b"some error message",
                response_mode=transport.ResponseMode.STRING,
            ),
            str,
        )
    assert "some error message" in str(exc.value)


@pytest.mark.parametrize(
    "method_path, expected_url",
    [
        ("/user", "/api/4.0/user"),
        ("user", "/api/4.0/user"),
        ("/user/1", "/api/4.0/user/1"),
        ("user/1", "/api/4.0/user/1"),
    ],
)
def test_api_versioned_url_is_built_properly(
    api: api_methods.APIMethods, method_path: str, expected_url: str
):
    assert api._path(method_path).endswith(expected_url)


@pytest.mark.parametrize(
    "value, expected",
    [
        ("foo/bar", "foo%2Fbar"),
        ("foo%2Fbar", "foo%2Fbar"),
        ("foo/bar?baz%20qux", "foo%2Fbar%3Fbaz%20qux"),
        ("foo/bar%20baz", "foo%2Fbar%20baz"),
    ],
)
def test_encode_path_param(api: api_methods.APIMethods, value: str, expected: str):
    assert api.encode_path_param(value) == expected


@pytest.mark.parametrize("bad_value", [None, "", ".", "..", "%2e", "%2e%2e", "%2E%2E", "..%2Fusers", "..%5Cusers"])
def test_encode_path_param_rejects_empty_and_dot_segments(
    api: api_methods.APIMethods, bad_value
):
    with pytest.raises(error.SDKError):
        api.encode_path_param(bad_value)


@pytest.mark.parametrize(
    "bad_path",
    [
        "",
        "/",
        "/groups/../users/42",
        "/groups/%2e%2e/users/42",
        "/folders/./looks",
        "/folders/%2e/looks",
        "/groups//users",
        "/groups/123/",
        "/groups\\users",
        "/groups/..%2Fusers",
        "/groups/..%5Cusers",
    ],
)
def test_path_rejects_traversal_and_invalid_segments(
    api: api_methods.APIMethods, bad_path: str
):
    with pytest.raises(error.SDKError):
        api._path(bad_path)


def test_sdk_methods_reject_dot_segment_traversal(tmp_path, monkeypatch):
    for setting in ["BASE_URL", "CLIENT_ID", "CLIENT_SECRET"]:
        monkeypatch.delenv(f"LOOKERSDK_{setting}", raising=False)
    ini = tmp_path / "looker.ini"
    ini.write_text(
        "[Looker]\n"
        "base_url=https://host1.looker.com:19999\n"
        "client_id=test_id\n"
        "client_secret=test_secret\n"
    )
    settings = api_settings.ApiSettings(filename=str(ini), env_prefix="LOOKERSDK")
    called = []

    class RecordingTransport(transport.Transport):
        @classmethod
        def configure(cls, _settings):
            return cls()

        def request(self, method, path, query_params=None, body=None, authenticator=None, transport_options=None):
            called.append((method, path))
            return transport.Response(
                ok=True, value=b"", response_mode=transport.ResponseMode.STRING, status_code=200
            )

    xp = RecordingTransport()
    session = auth_session.AuthSession(settings, xp, serialize.deserialize40, "4.0")
    sdk = methods40.Looker40SDK(
        session, serialize.deserialize40, serialize.serialize40, xp, "4.0"
    )
    with pytest.raises(error.SDKError):
        sdk.delete_group_user(group_id="%2e%2e", user_id="42")
    with pytest.raises(error.SDKError):
        sdk.login_user(user_id="%2e")
    assert called == []


def test_reauthenticates_once_on_401(tmp_path, monkeypatch):
    for setting in ["BASE_URL", "CLIENT_ID", "CLIENT_SECRET"]:
        monkeypatch.delenv(f"LOOKERSDK_{setting}", raising=False)
    ini = tmp_path / "looker.ini"
    ini.write_text(
        "[Looker]\n"
        "base_url=https://host1.looker.com:19999\n"
        "client_id=test_id\n"
        "client_secret=test_secret\n"
    )
    settings = api_settings.ApiSettings(filename=str(ini), env_prefix="LOOKERSDK")

    login_calls = 0
    seen_auth_headers = []

    class ReauthMockTransport(transport.Transport):
        @classmethod
        def configure(cls, _settings):
            return cls()

        def request(
            self,
            method,
            path,
            query_params=None,
            body=None,
            authenticator=None,
            transport_options=None,
        ):
            nonlocal login_calls
            headers = {}
            if authenticator:
                headers.update(authenticator(transport_options or {}))
            if path.endswith("/login"):
                login_calls += 1
                payload = json.dumps(
                    {
                        "access_token": f"token-{login_calls}",
                        "token_type": "Bearer",
                        "expires_in": 3600,
                    }
                ).encode("utf-8")
                return transport.Response(
                    ok=True,
                    value=payload,
                    response_mode=transport.ResponseMode.STRING,
                    status_code=200,
                )
            seen_auth_headers.append(headers.get("Authorization"))
            if headers.get("Authorization") == "Bearer token-1":
                return transport.Response(
                    ok=False,
                    value=b'{"message": "Requires authentication."}',
                    response_mode=transport.ResponseMode.STRING,
                    status_code=401,
                )
            return transport.Response(
                ok=True,
                value=b"authenticated-ok",
                response_mode=transport.ResponseMode.STRING,
                status_code=200,
            )

    xp = ReauthMockTransport()
    session = auth_session.AuthSession(settings, xp, serialize.deserialize40, "4.0")
    sdk = api_methods.APIMethods(
        session, serialize.deserialize40, serialize.serialize40, xp, "4.0"
    )

    result = sdk.get("/user", str)
    assert result == "authenticated-ok"
    assert login_calls == 2
    assert seen_auth_headers == ["Bearer token-1", "Bearer token-2"]


def test_does_not_loop_on_persistent_401(tmp_path, monkeypatch):
    for setting in ["BASE_URL", "CLIENT_ID", "CLIENT_SECRET"]:
        monkeypatch.delenv(f"LOOKERSDK_{setting}", raising=False)
    ini = tmp_path / "looker.ini"
    ini.write_text(
        "[Looker]\n"
        "base_url=https://host1.looker.com:19999\n"
        "client_id=test_id\n"
        "client_secret=test_secret\n"
    )
    settings = api_settings.ApiSettings(filename=str(ini), env_prefix="LOOKERSDK")

    api_calls = 0
    login_calls = 0

    class Always401Transport(transport.Transport):
        @classmethod
        def configure(cls, _settings):
            return cls()

        def request(
            self,
            method,
            path,
            query_params=None,
            body=None,
            authenticator=None,
            transport_options=None,
        ):
            nonlocal api_calls, login_calls
            if authenticator:
                authenticator(transport_options or {})
            if path.endswith("/login"):
                login_calls += 1
                payload = json.dumps(
                    {
                        "access_token": f"token-{login_calls}",
                        "token_type": "Bearer",
                        "expires_in": 3600,
                    }
                ).encode("utf-8")
                return transport.Response(
                    ok=True,
                    value=payload,
                    response_mode=transport.ResponseMode.STRING,
                    status_code=200,
                )
            api_calls += 1
            return transport.Response(
                ok=False,
                value=b'{"message": "Requires authentication."}',
                response_mode=transport.ResponseMode.STRING,
                status_code=401,
            )

    xp = Always401Transport()
    session = auth_session.AuthSession(settings, xp, serialize.deserialize40, "4.0")
    sdk = api_methods.APIMethods(
        session, serialize.deserialize40, serialize.serialize40, xp, "4.0"
    )

    with pytest.raises(error.SDKError):
        sdk.get("/user", str)
    assert api_calls == 2
    assert not session.is_authenticated


_NON_IDENTICAL_STR_BYTES_UNIONS = [Union[bytes, str]]
if sys.version_info >= (3, 10):
    _NON_IDENTICAL_STR_BYTES_UNIONS.extend(
        [
            operator.or_(str, bytes),  # type: ignore
            operator.or_(bytes, str),  # type: ignore
        ]
    )


@pytest.mark.parametrize("union_structure", _NON_IDENTICAL_STR_BYTES_UNIONS)
@pytest.mark.parametrize(
    "raw_body, expected_text",
    [
        (b"SELECT users.id FROM users LIMIT 10", "SELECT users.id FROM users LIMIT 10"),
        (b"id,name\n1,Alice\n2,Bob\n", "id,name\n1,Alice\n2,Bob\n"),
    ],
)
def test_return_plain_text_for_non_identical_union(
    api: api_methods.APIMethods,
    union_structure: api_methods.TStructure,
    raw_body: bytes,
    expected_text: str,
):
    """Regression test for #1705: Union[str, bytes] must compare by equality, not identity."""
    assert union_structure is not api_methods._UNION_STR_BYTES
    assert union_structure == api_methods._UNION_STR_BYTES

    actual = api._return(
        transport.Response(
            ok=True,
            value=raw_body,
            response_mode=transport.ResponseMode.STRING,
        ),
        union_structure,
    )
    assert actual == expected_text


@pytest.mark.parametrize(
    "result_format, raw_body, expected_text",
    [
        (
            "sql",
            b"SELECT users.id FROM users LIMIT 10",
            "SELECT users.id FROM users LIMIT 10",
        ),
        ("csv", b"users.id\n1\n2\n", "users.id\n1\n2\n"),
    ],
)
def test_run_inline_query_plain_text_response(
    tmp_path, monkeypatch, result_format: str, raw_body: bytes, expected_text: str
):
    """End-to-end regression test for #1705 through generated Looker40SDK."""
    for setting in ["BASE_URL", "CLIENT_ID", "CLIENT_SECRET"]:
        monkeypatch.delenv(f"LOOKERSDK_{setting}", raising=False)
    ini = tmp_path / "looker.ini"
    ini.write_text(
        "[Looker]\n"
        "base_url=https://host1.looker.com:19999\n"
        "client_id=test_id\n"
        "client_secret=test_secret\n"
    )
    settings = api_settings.ApiSettings(filename=str(ini), env_prefix="LOOKERSDK")

    class PlainTextQueryTransport(transport.Transport):
        @classmethod
        def configure(cls, _settings):
            return cls()

        def request(
            self,
            method,
            path,
            query_params=None,
            body=None,
            authenticator=None,
            transport_options=None,
        ):
            if authenticator:
                authenticator(transport_options or {})
            if path.endswith("/login"):
                payload = json.dumps(
                    {
                        "access_token": "token-1",
                        "token_type": "Bearer",
                        "expires_in": 3600,
                    }
                ).encode("utf-8")
                return transport.Response(
                    ok=True,
                    value=payload,
                    response_mode=transport.ResponseMode.STRING,
                    status_code=200,
                )
            return transport.Response(
                ok=True,
                value=raw_body,
                response_mode=transport.ResponseMode.STRING,
                status_code=200,
            )

    xp = PlainTextQueryTransport()
    session = auth_session.AuthSession(settings, xp, serialize.deserialize40, "4.0")
    sdk = methods40.Looker40SDK(
        session, serialize.deserialize40, serialize.serialize40, xp, "4.0"
    )

    result = sdk.run_inline_query(
        result_format=result_format,
        body=models.WriteQuery(
            model="thelook",
            view="users",
            fields=["users.id"],
            limit="10",
        ),
    )
    assert result == expected_text
