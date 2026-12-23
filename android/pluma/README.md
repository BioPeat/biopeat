# BioPeat Pluma

Miniapp de Android que lee por NFC las plumas NovoPen 6 y NovoPen Echo Plus y abre BioPeat con las
dosis. Solo pide permiso de NFC: no tiene acceso a internet ni guarda nada.

## Compilar

Hacen falta Android Studio (por su Java) y el SDK con `platforms;android-37.0` y `build-tools;36.0.0`.
Sin Gradle:

    powershell -ExecutionPolicy Bypass -File android\pluma\build.ps1

Descarga las librerías (SHA-256 fijado), pasa las pruebas con las clases originales y con las de r8,
y deja el APK firmado en `assets/pluma/biopeat-pluma.apk`. Para publicar otra versión, sube
`$VersionCode` y `$VersionName` en `build.ps1`.

`build.ps1 -Debug` hace un APK de prueba que **no se publica**: enseña los estados sin NFC con
`biopeatpluma-debug://waiting`, `reading`, `done`, `error`, `off` y `replay` (lee una grabación).

**Firma:** la clave está fuera del repo, en `%USERPROFILE%\.biopeat`. Hay que guardar copia: si se
pierde, los móviles no aceptarán actualizaciones y habrá que desinstalar la app.

## Lo que envía a la web

`https://biopeat.github.io/biopeat/#bp-pen=1.<pluma>.<base>.<datos>`

- **pluma:** 8 primeros caracteres hex del SHA-256 del número de serie.
- **base:** segundos epoch del momento cero del reloj de la pluma. Puede variar un segundo entre lecturas.
- **datos:** base64url sin relleno; por dosis, uint32 (segundos del reloj de la pluma) y uint16
  (décimas de unidad), big-endian. De más antigua a más nueva, máximo 800.

Se descartan las dosis que la pluma no marca como válidas (`0x08000000`) y las que no estén entre 0,1 y
150 U. Las purgas llegan como una dosis más: la pluma no las distingue.

## Licencias

Usa [nvplib](https://github.com/lcacheux/nov-open-reader) 0.2.0 y bytonio 0.0.3, de Leo Cacheux, y la
librería estándar de Kotlin, todas con licencia Apache 2.0. Ver `NOTICE` y `LICENSE-2.0.txt`, que también
van dentro del APK. No tiene relación con Novo Nordisk.
