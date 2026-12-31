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

"""Functionality for making authenticated API calls"""

import datetime
import re
import urllib.parse
import json
from typing import Any, MutableMapping, Optional, Sequence, Tuple, Type, Union

from looker_sdk import error
from looker_sdk.rtl import model
from looker_sdk.rtl import serialize
from looker_sdk.rtl import transport
from looker_sdk.rtl import auth_session

TBody = Optional[
    Union[
        str,
        MutableMapping[str, Any],
        Sequence[str],
        Sequence[int],
        model.Model,
        Sequence[model.Model],
    ]
]
TStructure = Optional[Union[Any, Type[str], serialize.TStructure]]
TReturn = Optional[Union[str, bytes, serialize.TDeserializeReturn]]
TQueryParams = MutableMapping[
    str, Union[None, bool, str, int, Sequence[int], Sequence[str], datetime.datetime]
]
_UNION_STR_BYTES = Union[str, bytes]


class APIMethods:
    """Functionality for making authenticated API calls"""

    def __init__(
        self,
        auth: auth_session.AuthSession,
        deserialize: serialize.TDeserialize,
        serialize: serialize.TSerialize,
        transport: transport.Transport,
        api_version: str,
    ):
        self.auth = auth
        self.api_path = urllib.parse.urljoin(
            auth.settings.base_url.rstrip("/"), f"/api/{api_version}/"
        )
        self.deserialize = deserialize
        self.serialize = serialize
        self.transport = transport

    def _path(self, path: str) -> str:
        if not path or "\\" in path:
            raise error.SDKError("Invalid path parameter.")
        if path[0] == "/":
            path = path[1:]
        raw_path = path.split("?", 1)[0].split("#", 1)[0]
        if not raw_path:
            raise error.SDKError("Invalid path parameter.")
        for segment in raw_path.split("/"):
            if segment == "":
                raise error.SDKError("Invalid path parameter.")
            decoded_segment = urllib.parse.unquote(segment).replace("\\", "/")
            for sub_segment in decoded_segment.split("/"):
                if sub_segment in ("", ".", ".."):
                    raise error.SDKError("Invalid path parameter.")
        return urllib.parse.urljoin(self.api_path, path)

    def __enter__(self) -> "APIMethods":
        return self

    def __exit__(self, *exc) -> None:
        self.auth.logout()

    def _return(self, response: transport.Response, structure: TStructure) -> TReturn:
        encoding = response.encoding
        if not response.ok:
            value = response.value.decode(encoding=encoding)
            sdk_error: error.SDKError
            try:
                sdk_error = self.deserialize(data=value, structure=error.SDKError)  # type: ignore
                helper = error.ErrorDocHelper()
                sdk_error.error_doc_url, sdk_error.error_doc = helper.parse_and_lookup(
                    sdk_error.documentation_url
                )
                for e in sdk_error.errors:
                    e.error_doc_url, e.error_doc = helper.parse_and_lookup(
                        e.documentation_url
                    )
            except serialize.DeserializeError:
                raise error.SDKError(value)
            raise sdk_error
        ret: TReturn
        if structure is None:
            ret = None
        elif response.response_mode == transport.ResponseMode.BINARY:
            ret = response.value
        else:
            value = response.value.decode(encoding=encoding)
            if structure == _UNION_STR_BYTES or structure is str or value == "":  # type: ignore
                ret = value
            else:
                # ignore type: mypy bug doesn't recognized kwarg
                # `structure` to partial func
                ret = self.deserialize(data=value, structure=structure)  # type: ignore
        return ret

    def _convert_query_params(
        self, query_params: TQueryParams
    ) -> MutableMapping[str, str]:
        params: MutableMapping[str, str] = {}
        for k, v in query_params.items():
            if v is None:
                continue
            if isinstance(v, datetime.datetime):
                params[k] = f'{v.isoformat(timespec="minutes")}Z'
            elif isinstance(v, str):
                params[k] = v
            elif isinstance(v, model.DelimSequence):
                params[k] = str(v)
            else:
                params[k] = json.dumps(v)
        return params

    @staticmethod
    def encode_path_param(value: str) -> str:
        if value is None:
            raise error.SDKError("Invalid path parameter.")
        raw = str(value)
        if not raw:
            raise error.SDKError("Invalid path parameter.")
        decoded = urllib.parse.unquote(raw)
        normalized = decoded.replace("\\", "/")
        for segment in normalized.split("/"):
            if segment in ("", ".", ".."):
                raise error.SDKError("Invalid path parameter.")
        return urllib.parse.quote(decoded, safe="")

    _AUTH_ENDPOINT_RE = re.compile(r"^/?(login(/.*)?|logout)$", re.IGNORECASE)

    def _auth_request(
        self,
        method: transport.HttpMethod,
        path: str,
        query_params: Optional[MutableMapping[str, str]] = None,
        body: Optional[bytes] = None,
        transport_options: Optional[transport.TransportOptions] = None,
    ) -> transport.Response:
        full_path = self._path(path)
        response = self.transport.request(
            method,
            full_path,
            query_params=query_params,
            body=body,
            authenticator=self.auth.authenticate,
            transport_options=transport_options,
        )
        if not response.ok and response.status_code == 401:
            self.auth.reset()
            if not self._AUTH_ENDPOINT_RE.match(path):
                response = self.transport.request(
                    method,
                    full_path,
                    query_params=query_params,
                    body=body,
                    authenticator=self.auth.authenticate,
                    transport_options=transport_options,
                )
                if not response.ok and response.status_code == 401:
                    self.auth.reset()
        return response

    def get(
        self,
        path: str,
        structure: TStructure,
        query_params: Optional[TQueryParams] = None,
        transport_options: Optional[transport.TransportOptions] = None,
    ) -> TReturn:
        """GET method"""
        params = self._convert_query_params(query_params) if query_params else None
        response = self._auth_request(
            transport.HttpMethod.GET,
            path,
            query_params=params,
            body=None,
            transport_options=transport_options,
        )
        return self._return(response, structure)

    def _get_serialized(
        self,
        body: TBody,
        transport_options: Optional[transport.TransportOptions] = None,
    ) -> Optional[bytes]:
        serialized: Optional[bytes]
        if isinstance(body, str):
            serialized = body.encode("utf-8")
        elif isinstance(body, model.URLSearchParams):
            processed = {}
            for k, v in body.items():
                if isinstance(v, (dict, list, model.Model)):
                    processed[k] = self.serialize(api_model=v).decode("utf-8")  # type: ignore
                elif isinstance(v, (datetime.datetime, datetime.date)):
                    processed[k] = v.isoformat()
                else:
                    processed[k] = str(v)
            serialized = urllib.parse.urlencode(processed).encode("utf-8")
        elif isinstance(body, (list, dict, model.Model)):
            serialized = self.serialize(api_model=body)  # type: ignore
        else:
            serialized = None
        return serialized

    def post(
        self,
        path: str,
        structure: TStructure,
        query_params: Optional[TQueryParams] = None,
        body: TBody = None,
        transport_options: Optional[transport.TransportOptions] = None,
    ) -> TReturn:
        """POST method"""
        params = self._convert_query_params(query_params) if query_params else None
        if isinstance(body, model.URLSearchParams):
            if transport_options is None:
                transport_options = {}
            if "headers" not in transport_options:
                transport_options["headers"] = {}
            transport_options["headers"][
                "Content-Type"
            ] = "application/x-www-form-urlencoded"
        serialized = self._get_serialized(body, transport_options)
        response = self._auth_request(
            transport.HttpMethod.POST,
            path,
            query_params=params,
            body=serialized,
            transport_options=transport_options,
        )
        return self._return(response, structure)

    def patch(
        self,
        path: str,
        structure: TStructure,
        query_params: Optional[TQueryParams] = None,
        body: TBody = None,
        transport_options: Optional[transport.TransportOptions] = None,
    ) -> TReturn:
        """PATCH method"""
        params = self._convert_query_params(query_params) if query_params else None
        if isinstance(body, model.URLSearchParams):
            if transport_options is None:
                transport_options = {}
            if "headers" not in transport_options:
                transport_options["headers"] = {}
            transport_options["headers"][
                "Content-Type"
            ] = "application/x-www-form-urlencoded"
        serialized = self._get_serialized(body, transport_options)
        response = self._auth_request(
            transport.HttpMethod.PATCH,
            path,
            query_params=params,
            body=serialized,
            transport_options=transport_options,
        )
        return self._return(response, structure)

    def put(
        self,
        path: str,
        structure: TStructure = None,
        query_params: Optional[TQueryParams] = None,
        body: TBody = None,
        transport_options: Optional[transport.TransportOptions] = None,
    ) -> TReturn:
        """PUT method"""
        params = self._convert_query_params(query_params) if query_params else None
        if isinstance(body, model.URLSearchParams):
            if transport_options is None:
                transport_options = {}
            if "headers" not in transport_options:
                transport_options["headers"] = {}
            transport_options["headers"][
                "Content-Type"
            ] = "application/x-www-form-urlencoded"
        serialized = self._get_serialized(body, transport_options)
        response = self._auth_request(
            transport.HttpMethod.PUT,
            path,
            query_params=params,
            body=serialized,
            transport_options=transport_options,
        )
        return self._return(response, structure)

    def delete(
        self,
        path: str,
        structure: TStructure = None,
        query_params: Optional[TQueryParams] = None,
        transport_options: Optional[transport.TransportOptions] = None,
    ) -> TReturn:
        """DELETE method"""
        params = self._convert_query_params(query_params) if query_params else None
        response = self._auth_request(
            transport.HttpMethod.DELETE,
            path,
            query_params=params,
            body=None,
            transport_options=transport_options,
        )
        return self._return(response, structure)
