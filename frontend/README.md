# Frontend – Sistema de Gestión de Citas Médicas (EsSalud)

SPA en Angular 20 (componentes standalone, Angular Material, formularios reactivos) que consume la API REST
descrita en `../API_CONTRACT.md`.

## Requisitos
Node 20+ (probado con 22.20), npm 10+ y Angular CLI 20.

## Ejecutar en local
```bash
npm install
npm start            # http://localhost:4200  (usa environment.ts)
```
El backend debe estar en `http://localhost:8080/api`. Usuarios de prueba (clave `Essalud2026`):
`admin`, `admision01`, `programador01`, `medico01`, `jefe01`, `asegurado01`.

## Configurar la URL del backend
- Desarrollo: `src/environments/environment.ts` → `apiUrl`.
- Producción: `src/environments/environment.prod.ts` → reemplazar `https://REPLACE-WITH-BACKEND-URL/api`.
  Se aplica automáticamente con `ng build` (fileReplacements en `angular.json`).
- El backend debe permitir CORS desde el dominio del frontend.

## Compilar y probar
```bash
npm run build        # producción → dist/frontend/browser
npm test -- --watch=false --browsers=ChromeHeadless
```
Si Chrome no se detecta: `set CHROME_BIN=C:\Program Files\Google\Chrome\Application\chrome.exe`
(PowerShell: `$env:CHROME_BIN="..."`).

## Despliegue (no incluido)
Es una SPA: toda ruta debe responder con `index.html`.
- Vercel: `vercel.json` incluido (directorio de salida `dist/frontend/browser` + rewrite).
- Netlify / Cloudflare Pages: `public/_redirects` (`/* /index.html 200`) se copia al build.

## Estructura
```
src/app/
  core/       auth, interceptores (JWT y errores), guard por rol, modelos, servicios API, validadores
  layout/     shell (barra superior + menú lateral según rol)
  features/   pantallas con carga perezosa (contenedores)
  shared/     componentes presentacionales: cita-card, estado-badge, confirm-dialog, constancia
```

## Pantallas y casos de uso
| Ruta | CUS | Roles |
|---|---|---|
| `/login` | 01 | público |
| `/dashboard` | – | todos |
| `/especialidades`, `/medicos` | 02 | ADMIN |
| `/agendas` | 03, 13 | PROGRAMADOR, ADMIN (cupos adicionales: JEFE_SERVICIO, ADMIN) |
| `/acreditacion` | 04 | ADMISION, ADMIN, ASEGURADO |
| `/citas/nueva` (stepper) | 06, 04, 05, 07 | ADMISION, ADMIN, ASEGURADO |
| `/citas`, `/citas/:id` | 07, 08, 09 | ADMISION, ADMIN, ASEGURADO, MEDICO |
| `/lista-espera` | 10 | ADMISION, ADMIN, ASEGURADO |
| `/notificaciones` | 11 | ADMISION, ADMIN, ASEGURADO, MEDICO |
| `/atencion` | 12 | MEDICO, ADMIN |
| `/reportes` | 14 | JEFE_SERVICIO, ADMIN |
| `/reclamos` | 15 | ADMISION, ADMIN, ASEGURADO |

El token JWT se guarda en `localStorage`; ante un 401 el interceptor cierra la sesión y redirige a `/login`.
