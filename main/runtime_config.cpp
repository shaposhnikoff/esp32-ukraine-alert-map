#include "platform.hpp"
#include "alerts_config.hpp"
#include "esp_partition.h"
#include <cstdlib>
#include <cstring>

namespace {

/* Find "key=" in a KEY=VALUE block and return the value (empty when absent). */
std::string lookup(const std::string& text, const char* key) {
    std::string needle = std::string(key) + "=";
    size_t pos = text.find(needle);
    if (pos == std::string::npos) return {};
    pos += needle.size();
    size_t end = text.find('\n', pos);
    if (end == std::string::npos) end = text.size();
    while (end > pos && (text[end - 1] == '\r' || text[end - 1] == '\n')) --end;
    return text.substr(pos, end - pos);
}

int text_int(const std::string& text, const char* key) {
    std::string value = lookup(text, key);
    if (value.empty()) return 0;
    return std::atoi(value.c_str());
}

}  // namespace

AlertsConfig alerts_config_load() {
    AlertsConfig cfg;
    cfg.wifi_ssid = ALERTS_WIFI_SSID;
    cfg.wifi_pass = ALERTS_WIFI_PASSWORD;
    cfg.primary_url = ALERTS_PRIMARY_URL;
    cfg.reserve_url = ALERTS_RESERVE_URL;
    cfg.poll_ms = ALERTS_POLL_MS;
    cfg.stale_ms = ALERTS_STALE_MS;
    cfg.timeout_ms = ALERTS_TIMEOUT_MS;
    cfg.timezone = ALERTS_TIMEZONE;
    cfg.brightness = ALERTS_BRIGHTNESS;
    cfg.demo = ALERTS_DEMO != 0;
    cfg.ota_url = ALERTS_OTA_URL;

    /* Web-flashed settings override the compiled-in values. The block starts
     * with the "ALRTCFG1" magic; an empty or non-web partition keeps macros. */
    const esp_partition_t* part =
        esp_partition_find_first((esp_partition_type_t)0x40, (esp_partition_subtype_t)0, "config");
    if (part == nullptr) return cfg;
    static uint8_t blob[4096 + 1];
    if (esp_partition_read(part, 0, blob, 4096) != ESP_OK) return cfg;
    blob[4096] = '\0';
    std::string text(reinterpret_cast<char*>(blob));
    if (text.compare(0, 8, "ALRTCFG1") != 0) return cfg;

    const std::string primary = lookup(text, "primary_url");
    const std::string reserve = lookup(text, "reserve_url");
    const std::string timezone = lookup(text, "timezone");
    const std::string wifi_ssid = lookup(text, "wifi_ssid");
    const std::string wifi_pass = lookup(text, "wifi_pass");
    const int poll_seconds = text_int(text, "poll_seconds");
    const int stale_seconds = text_int(text, "stale_seconds");
    const int timeout_seconds = text_int(text, "timeout_seconds");
    const int brightness = text_int(text, "brightness");
    const std::string demo = lookup(text, "demo");
    const std::string ota = lookup(text, "ota_url");

    cfg.wifi_ssid = wifi_ssid;
    cfg.wifi_pass = wifi_pass;
    if (!primary.empty()) cfg.primary_url = primary;
    if (!reserve.empty()) cfg.reserve_url = reserve;
    if (!timezone.empty()) cfg.timezone = timezone;
    cfg.ota_url = ota;
    if (poll_seconds >= 30 && poll_seconds <= 3600) cfg.poll_ms = (uint64_t)poll_seconds * 1000;
    if (stale_seconds >= poll_seconds * 2 && stale_seconds <= 86400)
        cfg.stale_ms = (uint64_t)stale_seconds * 1000;
    if (timeout_seconds >= 1 && timeout_seconds <= 30) cfg.timeout_ms = timeout_seconds * 1000;
    if (brightness >= 5 && brightness <= 100) cfg.brightness = brightness;
    cfg.demo = demo == "1" || demo == "true";
    return cfg;
}
