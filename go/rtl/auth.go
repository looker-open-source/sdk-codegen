package rtl

import (
	"bytes"
	"context"
	"crypto/tls"
	"fmt"
	"io/ioutil"
	"net/http"
	"net/url"
	"os"
	"reflect"
	"strings"
	"sync"
	"time"

	"golang.org/x/oauth2"
	"golang.org/x/oauth2/clientcredentials"

	json "github.com/json-iterator/go"
	extra "github.com/json-iterator/go/extra"
)

func init() {
	// Register fuzzy json decoders to parse
	// from string to num and vice versa
	extra.RegisterFuzzyDecoders()
}

// This struct implements the Roundtripper interface (golang's http middleware)
// It sets the "x-looker-appid" Header on requests
type transportWithHeaders struct {
	Base http.RoundTripper
}

func (t *transportWithHeaders) RoundTrip(req *http.Request) (*http.Response, error) {
	req.Header.Set("x-looker-appid", "go-sdk")
	return t.Base.RoundTrip(req)
}

// onApiServer reports whether target points at the same scheme and host as the
// configured API server.
func onApiServer(apiServer, target *url.URL) bool {
	if apiServer == nil || target == nil || apiServer.Host == "" {
		return false
	}
	return strings.EqualFold(apiServer.Scheme, target.Scheme) &&
		strings.EqualFold(apiServer.Host, target.Host)
}

// apiServerOnlyAuth adds the OAuth2 credentials only while the request is still
// addressed to the configured API server. http.Client drops Authorization from
// a request it redirects to another host, but oauth2.Transport re-adds it on
// every hop, so without this the access token follows a Location header
// wherever it points.
type apiServerOnlyAuth struct {
	authorized   http.RoundTripper
	unauthorized http.RoundTripper
	apiServer    *url.URL
}

func (t *apiServerOnlyAuth) RoundTrip(req *http.Request) (*http.Response, error) {
	if onApiServer(t.apiServer, req.URL) {
		return t.authorized.RoundTrip(req)
	}
	return t.unauthorized.RoundTrip(req)
}

// stayOnTokenHost keeps the token request on the host it was sent to. A 307 or
// 308 answer replays the POST body, and that body carries client_id and
// client_secret.
func stayOnTokenHost(req *http.Request, via []*http.Request) error {
	if len(via) >= 10 {
		return fmt.Errorf("stopped after %d redirects", len(via))
	}
	if !onApiServer(via[0].URL, req.URL) {
		return fmt.Errorf("refusing redirect from %s to %s for the login request", via[0].URL.Host, req.URL.Host)
	}
	return nil
}

type resettableTokenSource struct {
	mu  sync.Mutex
	new func() oauth2.TokenSource
	src oauth2.TokenSource
}

func newResettableTokenSource(factory func() oauth2.TokenSource) *resettableTokenSource {
	return &resettableTokenSource{
		new: factory,
		src: factory(),
	}
}

func (r *resettableTokenSource) Token() (*oauth2.Token, error) {
	r.mu.Lock()
	src := r.src
	r.mu.Unlock()
	return src.Token()
}

func (r *resettableTokenSource) Reset() {
	r.mu.Lock()
	r.src = r.new()
	r.mu.Unlock()
}

type AuthSession struct {
	Config      ApiSettings
	Client      http.Client
	tokenSource *resettableTokenSource
}

// Reset invalidates the cached OAuth2 access token so the next request re-authenticates.
func (s *AuthSession) Reset() {
	if s.tokenSource != nil {
		s.tokenSource.Reset()
	}
}

func NewAuthSession(config ApiSettings) *AuthSession {
	transport := &http.Transport{
		TLSClientConfig: &tls.Config{
			InsecureSkipVerify: !config.VerifySsl,
		},
	}

	return NewAuthSessionWithTransport(config, transport)
}

