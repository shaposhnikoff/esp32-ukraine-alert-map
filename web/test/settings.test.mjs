import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { CONFIG_ADDRESS, CONFIG_SIZE, encodeSettings, parseSettings, SettingsError } from "../settings.js";

const form = {
  ssid: "Дача 2", password: "correct horse",
  primary_url: "https://tryvoha.online/api/v1/alerts",
  reserve_url: "https://siren.pp.ua/api/v3/alerts",
  poll_seconds: "60", stale_seconds: "180", timeout_seconds: "8",
  timezone: "Europe/Kyiv", brightness: "75", demo: undefined, ota_url: "",
};

test("valid form values become KEY=VALUE settings", () => {
  const settings = parseSettings(form);
  assert.equal(settings.primary_url, "https://tryvoha.online/api/v1/alerts");
  assert.equal(settings.poll_seconds, 60);
  assert.equal(settings.brightness, 75);
  assert.equal(settings.timezone, "EET-2EEST,M3.5.0/3,M10.5.0/4");
  assert.equal(settings.demo, false);
});

test("encoding starts with the magic and is null-terminated", () => {
  const block = encodeSettings(parseSettings(form));
  assert.equal(block.length, CONFIG_SIZE);
  const end = block.indexOf(0);
  assert.ok(end > 0 && end < CONFIG_SIZE);
  const text = new TextDecoder().decode(block.slice(0, end));
  assert.ok(text.startsWith("ALRTCFG1\n"), "missing magic");
  for (const key of ["wifi_ssid", "wifi_pass", "primary_url", "reserve_url",
    "poll_seconds", "stale_seconds", "timeout_seconds", "timezone", "brightness"]) {
    assert.ok(new RegExp(`^${key}=`, "m").test(text), `missing ${key}`);
  }
});

test("address matches the config partition in partitions.csv", () => {
  const table = readFileSync(new URL("../../partitions.csv", import.meta.url), "utf8");
  const row = table.split("\n").find((line) => line.trim().startsWith("config,")).split(",");
  assert.equal(Number(row[3].trim()), CONFIG_ADDRESS);
});

test("invalid values name their field", () => {
  const cases = [
    ["ssid", ""], ["ssid", "я".repeat(17)], ["password", "short"],
    ["primary_url", "http://x"], ["primary_url", ""], ["reserve_url", "ftp://x"],
    ["poll_seconds", "29"], ["stale_seconds", "119"], ["timeout_seconds", "0"],
    ["brightness", "4"], ["brightness", "101"], ["ota_url", "http://x"],
  ];
  for (const [field, value] of cases) {
    assert.throws(
      () => parseSettings({ ...form, [field]: value }),
      (error) => error instanceof SettingsError && error.field === field,
      `${field}=${value}`,
    );
  }
  assert.equal(parseSettings({ ...form, password: "" }).wifi_pass, "");
  assert.equal(parseSettings({ ...form, demo: "on" }).demo, true);
});
