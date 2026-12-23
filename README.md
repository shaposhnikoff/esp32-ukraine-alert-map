<h1 align="center">Ukraine Alerts</h1>

<p align="center"><b>A live air-alert map of Kyiv, Kyiv oblast and every district of Ukraine<br>on the Waveshare ESP32-S3-Touch-LCD-7B touchscreen.</b></p>

<p align="center">
  <a href="https://github.com/shaposhnikoff/esp32-ukraine-alert-map/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/shaposhnikoff/esp32-ukraine-alert-map/ci.yml?branch=main&label=build" alt="Build status"></a>
  <a href="https://github.com/shaposhnikoff/esp32-ukraine-alert-map/releases/latest"><img src="https://img.shields.io/github/v/release/shaposhnikoff/esp32-ukraine-alert-map" alt="Latest release"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/shaposhnikoff/esp32-ukraine-alert-map" alt="License: MIT"></a>
  <img src="https://img.shields.io/badge/chip-ESP32--S3-E7352C" alt="ESP32-S3">
  <img src="https://img.shields.io/badge/ESP--IDF-5.5.2-blue" alt="ESP-IDF 5.5.2">
  <img src="https://img.shields.io/badge/LVGL-9.4-343839" alt="LVGL 9.4">
</p>

<p align="center"><b>EN</b> | <a href="README.ru.md">RU</a> | <a href="README.ua.md">UA</a> &nbsp;·&nbsp; <a href="https://github.com/shaposhnikoff/esp32-ukraine-alert-map/releases/latest">Download</a> &nbsp;·&nbsp; <a href="#quick-flash">Flash</a> &nbsp;·&nbsp; <a href="#build-time-configuration">Configure</a> &nbsp;·&nbsp; <a href="#desktop-simulator">Simulator</a> &nbsp;·&nbsp; <a href="docs/hardware-compatibility.md">Hardware</a></p>

![Kyiv city and Kyiv oblast map on the Waveshare display](docs/screenshots/kyiv-hardware.jpg)

## Thank you, Tryvoha.online!