// The transport parameter may override your VerifySSL setting
func NewAuthSessionWithTransport(config ApiSettings, transport http.RoundTripper) *AuthSession {
	config.BaseUrl = cleanBaseUrl(config.BaseUrl)
	apiVersion := strings.Trim(config.ApiVersion, "/")
	if apiVersion == "" {
		apiVersion = "4.0"
	}

	// This transport (Roundtripper) sets
	// the "x-looker-appid" Header on requests
	appIdHeaderTransport := &transportWithHeaders{
		Base: transport,
	}

	// clientcredentials.Config manages the token refreshing
	oauthConfig := clientcredentials.Config{
		ClientID:     config.ClientId,
		ClientSecret: config.ClientSecret,
		TokenURL:     fmt.Sprintf("%s/api/%s/login", config.BaseUrl, apiVersion),
		AuthStyle:    oauth2.AuthStyleInParams,
	}

	ctx := context.WithValue(
		context.Background(),
		oauth2.HTTPClient,
		// Will set "x-looker-appid" Header on TokenURL requests
		&http.Client{
			Transport:     appIdHeaderTransport,
			CheckRedirect: stayOnTokenHost,
		},
	)

	tokenSource := newResettableTokenSource(func() oauth2.TokenSource {
		return oauthConfig.TokenSource(ctx)
	})

	// Make use of oauth2 transport to handle token management
	oauthTransport := &oauth2.Transport{
		Source: tokenSource,
		// Will set "x-looker-appid" Header on all other requests
		Base: appIdHeaderTransport,
	}

	apiServer, err := url.Parse(config.BaseUrl)
	if err != nil {
		apiServer = nil
	}

	return &AuthSession{
		Config: config,
		Client: http.Client{Transport: &apiServerOnlyAuth{
			authorized:   oauthTransport,
			unauthorized: appIdHeaderTransport,
			apiServer:    apiServer,
		}},
		tokenSource: tokenSource,
	}
}

// Values is a map alias used for form urlencoded bodies
type Values map[string]interface{}

