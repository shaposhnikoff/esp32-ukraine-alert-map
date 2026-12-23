// The KEY=VALUE text the firmware reads from the "config" partition.
// The block starts with the "ALRTCFG1" magic; limits match main/runtime_config.cpp.

export const CONFIG_ADDRESS = 0xe20000;
export const CONFIG_SIZE = 4096;

export const TIMEZONES = [
  ["Europe/Kyiv", "EET-2EEST,M3.5.0/3,M10.5.0/4"],
  ["Europe/London", "GMT0BST,M3.5.0/1,M10.5.0"],
  ["Europe/Berlin", "CET-1CEST,M3.5.0,M10.5.0/3"],
  ["Europe/Paris", "CET-1CEST,M3.5.0,M10.5.0/3"],
  ["Europe/Warsaw", "CET-1CEST,M3.5.0,M10.5.0/3"],
  ["Europe/Bucharest", "EET-2EEST,M3.5.0/3,M10.5.0/4"],
  ["America/New_York", "EST5EDT,M3.2.0,M11.1.0"],
  ["America/Chicago", "CST6CDT,M3.2.0,M11.1.0"],
  ["America/Denver", "MST7MDT,M3.2.0,M11.1.0"],
  ["America/Los_Angeles", "PST8PDT,M3.2.0,M11.1.0"],
  ["UTC", "UTC0"],
];

export class SettingsError extends Error {
  constructor(field, message) {
    super(message);
    this.field = field;
  }
}

const bytes = (text) => new TextEncoder().encode(text);

function integer(values, field, minimum, maximum) {
  const text = String(values[field]).trim();
  const value = Number(text);
  if (!/^\d+$/.test(text) || value < minimum || value > maximum) {
    throw new SettingsError(field, `Введите целое число от ${minimum} до ${maximum}`);
  }
  return value;
}

function httpsUrl(value, field, allowEmpty = false) {
  const text = value.trim();
  if (allowEmpty && text === "") return "";
  if (!/^https:\/\//i.test(text)) {
    throw new SettingsError(field, "Адрес должен начинаться с https://");
  }
  return text;
}

/** Validates the form values and returns the object written to the board. */
export function parseSettings(values) {
  const ssid = String(values.ssid);
  const ssidLength = bytes(ssid).length;
  if (ssidLength < 1 || ssidLength > 32 || ssid.includes("\0")) {
    throw new SettingsError("ssid", "Введите имя сети, не длиннее 32 байт (16 русских букв)");
  }
  const password = String(values.password);
  const passLength = password.length;
  if ((passLength !== 0 && passLength < 8) || passLength >= 64) {
    throw new SettingsError(
      "password",
      "От 8 до 63 символов. Для открытой сети оставьте поле пустым",
    );
  }
  const tz = TIMEZONES.find(([iana]) => iana === values.timezone);
  if (!tz) throw new SettingsError("timezone", "Выберите часовой пояс");
  const poll_seconds = integer(values, "poll_seconds", 30, 3600);
  const stale_seconds = integer(values, "stale_seconds", 60, 86400);
  if (stale_seconds < poll_seconds * 2) {
    throw new SettingsError("stale_seconds", "Устаревание должно вмещать минимум два опроса");
  }
  return {
    wifi_ssid: ssid,
    wifi_pass: password,
    primary_url: httpsUrl(values.primary_url, "primary_url"),
    reserve_url: httpsUrl(values.reserve_url, "reserve_url"),
    poll_seconds,
    stale_seconds,
    timeout_seconds: integer(values, "timeout_seconds", 1, 30),
    timezone: tz[1],
    brightness: integer(values, "brightness", 5, 100),
    demo: values.demo === true || values.demo === "on",
    ota_url: httpsUrl(values.ota_url, "ota_url", true),
  };
}

/** Encodes "ALRTCFG1" + KEY=VALUE lines, null-terminated, padded to one sector. */
export function encodeSettings(settings) {
  const lines = [
    `wifi_ssid=${settings.wifi_ssid}`,
    `wifi_pass=${settings.wifi_pass}`,
    `primary_url=${settings.primary_url}`,
    `reserve_url=${settings.reserve_url}`,
    `poll_seconds=${settings.poll_seconds}`,
    `stale_seconds=${settings.stale_seconds}`,
    `timeout_seconds=${settings.timeout_seconds}`,
    `timezone=${settings.timezone}`,
    `brightness=${settings.brightness}`,
    `demo=${settings.demo ? "true" : "false"}`,
    `ota_url=${settings.ota_url}`,
  ].join("\n") + "\n";
  const text = bytes("ALRTCFG1\n" + lines);
  const block = new Uint8Array(CONFIG_SIZE).fill(0xff);
  if (text.length >= CONFIG_SIZE) throw new Error("Settings do not fit");
  block.set(text);
  block[text.length] = 0;
  return block;
}
