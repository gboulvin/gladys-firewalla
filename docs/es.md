# Firewalla

Cortafuegos Firewalla para Gladys Assistant: cajas, dispositivos de red, alarmas y reglas.

## Instalación

1. En Gladys, abra **Integraciones** y luego la tienda de integraciones externas.
2. Busque **Firewalla** y haga clic en **Instalar**.
3. Espere a que arranque el contenedor: la integración aparece en la lista.

## Configuración

Las cajas Firewalla no tienen API local pública: la integración las lee mediante la **API Firewalla MSP** (acceso en la nube, transporte `cloud`).

1. En su cuenta Firewalla MSP, cree un token de acceso personal (Ajustes de la cuenta).
2. En la pestaña **Configuración**, introduzca su **dominio MSP** (`nombre.firewalla.net`) y el **token de acceso**. El token solo se envía a un host `firewalla.net`.
3. Si lo desea, cambie el **intervalo de actualización** (60 a 3600 s, 300 por defecto).
4. Haga clic en **Probar la conexión** y guarde.

## Uso

En la pestaña de descubrimiento, añada los dispositivos que desee:

- **Caja Firewalla**: estado en línea y número de alarmas activas.
- **Dispositivo de red**: conectado o no.
- **Regla del cortafuegos**: un interruptor, encendido = activa, apagado = en pausa.

## Escenas y paneles

- **Disparadores**: _Alarma activada_, _Caja sin conexión_, _Dispositivo nuevo en la red_ (filtro por caja; variables como mensaje, nombre del dispositivo, IP).
- **Acciones**: _Pausar una regla_, _Reactivar una regla_, _Actualizar los datos de Firewalla_ (salidas: alarmas activas, cajas en línea).
- **Widget** _Estado de Firewalla_: cajas en línea, alarmas activas, dispositivos en línea, reglas en pausa y un botón de actualización.

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de la comunidad Gladys](https://community.gladysassistant.com) o abra una issue en el [repositorio de GitHub](https://github.com/gboulvin/gladys-firewalla/issues).
