# Pausa Activa Office

Aplicación universitaria de Ergonomía, migrada a React con Vite y JavaScript.

## Abrir en Windows

Instala Node.js 22.12 o posterior. Abre PowerShell en la carpeta del repositorio e instala las dependencias.

```powershell
npm install
```

Si PowerShell bloquea `npm.ps1`, usa `npm.cmd install`. El siguiente comando inicia la aplicación.

```powershell
npm.cmd run dev
```

Abre [http://127.0.0.1:5173/](http://127.0.0.1:5173/).

| Usuario | Contraseña |
| --- | --- |
| `demo` | `Pausa2026` |

## Comandos

```powershell
npm.cmd run build
npm.cmd run test:unit
npm.cmd test
```

Las pruebas de navegador usan Microsoft Edge de forma predeterminada. Si tienes otro Chromium instalado, puedes indicar su ejecutable con `PAUSA_CHROMIUM_BIN`.

## Datos y recordatorios

El perfil, la jornada, las preferencias y el historial se guardan en el navegador. Usa el mismo navegador y la misma URL para volver a verlos. El navegador puede guardar por separado los datos del HTML abierto como archivo local (`file://`) y los de la app servida en `http://127.0.0.1:5173/`. Los datos del HTML anterior siguen en su almacenamiento original.

Los avisos de pausas y descansos visuales aparecen mientras la app está abierta. Las notificaciones del sistema requieren permiso en **Mi jornada**. El avance de una rutina se recupera en pausa al recargar la pestaña.

## Estructura

- `src/components` contiene las pantallas y los reproductores.
- `src/domain` contiene las rutinas, la agenda, el temporizador y el formato de almacenamiento.
- `src/hooks` conecta ese comportamiento con React y el navegador.
- `public/media` contiene los MP4 a 16 FPS, sus pósteres y las imágenes de las rutinas y de Base ergonómica.
- `reference/Pausa_Activa_Office.html` conserva el HTML anterior.

