# Firewalla

Firewalla-Firewall für Gladys Assistant: Boxen, Netzwerkgeräte, Alarme und Regeln.

## Installation

1. Öffnen Sie in Gladys **Integrationen** und dann den Store für externe Integrationen.
2. Suchen Sie **Firewalla** und klicken Sie auf **Installieren**.
3. Warten Sie, bis der Container gestartet ist: Die Integration erscheint in der Liste.

## Konfiguration

Firewalla-Boxen haben keine öffentliche lokale API: Die Integration liest sie über die **Firewalla-MSP-API** (Cloud-Zugriff, Transport `cloud`).

1. Erstellen Sie in Ihrem Firewalla-MSP-Konto ein persönliches Zugriffstoken (Kontoeinstellungen).
2. Geben Sie im Tab **Konfiguration** Ihre **MSP-Domain** (`name.firewalla.net`) und das **Zugriffstoken** ein. Das Token wird nur an einen `firewalla.net`-Host gesendet.
3. Ändern Sie bei Bedarf das **Aktualisierungsintervall** (60 bis 3600 s, Standard 300).
4. Klicken Sie auf **Verbindung testen** und speichern Sie.

## Verwendung

Fügen Sie im Tab „Erkennung“ die gewünschten Geräte hinzu:

- **Firewalla-Box**: Online-Status und Anzahl aktiver Alarme.
- **Netzwerkgerät**: verbunden oder nicht.
- **Firewall-Regel**: ein Schalter, an = aktiv, aus = pausiert.

## Szenen und Dashboards

- **Auslöser**: _Alarm ausgelöst_, _Box offline_, _Neues Gerät im Netzwerk_ (Filter nach Box; Variablen wie Nachricht, Gerätename, IP).
- **Aktionen**: _Firewall-Regel pausieren_, _Firewall-Regel fortsetzen_, _Firewalla-Daten aktualisieren_ (Ausgaben: aktive Alarme, Boxen online).
- **Widget** _Firewalla-Status_: Boxen online, aktive Alarme, Geräte online, pausierte Regeln und eine Schaltfläche zum Aktualisieren.

## Hilfe

Fragen oder Probleme? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder öffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-firewalla/issues).
