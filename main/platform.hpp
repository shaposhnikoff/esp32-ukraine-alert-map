#pragma once
#include "alerts/engine.hpp"
#include "alerts/store.hpp"
#include <cstdint>
#include <string>

/* Runtime device configuration. In a web-flashed board it comes from the
 * "config" partition; otherwise from the compiled-in alerts_config.hpp. */
struct AlertsConfig {
    std::string wifi_ssid;
    std::string wifi_pass;
    std::string primary_url;
    std::string reserve_url;
    uint64_t poll_ms = 60000;
    uint64_t stale_ms = 180000;
    int timeout_ms = 8000;
    std::string timezone = "EET-2EEST,M3.5.0/3,M10.5.0/4";
    int brightness = 75;
    bool demo = false;
    std::string ota_url;
};

AlertsConfig alerts_config_load();
alerts::HttpResult alerts_http_get(const std::string& url, int timeout_ms);
void alerts_network_start(alerts::StateStore* store, const AlertsConfig& config);
void alerts_check_ota(alerts::StateStore* store, const AlertsConfig& config);
