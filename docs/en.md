# Firewalla

Firewalla firewall for Gladys Assistant: boxes, network devices, alarms and rules.

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **Firewalla** and click **Install**.
3. Wait for the container to start: the integration shows up in the list.

## Configuration

Firewalla boxes have no public local API: the integration reads them through the **Firewalla MSP API** (cloud access, transport `cloud`).

1. In your Firewalla MSP account, create a personal access token (Account Settings).
2. In the **Configuration** tab, enter your **MSP domain** (`name.firewalla.net`) and the **access token**. The token is only sent to a `firewalla.net` host.
3. Optionally change the **refresh interval** (60 to 3600 s, 300 by default).
4. Click **Test the connection**, then save.

## Usage

In the discovery tab, add the devices you want:

- **Firewalla box**: online status and number of active alarms.
- **Network device**: connected or not.
- **Firewall rule**: a switch, on = active, off = paused.

## Scenes and dashboards

- **Triggers**: _Alarm raised_, _Box offline_, _New device on the network_ (filter by box; variables such as message, device name, IP).
- **Actions**: _Pause a firewall rule_, _Resume a firewall rule_, _Refresh Firewalla data_ (outputs: active alarms, boxes online).
- **Widget** _Firewalla status_: boxes online, active alarms, devices online, paused rules, and a refresh button.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-firewalla/issues).