**This application uses free alert data provided by [Tryvoha.online](https://tryvoha.online/). Thank you for making this service available.**

Tryvoha.online is the primary data source. The application credits the service
on screen and here, as required by its [API terms](https://tryvoha.online/api).
UA Siren is the reserve source. Both rely on UkraineAlarm as an underlying alert
source, so the reserve is not an independent warning system.

## Why Ukraine Alerts

- **One board, no server.** The ESP32-S3 polls public HTTPS APIs itself. No
  Raspberry Pi, no API key, no registration.
- **Kyiv first.** Startup opens Kyiv city and the seven districts of Kyiv oblast.
  Kyiv city has its own status and does not inherit the oblast alert.
- **All of Ukraine on the second tab**, drawn as 138 district areas.
- **Primary and reserve sources.** Two failed primary polls switch to UA Siren;
  two successful probes of the primary switch back.
- **Honest colors.** Red/yellow is the reported alert level, green means no alert
  in fresh supported data, gray means unknown. Lost connectivity keeps the last
  valid state and shows a stale banner.
- **Offline map.** District masks are compiled into the firmware. Nothing is
  downloaded except alert data.
- **Same UI on the desktop.** An SDL2 simulator runs the same C++/LVGL code and
  alert model as the firmware.
- **Credential-free public firmware** is built by CI on every push to `main`.

## Screenshots

The desktop simulator rendered both 1024 × 600 screens using fictional demo data.
The photos show the interface running on the ESP32-S3-Touch-LCD-7B; background
handwriting and a connection error were removed from them.

| Kyiv city and Kyiv oblast (demo) | Ukraine district map (demo) | Ukraine map on the display |
| --- | --- | --- |
| ![Kyiv city and Kyiv oblast map in demo mode](docs/screenshots/kyiv-demo.png) | ![Ukraine district map in demo mode](docs/screenshots/ukraine-demo.png) | ![Ukraine district map on the Waveshare display](docs/screenshots/ukraine-hardware.jpg) |

## Interface

- Startup opens **Kyiv city and Kyiv oblast**, with seven independent districts.
- Kyiv city has its own status and does not inherit Kyiv oblast's alert.
- The second tab displays Ukraine's district map.
- Red/yellow: source-reported alert level. Green: no applicable alert reported
  in fresh supported data. Gray: unavailable or unsupported coverage.
- Subordinate community alerts show partial coverage of their actual district.
- Tap a district, use the district list, pan, zoom, or return to the original view.
- Lost connectivity keeps the last known state and shows a stale banner.
- No drones, flight paths, or estimated threat positions.
- **No configuration screen.** Configuration is supplied at build time.

## Hardware

| Part | Details |
| --- | --- |
| Board | [Waveshare ESP32-S3-Touch-LCD-7B](https://www.waveshare.com/wiki/ESP32-S3-Touch-LCD-7B) |
| Display | 1024 × 600, RGB565, GT911 touch |
| Memory | 16 MB flash, 8 MB octal PSRAM |
| Buzzer (optional) | Active-high 3.3 V buzzer module on connector J8 |

Use the exact **7B** touch board, not a 5-inch or 800 × 480 variant. Pinout,
UART selection and the vendor schematic are in
[hardware compatibility](docs/hardware-compatibility.md).

### Optional buzzer

Connect an active-high 3.3 V buzzer module to J8 using GP6 for control, 3V3 for
power and GND for ground. A newly affected zone in Kyiv city or Kyiv oblast
triggers one 180 ms pulse. Simultaneous starts share one pulse. The first known
status sets the baseline silently. Repeated updates and severity changes leave
the buzzer silent. See the [J8 connection guide](docs/hardware-compatibility.md#external-buzzer).

## Quick flash

**[Download firmware v0.1.0 (ZIP)](https://github.com/shaposhnikoff/esp32-ukraine-alert-map/releases/download/v0.1.0/ukraine-alerts-esp32s3-v0.1.0.zip)**

The release image has no Wi-Fi credentials or OTA endpoint. It boots and shows
the interface. For live monitoring, build a private image with your
[build-time configuration](#build-time-configuration).

Flashing from the ZIP on macOS or Linux:

1. Extract the ZIP.
2. Connect the board through **USB TO UART** and set its switch to **UART1**.
3. Open a terminal in the extracted folder and replace `YOUR_SERIAL_PORT` with
   your board's port, such as `/dev/cu.usbmodem1234` or `/dev/ttyUSB0`.

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install esptool==4.11.0
python -m esptool --chip esp32s3 --port YOUR_SERIAL_PORT write_flash @flash_args
```

The ZIP contains all the firmware files. If the board fails to connect,
see [UART setup and BOOT/RESET instructions](docs/hardware-compatibility.md#uart-connection).

### Firmware from CI

Sign in to GitHub, open a successful `main` run of [Build and test](https://github.com/shaposhnikoff/esp32-ukraine-alert-map/actions/workflows/ci.yml),
and download `ukraine-alerts-esp32s3-<commit>` from **Artifacts**. The archive
contains the application, bootloader, partition table, initial OTA data, flash
arguments, SHA-256 checksums and flashing instructions. Like the release, it has
no Wi-Fi credentials or OTA endpoint.

## Flash from the browser

Open [https://shaposhnikoff.github.io/esp32-ukraine-alert-map/](https://shaposhnikoff.github.io/esp32-ukraine-alert-map/)
in Chrome or Edge on a computer, connect the board over USB, fill in the Wi-Fi
and alert-source settings and press the button. Nothing needs to be installed.

The settings go from the page straight to the board, into a separate `config`
partition. They are not sent anywhere, and the published firmware contains no
passwords. Anyone with physical access to the board can read them from its flash.

The page configures Wi-Fi, the primary and reserve alert sources, timezone,
brightness, polling intervals, demo mode and an optional OTA URL. It is built by
GitHub Actions on every push to `main` and is published after Pages is turned on
once: **Settings → Pages → Source: GitHub Actions**. Every build also has a
`web-flasher` artifact with the same page.

To build the page yourself, run `make web` and `make web-serve` (needs Docker
and Node.js 22).

## Build-time configuration

Start from [`config/alerts.example.json`](config/alerts.example.json). Create
`config/local.json` locally and fill in Wi-Fi credentials there. That path is
ignored by Git.

Pass the configuration using an absolute path:

```bash
idf.py -DALERTS_CONFIG_FILE="$PWD/config/local.json" -B build-firmware build
```

| Key | Example default | Meaning |
| --- | --- | --- |
| `wifi.ssid`, `wifi.password` | empty | Wi-Fi network |
| `primary_url` | `https://tryvoha.online/api/v1/alerts` | Primary provider (HTTPS only) |
| `reserve_url` | `https://siren.pp.ua/api/v3/alerts` | Reserve provider (HTTPS only) |
| `poll_seconds` | `60` | Refresh interval, 30 to 3600 |
| `stale_seconds` | `180` | Age before the stale banner, at least two polls |
| `timeout_seconds` | `8` | HTTP timeout, 1 to 30 |
| `timezone` | `EET-2EEST,M3.5.0/3,M10.5.0/4` | POSIX timezone rule |
| `brightness` | `75` | Backlight, 5 to 100 |
| `demo` | `false` | Fictional demo data, no API requests |
| `ota_url` | empty | Optional HTTPS firmware URL, checked once after the first valid snapshot |

Neither provider needs an API key. The build rejects values outside these ranges.

> [!WARNING]
> **Never publish `config/local.json`, generated build directories, or a firmware
> image containing personal credentials.** The credentials become part of that
> private firmware image. Flash encryption/secure boot are not enabled by default.
> Do not put real credentials into `config/alerts.example.json` or CI.

[`config/demo.json`](config/demo.json) builds an explicitly labeled demonstration
with fictional statuses and no API requests. Demo data is never used as a silent
network fallback.

## Firmware build

Requirements: ESP-IDF **5.5.2**, its ESP32-S3 toolchain, CMake and Ninja.
Activate that IDF environment first.

```bash
idf.py -B build-firmware build
```

The default example config deliberately contains no Wi-Fi credentials. The
firmware displays that configuration is missing instead of inventing live data.
Use your private configuration for actual monitoring.

The firmware image is `build-firmware/ukraine_alerts.bin`. The generated
`build-firmware/flash_args` includes the bootloader and partition table.

Flashing, after confirming the correct serial port and configuration:

```bash
idf.py -B build-firmware -p /dev/your-serial-port flash monitor
```

Do not run `erase-flash` as routine troubleshooting. See
[hardware compatibility](docs/hardware-compatibility.md) for UART selection and
the status of physical verification.

## Desktop simulator

Requirements: CMake 3.24+, a C++17 compiler, SDL2, and libcurl.

```bash
cmake -S simulator -B build-sim
cmake --build build-sim --parallel
ctest --test-dir build-sim --output-on-failure
./build-sim/alerts_simulator
```

The simulator uses live free API data by default. To build the demo explicitly:

```bash
cmake -S simulator -B build-demo \
  -DALERTS_CONFIG_FILE="$PWD/config/demo.json"
cmake --build build-demo --parallel
./build-demo/alerts_simulator
```

Capture both demo screens:

```bash
./build-demo/alerts_simulator --capture build-demo/kyiv.bmp
./build-demo/alerts_simulator --country --capture build-demo/ukraine.bmp
```

The UI is the same C++/LVGL implementation as the firmware, not an HTML recreation.

## How it works

1. The board initializes the RGB display and LVGL, then opens the Kyiv view.
2. In live mode it connects to Wi-Fi and polls Tryvoha.online over HTTPS with
   certificate verification, every 60 seconds by default.
3. Each response is validated as a complete snapshot. A malformed or missing
   response leaves the previous valid snapshot in place.
4. After two consecutive primary failures the UA Siren reserve is polled. The
   primary is probed every five minutes and restored after two successes.
5. Alerts are resolved to city, district and oblast scope and colored per
   district. Community alerts mark their parent district as partially affected.
6. After 180 seconds without a valid snapshot a stale banner is shown.

Details: [data flow and navigation](docs/diagrams/alerts-data-flow.md) and the
[API contract](docs/api-contract.md).

## Project layout

```text
main/         ESP-IDF entry point, board setup, Wi-Fi, HTTPS client, OTA
src/          Shared alert model, provider parsers, scheduler and LVGL UI
include/      Public headers and lv_conf.h
simulator/    SDL2 desktop simulator using the same UI and model
tests/        Model, UI, scheduler and configuration tests
tools/map/    Bun/TypeScript generator for map masks and fonts
generated/    Generated map assets and Cyrillic fonts (committed)
assets/       Map source manifest and font license
config/       Example and demo build-time configurations
cmake/        Build-time configuration parsing and validation
docs/         Hardware notes, API contract, map data, validation evidence
```

## Tests and map assets

```bash
cmake -S tests -B build-core
cmake --build build-core --parallel
ctest --test-dir build-core --output-on-failure

cd tools/map
bun install --frozen-lockfile
bun run check
```

The simulator build above also runs the model, UI, scheduler and configuration
tests through `ctest`. CI runs the map checks, simulator tests and an ESP-IDF
5.5.2 firmware build for the exact board.

Generated map assets and Cyrillic fonts are included so an ordinary firmware
build does not need Bun or access to live alert services.

To regenerate assets intentionally:

```bash
cd tools/map
bun run generate
```

See [map data](docs/map-data.md) for the pinned geographic source, provenance,
district mapping, and licensing.

## Behavior and limitations

- [Data flow and navigation](docs/diagrams/alerts-data-flow.md)
- [Hardware compatibility](docs/hardware-compatibility.md)
- [Validation evidence](docs/test-results.md)
- [API contract](docs/api-contract.md)
- [Implementation scope](docs/implementation-scope.md)

This is an informational display. Provider data can be delayed; green means no
alert reported by the selected source, not a safety guarantee. Follow official
alert channels for personal safety.

## Licenses and attribution

Application source: MIT, see [`LICENSE`](LICENSE).

District boundaries: State Scientific Production Enterprise Kartographia /
OCHA HDX, distributed by geoBoundaries under **CC BY 3.0 IGO**.
See [`assets/map/source-manifest.json`](assets/map/source-manifest.json) and
[`docs/map-data.md`](docs/map-data.md).

Noto Sans: Google/Noto contributors, **SIL Open Font License 1.1**,
see [`assets/fonts/OFL.txt`](assets/fonts/OFL.txt). LVGL, cJSON, ESP-IDF and the
Espressif display/touch components retain their respective upstream licenses.
The vendor schematic in [`docs/pdf`](docs/pdf/README.md) keeps its original rights.
