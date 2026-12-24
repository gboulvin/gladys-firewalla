# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.2.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.2.0] - 2026-12-01

## [1.1.1] - 2026-12-01

## [1.1.0] - 2026-12-01

### Added

- First version of the Firewalla integration, created from the Gladys JavaScript template.
- Firewalla MSP API client (cloud access: Firewalla boxes expose no public local API), with a token only ever sent to a `firewalla.net` host.
- Devices: Firewalla box (online, active alarms), network device (online) and firewall rule (switch: active / paused).
- Scene triggers: alarm raised, box offline, new device on the network.
- Scene actions: pause a rule, resume a rule, refresh the data.
- Dashboard widget `firewalla_status` and a "Test the connection" button.
- Manifest texts, messages and documentation in English, French, German and Spanish.
- Cover image for the integration.

### Removed

- The template demo code (weather station, light, plug, camera, motion sensor, demo widget).

[Unreleased]: https://github.com/gboulvin/gladys-firewalla/compare/v1.2.1...HEAD
[1.2.1]: https://github.com/gboulvin/gladys-firewalla/compare/v1.2.0...v1.2.1
[1.2.0]: https://github.com/gboulvin/gladys-firewalla/compare/v1.1.1...v1.2.0
[1.1.1]: https://github.com/gboulvin/gladys-firewalla/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-firewalla/releases/tag/v1.1.0
