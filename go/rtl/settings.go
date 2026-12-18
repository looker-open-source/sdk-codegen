package rtl

import (
	"fmt"
	"gopkg.in/ini.v1"
	"os"
	"strconv"
	"strings"
)

var defaultSectionName string = "Looker"

type ApiSettings struct {
	BaseUrl      string `ini:"base_url"`
	VerifySsl    bool   `ini:"verify_ssl"`
	Timeout      int32  `ini:"timeout"`
	AgentTag     string `ini:"agent_tag"`
	FileName     string `ini:"file_name"`
	ClientId     string `ini:"client_id"`
	ClientSecret string `ini:"client_secret"`
	ApiVersion   string `ini:"api_version"`
	Headers      map[string]string
}

var defaultSettings ApiSettings = ApiSettings{
	VerifySsl:  true,
	ApiVersion: "4.0",
	Timeout:    120,
}

// unquote strips a matching pair of surrounding single, double or back quotes
func unquote(val string) string {
	if len(val) >= 2 {
		first := val[0]
		last := val[len(val)-1]
		if (first == '"' || first == '\'' || first == '`') && last == first {
			return val[1 : len(val)-1]
		}
	}
	return val
}

// boolDefault reads a configuration value as a boolean, ignoring surrounding
// whitespace, quotes and case. Values that spell neither true nor false fall
// back to defaultVal instead of being treated as false.
func boolDefault(val string, defaultVal bool) bool {
	switch strings.ToLower(strings.TrimSpace(unquote(strings.TrimSpace(val)))) {
	case "true", "t", "1", "y", "yes", "on":
		return true
	case "false", "f", "0", "n", "no", "off":
		return false
	}
	return defaultVal
}

func cleanBaseUrl(val string) string {
	return strings.TrimRight(unquote(val), "/")
}

func NewSettingsFromFile(file string, section *string) (ApiSettings, error) {
	if section == nil {
		section = &defaultSectionName
	}

	// Default values
	s := defaultSettings

	cfg, err := ini.Load(file)
	if err != nil {
		return s, fmt.Errorf("error reading ini file: %w", err)
	}

	err = cfg.Section(*section).MapTo(&s)
	s.BaseUrl = cleanBaseUrl(s.BaseUrl)
	return s, err

}

func NewSettingsFromEnv() (ApiSettings, error) {
	settings := defaultSettings

	if v, present := os.LookupEnv(baseUrlEnvKey); present {
		settings.BaseUrl = cleanBaseUrl(v)
	}
	if v, present := os.LookupEnv(apiVersionEnvKey); present {
		settings.ApiVersion = v
	}
	if v, present := os.LookupEnv(verifySslEnvKey); present {
		settings.VerifySsl = boolDefault(v, settings.VerifySsl)
	}
	if v, present := os.LookupEnv(timeoutEnvKey); present {
		timeout, err := strconv.ParseInt(v, 10, 32)
		if err == nil {
			settings.Timeout = int32(timeout)
		}
	}
	if v, present := os.LookupEnv(clientIdEnvKey); present {
		settings.ClientId = v
	}
	if v, present := os.LookupEnv(clientSecretEnvKey); present {
		settings.ClientSecret = v
	}

	return settings, nil
}