func (s *AuthSession) Do(result interface{}, method, ver, path string, reqPars map[string]interface{}, body interface{}, options *ApiSettings) error {

	// prepare URL
	baseUrl := cleanBaseUrl(s.Config.BaseUrl)
	if !strings.HasPrefix(ver, "/") {
		ver = "/" + ver
	}
	if !strings.HasPrefix(path, "/") {
		path = "/" + path
	}
	u := fmt.Sprintf("%s/api%s%s", baseUrl, ver, path)

	bodyString := ""
	contentTypeHeader := ""

	// serialize body to string and determine request's Content-Type header
	if body != nil {
		if v, ok := body.(Values); ok {
			contentTypeHeader = "application/x-www-form-urlencoded"
			u := &url.URL{}
			setQuery(u, map[string]interface{}(v))
			bodyString = u.RawQuery
		} else {
			// get the `body`'s type
			kind := reflect.TypeOf(body).Kind()
			value := reflect.ValueOf(body)

			// check if it is pointer
			if kind == reflect.Ptr {
				// if so find the type it points to
				kind = reflect.ValueOf(body).Elem().Kind()
				value = reflect.ValueOf(body).Elem()
			}

			if kind == reflect.String {
				contentTypeHeader = "text/plain"
				bodyString = fmt.Sprintf("%v", value)
			} else {
				contentTypeHeader = "application/json"
				serializedBody, err := json.Marshal(body)

				if err != nil {
					_, _ = fmt.Fprintf(os.Stderr, "error serializing body: %v", err)
				}

				bodyString = string(serializedBody)
			}
		}
	}

	// create request context with timeout
	var timeoutInSeconds int32 = 120 //seconds
	if s.Config.Timeout != 0 {
		timeoutInSeconds = s.Config.Timeout
	}
	if options != nil && options.Timeout != 0 {
		timeoutInSeconds = options.Timeout
	}

	ctx, cncl := context.WithTimeout(context.Background(), time.Second*time.Duration(timeoutInSeconds))
	defer cncl()

	newReq := func() (*http.Request, error) {
		req, err := http.NewRequestWithContext(ctx, method, u, bytes.NewBufferString(bodyString))
		if err != nil {
			return nil, err
		}

		// set headers
		req.Header.Set("Content-Type", contentTypeHeader)

		if s.Config.AgentTag != "" {
			req.Header.Set("User-Agent", s.Config.AgentTag)
		}
		if options != nil && options.AgentTag != "" {
			req.Header.Set("User-Agent", options.AgentTag)
		}

		if s.Config.Headers != nil {
			for key, value := range s.Config.Headers {
				req.Header.Set(key, value)
			}
		}
		if options != nil && options.Headers != nil {
			for key, value := range options.Headers {
				req.Header.Set(key, value)
			}
		}

		// set query params
		setQuery(req.URL, reqPars)
		return req, nil
	}

	req, err := newReq()
	if err != nil {
		return err
	}

	// do the actual http call
	res, err := s.Client.Do(req)
	if err != nil {
		return err
	}
	if res.StatusCode == http.StatusUnauthorized && s.tokenSource != nil {
		s.Reset()
		if !isAuthEndpoint(path) {
			res.Body.Close()
			retryReq, reqErr := newReq()
			if reqErr != nil {
				return reqErr
			}
			res, err = s.Client.Do(retryReq)
			if err != nil {
				return err
			}
			if res.StatusCode == http.StatusUnauthorized {
				s.Reset()
			}
		}
	}
	defer res.Body.Close()

	if res.StatusCode < 200 || res.StatusCode > 226 {
		b, err := ioutil.ReadAll(res.Body)
		if err != nil {
			return fmt.Errorf("response error. status=%s. error parsing error body", res.Status)
		}

		return fmt.Errorf("response error. status=%s. error=%s", res.Status, string(b))
	}

	if res.StatusCode == 204 { // 204 No Content. DELETE endpoints returns response with no body
		return nil
	}

	// TODO: Make parsing content-type aware. Requires change to go model generation to use interface{} for all union types.
	// Github Issue: https://github.com/looker-open-source/sdk-codegen/issues/1022
	switch v := result.(type) {
	case *string:
		b, err := ioutil.ReadAll(res.Body)
		if err != nil {
			return err
		}
		*v = string(b)
	default:
		return json.NewDecoder(res.Body).Decode(&result)
	}

	return nil
}

func isStringType(v interface{}) bool {
	return reflect.ValueOf(v).Kind() == reflect.String
}

func isPtrToStringType(v interface{}) bool {
	return reflect.ValueOf(v).Type() == reflect.PtrTo(reflect.TypeOf(""))
}

// setQuery takes the provided parameter map and sets it as query parameters of the provided url
func setQuery(u *url.URL, pars map[string]interface{}) {

	if pars == nil || u == nil {
		return
	}

	q := u.Query()
	for k, v := range pars {
		// skip nil and ""
		if v == nil || v == "" || (reflect.ValueOf(v).Kind() == reflect.Ptr && reflect.ValueOf(v).IsNil()) {
			continue
		}
		if isPtrToStringType(v) {
			q.Add(k, *(v.(*string)))
		} else if isStringType(v) {
			q.Add(k, v.(string))
		} else {
			// marshal the value to json
			jsn, err := json.Marshal(v)
			if err != nil {
				_, _ = fmt.Fprintf(os.Stderr, "error serializing parameter: %s, error: %v", k, err)
			}
			q.Add(k, string(jsn))
		}
	}
	u.RawQuery = q.Encode()
}

func isAuthEndpoint(path string) bool {
	trimmed := strings.ToLower(strings.TrimPrefix(path, "/"))
	return trimmed == "login" || strings.HasPrefix(trimmed, "login/") || trimmed == "logout"
}
