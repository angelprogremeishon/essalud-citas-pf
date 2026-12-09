# Pendientes – Proyecto Final

Estado al 03/12/2026. Todo lo demás de la rúbrica está terminado (backend, frontend, pruebas, evidencias e informe).

## 1. Despliegue (lo hace Angel)

- [ ] Desplegar la base de datos MySQL, el back-end (Docker) y el front-end (sitio estático).
  El procedimiento está en la sección 3.9.2 del informe.
- [ ] Actualizar `CORS_ALLOWED_ORIGINS` con la URL final del front-end.
- [ ] Hacer la prueba de humo: iniciar sesión, consultar disponibilidad, registrar y anular una cita.

## 2. Informe: URLs del despliegue

En `informe/ProyectoFinal_EsSalud.docx`, la tabla "URLs del despliegue" tiene 3 celdas resaltadas en amarillo con el texto "URL por registrar":

- [ ] Front-end (aplicación Angular)
- [ ] Back-end (API REST, base `/api`)
- [ ] Swagger (`/swagger-ui.html`)

Opción: pasarle las URLs a Claude para que las cargue en `informe/work/c2b.py` y regenere el informe con `python -X utf8 build.py`.

## 3. Informe: índice y PDF

- [ ] Abrir el `.docx` en Word, hacer clic derecho sobre el índice, elegir **Actualizar campos → Actualizar toda la tabla** (por ahora todas las páginas aparecen en 0).
- [ ] **Guardar como → PDF** con el nombre `ProyectoFinal_EsSalud.pdf`.

## 4. Anexo D: acta de entrega

- [ ] Firmar el acta (firma del equipo y firma y sello de la empresa), o dejar las líneas en blanco.
