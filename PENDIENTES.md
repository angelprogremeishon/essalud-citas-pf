# Pendientes – Proyecto Final

Estado al 09/12/2026. El sistema está desplegado y los entregables (informe, presentación y guion) están actualizados.

## Hecho

- [x] Despliegue: MySQL 8.4 en Aiven, back-end Docker en Render y front-end en Vercel (despliegue continuo desde GitHub).
- [x] `CORS_ALLOWED_ORIGINS` actualizado con la URL del front-end.
- [x] Prueba de humo del 09/12/2026 (login 200 con JWT, CORS 200, Swagger 200, UI en producción).
- [x] URLs cargadas en el informe (tabla "URLs del despliegue"), la presentación (diapositiva 14) y el guion.
- [x] Evidencias del despliegue en `evidencias/despliegue/` e incorporadas al informe (3.9.2).

URLs: front-end https://essalud-citas.vercel.app · API https://essalud-citas.onrender.com/api · Swagger https://essalud-citas.onrender.com/swagger-ui.html

## Pendiente

### 1. Informe: índice y PDF

- [ ] Abrir `informe/ProyectoFinal_EsSalud.docx` en Word, clic derecho sobre el índice, **Actualizar campos → Actualizar toda la tabla** (por ahora todas las páginas aparecen en 0).
- [ ] **Guardar como → PDF** con el nombre `ProyectoFinal_EsSalud.pdf`.

### 2. Anexo D: acta de entrega

- [ ] Firmar el acta (firma del equipo y firma y sello de la empresa), o dejar las líneas en blanco.

### 3. Antes de exponer

- [ ] Abrir https://essalud-citas.vercel.app e iniciar sesión un minuto antes de la diapositiva 14 (arranque en frío de Render Free, cerca de 50 s).
- [ ] Recordar que Aiven opera con créditos de prueba: verificar que el servicio siga activo el día de la sustentación.
