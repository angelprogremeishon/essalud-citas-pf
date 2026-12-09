const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE = 'http://localhost:4200';
const API = 'http://localhost:8080';
const EVI = 'D:/analisispory/ProyectoFinal/evidencias/ui';
const EVI_API = 'D:/analisispory/ProyectoFinal/evidencias/api';
const FAILS = path.join(__dirname, 'fails');
fs.mkdirSync(EVI, { recursive: true });
fs.mkdirSync(EVI_API, { recursive: true });
fs.mkdirSync(FAILS, { recursive: true });
const PASS_ = 'Essalud2026';
const SUF = Math.random().toString(36).slice(2, 6).toUpperCase();
const results = [];
const consoleErrors = [];
const T = 15000;

const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const dmy = (s) => s.split('-').reverse().join('/');
const addDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return iso(d); };
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let browser;
async function newSession(user) {
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 }, locale: 'es-PE' });
  const page = await ctx.newPage();
  page.setDefaultTimeout(T);
  page.on('console', (m) => {
    if (m.type() === 'error') consoleErrors.push({ user, text: m.text().slice(0, 300), url: page.url() });
  });
  page.on('pageerror', (e) => consoleErrors.push({ user, text: 'PAGEERROR ' + String(e).slice(0, 300), url: page.url() }));
  return { ctx, page };
}
async function login(page, user, pwd = PASS_) {
  await page.goto(BASE + '/login');
  await page.locator('input[formcontrolname=username]').fill(user);
  await page.locator('input[formcontrolname=password]').fill(pwd);
  await page.getByRole('button', { name: 'Ingresar' }).click();
}
async function loginOk(page, user) {
  await login(page, user);
  await page.waitForURL('**/dashboard');
  await page.getByText(`Bienvenido, ${user}`).waitFor();
}
async function shot(page, name) {
  await page.waitForTimeout(350);
  await page.screenshot({ path: path.join(EVI, name + '.png') });
}
async function step(name, fn, page) {
  const t0 = Date.now();
  try {
    await fn();
    results.push({ name, ok: true, ms: Date.now() - t0 });
    console.log('PASS', name);
  } catch (e) {
    const msg = String(e.message || e).split('\n')[0].slice(0, 220);
    results.push({ name, ok: false, ms: Date.now() - t0, msg });
    console.log('FAIL', name, '-', msg);
    if (page) { try { await page.screenshot({ path: path.join(FAILS, name.replace(/\W+/g, '_') + '.png') }); } catch {} }
  }
}
function assert(c, m) { if (!c) throw new Error(m); }
function combo(scope, label) { return scope.locator('mat-form-field', { hasText: label }).first().locator('mat-select'); }
async function pick(page, scope, label, optionText) {
  await combo(scope, label).click({ force: true });
  await page.getByRole('option', { name: optionText }).first().click();
  await page.locator('mat-option').first().waitFor({ state: 'detached' });
}
async function menuItems(page) {
  return (await page.locator('mat-sidenav .mdc-list-item__primary-text').allTextContents()).map((s) => s.trim());
}
async function nav(page, label) { await page.locator('mat-sidenav').getByRole('link', { name: label, exact: true }).click(); }
async function snack(page, text) {
  await page.locator('.mat-mdc-snack-bar-container', { hasText: text }).first().waitFor();
}

(async () => {
  try { browser = await chromium.launch({ channel: 'chrome' }); }
  catch (e) { console.log('chrome channel failed, using bundled', e.message); browser = await chromium.launch(); }

  const ESP = { 'Medicina General': 'Valdivia', 'Cardiología': 'Salazar', 'Traumatología': 'Huaringa' };
  const agendaFecha = {};
  const state = {};

  // ---------- CUS-01 login ----------
  {
    const { ctx, page } = await newSession('anon');
    await step('CUS-01 Login: credenciales invalidas muestra error', async () => {
      await login(page, 'admin', 'ClaveIncorrecta1');
      await page.getByRole('alert').filter({ hasText: 'Usuario o contraseña incorrectos' }).waitFor();
      assert(page.url().includes('/login'), 'should stay on login');
      await shot(page, '01_login_error');
    }, page);
    await step('CUS-01 Login: pantalla de login vacia validada', async () => {
      await page.goto(BASE + '/login');
      await page.getByRole('button', { name: 'Ingresar' }).click();
      await page.getByText('Este campo es obligatorio').first().waitFor();
      await shot(page, '01b_login_validacion');
    }, page);
    await step('Guard: ruta protegida sin sesion redirige a /login', async () => {
      await page.goto(BASE + '/citas');
      await page.waitForURL('**/login');
    }, page);
    await ctx.close();
  }

  // ---------- Role login + menus ----------
  const MENUS = {
    admin: ['Inicio', 'Registrar cita', 'Citas', 'Verificar acreditación', 'Lista de espera', 'Notificaciones', 'Atención', 'Agendas', 'Especialidades', 'Médicos', 'Reportes', 'Reclamos'],
    admision01: ['Inicio', 'Registrar cita', 'Citas', 'Verificar acreditación', 'Lista de espera', 'Notificaciones', 'Reclamos'],
    programador01: ['Inicio', 'Agendas'],
    medico01: ['Inicio', 'Citas', 'Notificaciones', 'Atención'],
    jefe01: ['Inicio', 'Agendas', 'Reportes'],
    asegurado01: ['Inicio', 'Registrar cita', 'Citas', 'Verificar acreditación', 'Lista de espera', 'Notificaciones', 'Reclamos'],
  };
  const dashShot = { admin: '02_dashboard_admin', admision01: '03_dashboard_admision', programador01: '04_dashboard_programador', medico01: '05_dashboard_medico', jefe01: '06_dashboard_jefe', asegurado01: '07_dashboard_asegurado' };
  for (const [user, menu] of Object.entries(MENUS)) {
    const { ctx, page } = await newSession(user);
    await step(`CUS-01 Login ${user} y menu por rol`, async () => {
      await loginOk(page, user);
      const items = await menuItems(page);
      assert(JSON.stringify(items) === JSON.stringify(menu), `menu mismatch: ${items.join('|')}`);
      await shot(page, dashShot[user]);
    }, page);
    await ctx.close();
  }

  // ---------- Guard 403 ----------
  {
    const { ctx, page } = await newSession('asegurado01');
    await loginOk(page, 'asegurado01');
    await step('Guard de rol: ASEGURADO en /reportes redirige a /dashboard', async () => {
      await page.goto(BASE + '/reportes');
      await page.waitForURL('**/dashboard');
      assert(await page.getByText('Total de citas').count() === 0, 'reportes visible');
      await shot(page, '08_guard_rol_reportes_redirige');
    }, page);
    await step('Guard de rol: ASEGURADO en /especialidades redirige', async () => {
      await page.goto(BASE + '/especialidades');
      await page.waitForURL('**/dashboard');
    }, page);
    await step('API 403: ASEGURADO llamando POST /api/especialidades', async () => {
      const token = await page.evaluate(() => { for (const k of Object.keys(localStorage)) { const v = localStorage.getItem(k); if (v && v.includes('eyJ')) return v; } for (const k of Object.keys(sessionStorage)) { const v = sessionStorage.getItem(k); if (v && v.includes('eyJ')) return v; } return null; });
      assert(token, 'token not found in storage');
      const m = token.match(/eyJ[\w-]+\.[\w-]+\.[\w-]+/);
      const r = await fetch(API + '/api/especialidades', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + m[0] }, body: JSON.stringify({ nombre: 'Prueba403', descripcion: 'x' }) });
      assert(r.status === 403, 'expected 403 got ' + r.status);
    }, page);
    await ctx.close();
  }

  // ---------- CUS-02 admin ----------
  {
    const { ctx, page } = await newSession('admin');
    await loginOk(page, 'admin');
    const espNombre = `Dermatologia UI ${SUF}`;
    await step('CUS-02 Especialidades: listado', async () => {
      await nav(page, 'Especialidades');
      await page.getByRole('heading', { name: 'Especialidades' }).waitFor();
      await page.locator('tr.mat-mdc-row', { hasText: 'Cardiología' }).first().waitFor();
      await shot(page, '09_especialidades_listado');
    }, page);
    await step('CUS-02 Especialidades: validacion en formulario (nombre corto)', async () => {
      await page.getByRole('button', { name: 'Nueva especialidad' }).click();
      const dlg = page.getByRole('dialog');
      await dlg.getByLabel('Nombre').fill('ab');
      await dlg.getByRole('button', { name: 'Guardar' }).click();
      await dlg.getByText('Mínimo 3 caracteres').waitFor();
      await shot(page, '10_especialidad_validacion_error');
    }, page);
    await step('CUS-02 Especialidades: crear', async () => {
      const dlg = page.getByRole('dialog');
      await dlg.getByLabel('Nombre').fill(espNombre);
      await dlg.getByLabel('Descripción').fill('Especialidad creada desde la prueba E2E de interfaz');
      await dlg.getByRole('button', { name: 'Guardar' }).click();
      await snack(page, 'Especialidad guardada');
      await page.locator('tr.mat-mdc-row', { hasText: espNombre }).waitFor();
      await shot(page, '11_especialidad_creada');
    }, page);
    await step('CUS-02 Especialidades: editar', async () => {
      const row = page.locator('tr.mat-mdc-row', { hasText: espNombre });
      await row.getByRole('button', { name: 'Editar' }).click();
      const dlg = page.getByRole('dialog');
      await dlg.getByLabel('Descripción').fill('Descripción editada ' + SUF);
      await dlg.getByRole('button', { name: 'Guardar' }).click();
      await snack(page, 'Especialidad guardada');
      await page.locator('tr.mat-mdc-row', { hasText: 'Descripción editada ' + SUF }).waitFor();
    }, page);
    await step('CUS-02 Especialidades: desactivar (logico)', async () => {
      const row = page.locator('tr.mat-mdc-row', { hasText: espNombre });
      await row.getByRole('button', { name: 'Desactivar' }).click();
      await page.getByRole('dialog').getByRole('button', { name: 'Desactivar' }).click();
      await snack(page, 'Especialidad desactivada');
      await page.locator('tr.mat-mdc-row', { hasText: espNombre }).getByRole('button', { name: 'Desactivar' }).waitFor({ state: 'detached' });
      await shot(page, '12_especialidad_desactivada');
    }, page);

    const cmp = String(rnd(100000, 999999));
    await step('CUS-02 Medicos: listado', async () => {
      await nav(page, 'Médicos');
      await page.getByRole('heading', { name: 'Médicos' }).waitFor();
      await page.locator('tr.mat-mdc-row', { hasText: 'Valdivia' }).first().waitFor();
      await shot(page, '13_medicos_listado');
    }, page);
    await step('CUS-02 Medicos: validacion en formulario (CMP invalido)', async () => {
      await page.getByRole('button', { name: 'Nuevo médico' }).click();
      const dlg = page.getByRole('dialog');
      await dlg.getByLabel('CMP').fill('12ab');
      await dlg.getByRole('button', { name: 'Guardar' }).click();
      await dlg.getByText('Formato no válido').waitFor();
      await dlg.getByText('Este campo es obligatorio').first().waitFor();
      await shot(page, '14_medico_validacion_error');
    }, page);
    await step('CUS-02 Medicos: crear', async () => {
      const dlg = page.getByRole('dialog');
      await dlg.getByLabel('CMP').fill(cmp);
      await dlg.getByLabel('Nombres').fill('Gabriela');
      await dlg.getByLabel('Apellidos').fill('Mendoza ' + SUF);
      await pick(page, dlg, 'Especialidad', 'Pediatría');
      await pick(page, dlg, 'Centro', /.+/);
      await shot(page, '15_medico_formulario_completo');
      await dlg.getByRole('button', { name: 'Guardar' }).click();
      await snack(page, 'Médico guardado');
      await page.locator('tr.mat-mdc-row', { hasText: 'Mendoza ' + SUF }).waitFor();
      await shot(page, '16_medico_creado');
    }, page);
    await step('CUS-02 Medicos: CMP duplicado rechazado (409 mostrado al usuario)', async () => {
      await page.getByRole('button', { name: 'Nuevo médico' }).click();
      const dlg = page.getByRole('dialog');
      await dlg.getByLabel('CMP').fill(cmp);
      await dlg.getByLabel('Nombres').fill('Otro');
      await dlg.getByLabel('Apellidos').fill('Duplicado');
      await pick(page, dlg, 'Especialidad', 'Pediatría');
      await pick(page, dlg, 'Centro', /.+/);
      await dlg.getByRole('button', { name: 'Guardar' }).click();
      await page.locator('.mat-mdc-snack-bar-container.snack-error').first().waitFor();
      await shot(page, '17_medico_cmp_duplicado_error');
      await dlg.getByRole('button', { name: 'Cancelar' }).click();
    }, page);
    await step('CUS-02 Medicos: desactivar medico creado', async () => {
      const row = page.locator('tr.mat-mdc-row', { hasText: 'Mendoza ' + SUF });
      await row.getByRole('button', { name: 'Desactivar' }).click();
      await page.getByRole('dialog').getByRole('button', { name: 'Desactivar' }).click();
      await snack(page, 'Médico desactivado');
    }, page);
    await ctx.close();
  }

  // ---------- CUS-03 agenda (programador) ----------
  {
    const { ctx, page } = await newSession('programador01');
    await loginOk(page, 'programador01');
    await nav(page, 'Agendas');
    await page.getByRole('heading', { name: 'Agendas médicas' }).waitFor();
    await step('CUS-03 Agenda: listado de agendas', async () => {
      await page.locator('tr.mat-mdc-row').first().waitFor();
      await shot(page, '18_agendas_listado_programador');
    }, page);
    await step('CUS-03 Agenda: validacion (fecha pasada y campos vacios)', async () => {
      await page.getByRole('button', { name: 'Nueva agenda' }).click();
      const dlg = page.getByRole('dialog');
      await dlg.getByLabel('Fecha').fill('2020-01-01');
      await dlg.getByRole('button', { name: 'Crear agenda' }).click();
      await dlg.getByText('La fecha no puede ser anterior a hoy').waitFor();
      await shot(page, '19_agenda_validacion_error');
      await dlg.getByRole('button', { name: 'Cancelar' }).click();
      await dlg.waitFor({ state: 'detached' });
    }, page);

    for (const [esp, ape] of Object.entries(ESP)) {
      await step(`CUS-03 Agenda: crear y publicar agenda de ${esp}`, async () => {
        let ok = false;
        for (let i = 0; i < 8 && !ok; i++) {
          const fecha = addDays(rnd(6, 60));
          const turno = i % 2 === 0 ? 'Mañana' : 'Tarde';
          await page.getByRole('button', { name: 'Nueva agenda' }).click();
          const dlg = page.getByRole('dialog');
          await pick(page, dlg, 'Médico', ape);
          // wait consultorios loaded
          await combo(dlg, 'Consultorio').click({ force: true });
          await page.getByRole('option').first().waitFor();
          await page.getByRole('option').first().click();
          await page.locator('mat-option').first().waitFor({ state: 'detached' });
          await dlg.getByLabel('Fecha').fill(fecha);
          await pick(page, dlg, 'Turno', turno);
          await dlg.getByLabel('Hora inicio').fill(turno === 'Mañana' ? '08:00' : '14:00');
          await dlg.getByLabel('Hora fin').fill(turno === 'Mañana' ? '10:00' : '16:00');
          if (esp === 'Medicina General' && i === 0) await shot(page, '20_agenda_formulario');
          await dlg.getByRole('button', { name: 'Crear agenda' }).click();
          const res = await Promise.race([
            page.locator('.mat-mdc-snack-bar-container', { hasText: 'Agenda creada' }).waitFor().then(() => 'ok'),
            page.locator('.mat-mdc-snack-bar-container.snack-error').waitFor().then(() => 'err'),
          ]);
          if (res === 'ok') { ok = true; agendaFecha[esp] = fecha; }
          else { await dlg.getByRole('button', { name: 'Cancelar' }).click(); await dlg.waitFor({ state: 'detached' }); await sleep(500); }
        }
        assert(ok, 'could not create agenda');
        const row = page.locator('tr.mat-mdc-row', { hasText: dmy(agendaFecha[esp]) }).filter({ hasText: ape });
        await row.first().waitFor();
        if (esp === 'Medicina General') await shot(page, '21_agenda_creada_programada');
        await row.first().getByRole('button', { name: 'Publicar' }).click();
        await snack(page, 'Agenda publicada');
        await row.first().getByText('PUBLICADA').waitFor();
        if (esp === 'Medicina General') await shot(page, '22_agenda_publicada');
      }, page);
    }
    await ctx.close();
  }

  // ---------- CUS-13 cupo adicional (jefe) ----------
  {
    const { ctx, page } = await newSession('jefe01');
    await loginOk(page, 'jefe01');
    await step('CUS-13 Cupo adicional: jefe de servicio agrega cupo', async () => {
      const f = agendaFecha['Traumatología'];
      assert(f, 'no agenda date');
      await nav(page, 'Agendas');
      await page.getByRole('heading', { name: 'Agendas médicas' }).waitFor();
      await page.getByLabel('Desde').fill(f);
      await page.getByLabel('Hasta').fill(f);
      await page.getByRole('button', { name: 'Filtrar' }).click();
      const row = page.locator('tr.mat-mdc-row', { hasText: 'Huaringa' });
      await row.first().waitFor();
      assert(await page.getByRole('button', { name: 'Publicar' }).count() === 0, 'jefe should not see Publicar');
      await shot(page, '23_agendas_jefe_con_cupo_adicional_boton');
      await row.first().getByRole('button', { name: '+ Cupo adicional' }).click();
      const dlg = page.getByRole('dialog');
      await dlg.getByLabel('Hora inicio').fill('10:00');
      await dlg.getByLabel('Hora fin').fill('10:20');
      await shot(page, '24_cupo_adicional_formulario');
      await dlg.getByRole('button', { name: 'Agregar cupo' }).click();
      await snack(page, 'Cupo adicional creado');
      await row.first().getByText('/ 7').waitFor();
      await shot(page, '25_cupo_adicional_creado');
    }, page);
    await ctx.close();
  }

  // ---------- CUS-04 acreditación (admision) ----------
  const adm = await newSession('admision01');
  {
    const page = adm.page;
    await loginOk(page, 'admision01');
    await nav(page, 'Verificar acreditación');
    await step('CUS-04 Acreditacion: documento VIGENTE (40125987)', async () => {
      await page.getByLabel('N.° de documento').fill('40125987');
      await page.getByRole('button', { name: 'Verificar' }).click();
      await page.getByText('El asegurado puede registrar citas').waitFor();
      await shot(page, '26_acreditacion_vigente');
    }, page);
    await step('CUS-04 Acreditacion: documento NO_VIGENTE (43698521)', async () => {
      await page.getByLabel('N.° de documento').fill('43698521');
      await page.getByRole('button', { name: 'Verificar' }).click();
      await page.getByText('El asegurado NO puede registrar citas').waitFor();
      await shot(page, '27_acreditacion_no_vigente');
    }, page);
    await step('CUS-04 Acreditacion: documento inexistente (404)', async () => {
      await page.getByLabel('N.° de documento').fill('99999999');
      await page.getByRole('button', { name: 'Verificar' }).click();
      await page.getByText('No se encontró un asegurado con ese documento').waitFor();
      await shot(page, '28_acreditacion_no_encontrado');
    }, page);
    await step('CUS-04 Acreditacion: formato invalido', async () => {
      await page.getByLabel('N.° de documento').fill('12');
      await page.getByRole('button', { name: 'Verificar' }).click();
      await page.getByText(/Ingrese un DNI/).waitFor();
    }, page);

    // registrar: NO_VIGENTE blocked
    await step('CUS-05/06 Registrar cita: asegurado NO_VIGENTE bloquea el flujo', async () => {
      await page.goto(BASE + '/citas/nueva');
      await page.getByLabel('N.° de documento').fill('43698521');
      await page.getByRole('button', { name: 'Verificar acreditación' }).click();
      await page.getByText('La acreditación no está vigente').waitFor();
      assert(await page.locator('button:visible', { hasText: 'Siguiente' }).isDisabled(), 'Siguiente should be disabled');
      await shot(page, '29_registrar_cita_no_vigente_bloqueado');
    }, page);
  }

  async function registrarCita(page, { doc, esp, fecha, prefix, canal }) {
    await page.goto(BASE + '/citas/nueva');
    await page.getByRole('heading', { name: 'Registrar cita' }).waitFor();
    await page.getByLabel('N.° de documento').fill(doc);
    await shot(page, `${prefix}_paso1_documento`);
    await page.getByRole('button', { name: 'Verificar acreditación' }).click();
    // paso 2 auto-avanza
    await combo(page, 'Especialidad').waitFor();
    await page.locator('.mat-step-header').first().click();
    await page.locator('.aviso.ok').waitFor();
    await shot(page, `${prefix}_paso1b_acreditacion_vigente`);
    await page.locator('button:visible', { hasText: 'Siguiente' }).click();
    await combo(page, 'Especialidad').waitFor();
    await pick(page, page, 'Especialidad', esp);
    await page.getByLabel('Fecha (opcional)').fill(fecha);
    await shot(page, `${prefix}_paso2_especialidad_fecha`);
    await page.getByRole('button', { name: 'Buscar disponibilidad' }).click();
    await page.locator('button.cupo').first().waitFor();
    await page.locator('button.cupo').first().click();
    await shot(page, `${prefix}_paso3_cupos`);
    await page.locator('button:visible', { hasText: 'Siguiente' }).click();
    await page.getByRole('button', { name: 'Confirmar cita' }).waitFor();
    if (canal) await pick(page, page, 'Canal', canal);
    await page.getByLabel('Observación (opcional)').fill('Control de rutina - prueba UI');
    await shot(page, `${prefix}_paso4_confirmar`);
    await page.getByRole('button', { name: 'Confirmar cita' }).click();
    await snack(page, 'Cita registrada correctamente');
    await page.locator('app-constancia').waitFor();
    const txt = await page.locator('app-constancia').innerText();
    const m = txt.match(/CIT-\d{6}-\d{4}/);
    assert(m, 'no codigo in constancia');
    await shot(page, `${prefix}_constancia`);
    return m[0];
  }

  // ---------- CUS-05/06/07 admision ----------
  await step('CUS-05/06/07 Registrar cita (ADMISION, 40125987, Traumatologia) hasta constancia', async () => {
    state.codA = await registrarCita(adm.page, { doc: '40125987', esp: 'Traumatología', fecha: agendaFecha['Traumatología'], prefix: '30_admision', canal: 'Telefónico' });
    const t = await adm.page.locator('app-constancia').innerText();
    assert(t.includes('Traumatología') && t.includes('Huaringa') && t.includes(dmy(agendaFecha['Traumatología'])), 'constancia data mismatch');
  }, adm.page);

  // cita para atención (Medicina General, 40125987)
  await step('CUS-12 (preparacion) registrar cita de Medicina General para 40125987', async () => {
    state.codMG = await registrarCita(adm.page, { doc: '40125987', esp: 'Medicina General', fecha: agendaFecha['Medicina General'], prefix: '31_admision_mg', canal: 'Presencial' });
  }, adm.page);

  // ---------- CUS-08/09/11 desde la lista ----------
  await step('CUS-07 Citas: lista filtrada por documento muestra la cita', async () => {
    const page = adm.page;
    await page.goto(BASE + '/citas');
    await page.getByLabel('N.° documento').fill('40125987');
    await page.getByRole('button', { name: 'Filtrar' }).click();
    await page.locator('app-cita-card', { hasText: state.codA }).waitFor();
    await shot(page, '35_citas_lista_admision');
  }, adm.page);
  await step('CUS-07/11 Detalle de cita con constancia y notificaciones', async () => {
    const page = adm.page;
    await page.locator('app-cita-card', { hasText: state.codA }).getByRole('button', { name: 'Detalle' }).click();
    await page.waitForURL(/\/citas\/\d+$/);
    await page.locator('app-constancia').waitFor();
    await page.getByText('CONFIRMACION').first().waitFor();
    await shot(page, '36_cita_detalle_constancia_notificaciones');
  }, adm.page);
  await step('CUS-08 Reprogramar cita desde el detalle', async () => {
    const page = adm.page;
    await page.getByRole('button', { name: 'Reprogramar' }).click();
    const dlg = page.getByRole('dialog');
    await dlg.getByLabel('Buscar desde fecha').fill(agendaFecha['Traumatología']);
    await combo(dlg, 'Nuevo cupo').click({ force: true });
    await page.getByRole('option').first().waitFor();
    await shot(page, '37_reprogramar_cupos');
    await page.getByRole('option').first().click();
    await page.locator('mat-option').first().waitFor({ state: 'detached' });
    await dlg.getByLabel('Motivo').fill('El paciente solicita otro horario por motivos laborales');
    await shot(page, '38_reprogramar_formulario');
    await dlg.getByRole('button', { name: 'Reprogramar' }).click();
    await snack(page, 'Cita reprogramada');
    await page.locator('app-cita-card').getByText('REPROGRAMADA').first().waitFor();
    await shot(page, '39_cita_reprogramada');
  }, adm.page);
  await step('CUS-11 Notificacion de REPROGRAMACION visible en el detalle', async () => {
    await adm.page.getByText('REPROGRAMACION').first().waitFor();
    await shot(adm.page, '40_notificacion_reprogramacion');
  }, adm.page);
  await step('CUS-09 Anular: validacion de motivo corto', async () => {
    const page = adm.page;
    await page.getByRole('button', { name: 'Anular' }).click();
    const dlg = page.getByRole('dialog');
    await dlg.getByLabel('Motivo de anulación').fill('corto');
    await dlg.getByRole('button', { name: 'Anular cita' }).click();
    await dlg.getByText(/Mínimo 10/).first().waitFor();
    await shot(page, '41_anular_validacion_motivo');
  }, adm.page);
  await step('CUS-09 Anular cita con motivo valido', async () => {
    const page = adm.page;
    const dlg = page.getByRole('dialog');
    await dlg.getByLabel('Motivo de anulación').fill('El paciente no podra asistir por viaje');
    await shot(page, '42_anular_dialogo');
    await dlg.getByRole('button', { name: 'Anular cita' }).click();
    await snack(page, 'Cita anulada');
    await page.locator('app-cita-card').getByText('ANULADA').first().waitFor();
    await page.getByText('ANULACION').first().waitFor();
    await shot(page, '43_cita_anulada');
  }, adm.page);
  await step('CUS-09 Citas anuladas no ofrecen Reprogramar/Anular', async () => {
    assert(await adm.page.getByRole('button', { name: 'Anular' }).count() === 0, 'anular visible on annulled');
  }, adm.page);

  // ---------- CUS-05/06/07 asegurado ----------
  const aseg = await newSession('asegurado01');
  await loginOk(aseg.page, 'asegurado01');
  await step('CUS-05/06/07 Registrar cita (ASEGURADO, Cardiologia, canal WEB) hasta constancia', async () => {
    const page = aseg.page;
    await nav(page, 'Registrar cita');
    await page.getByRole('heading', { name: 'Registrar cita' }).waitFor();
    await page.getByLabel('N.° de documento').fill('45871236');
    await page.getByRole('button', { name: 'Verificar acreditación' }).click();
    await combo(page, 'Especialidad').waitFor();
    await pick(page, page, 'Especialidad', 'Cardiología');
    await page.getByLabel('Fecha (opcional)').fill(agendaFecha['Cardiología']);
    await page.getByRole('button', { name: 'Buscar disponibilidad' }).click();
    await page.locator('button.cupo').first().waitFor();
    await page.locator('button.cupo').first().click();
    await shot(page, '50_asegurado_paso3_cupos');
    await page.locator('button:visible', { hasText: 'Siguiente' }).click();
    await page.getByRole('button', { name: 'Confirmar cita' }).click();
    await snack(page, 'Cita registrada correctamente');
    await page.locator('app-constancia').waitFor();
    const t = await page.locator('app-constancia').innerText();
    state.codS = t.match(/CIT-\d{6}-\d{4}/)[0];
    assert(t.includes('Cardiología'), 'constancia especialidad');
    await shot(page, '51_asegurado_constancia');
  }, aseg.page);
  await step('CUS-07 Mis citas (ASEGURADO) lista solo citas propias', async () => {
    const page = aseg.page;
    await page.getByRole('button', { name: 'Ir a citas' }).click();
    await page.getByRole('heading', { name: 'Mis citas' }).waitFor();
    await page.locator('app-cita-card', { hasText: state.codS }).waitFor();
    const docs = await page.locator('app-cita-card').allInnerTexts();
    assert(docs.every((d) => d.includes('45871236')), 'foreign cita visible');
    await shot(page, '52_asegurado_mis_citas');
  }, aseg.page);
  await step('CUS-11 Notificaciones del asegurado', async () => {
    const page = aseg.page;
    await nav(page, 'Notificaciones');
    await page.locator('article.notif').first().waitFor();
    await page.getByText(state.codS).first().waitFor();
    await shot(page, '53_notificaciones_asegurado');
  }, aseg.page);

  // ---------- CUS-10 lista de espera ----------
  await step('CUS-10 Lista de espera: validacion', async () => {
    const page = aseg.page;
    await nav(page, 'Lista de espera');
    await page.getByRole('heading', { name: 'Lista de espera' }).waitFor();
    await page.getByLabel('N.° documento').fill('');
    await page.getByRole('button', { name: 'Registrar' }).click();
    await page.getByText('Este campo es obligatorio').first().waitFor();
  }, aseg.page);
  await step('CUS-10 Lista de espera: registrar solicitud (Pediatria)', async () => {
    const page = adm.page;
    await page.goto(BASE + '/lista-espera');
    // cancelar pendientes previas de este documento en Pediatria para poder re-ejecutar
    await page.locator('mat-select').first().waitFor();
    await page.getByLabel('N.° documento').fill('40125987');
    await pick(page, page, 'Especialidad', 'Pediatría');
    await pick(page, page, 'Prioridad', '2 · Alta');
    await shot(page, '54_lista_espera_formulario');
    await page.getByRole('button', { name: 'Registrar' }).click();
    const res = await Promise.race([
      page.locator('tr.mat-mdc-row', { hasText: 'Pediatría' }).first().waitFor().then(() => 'ok'),
      page.locator('.mat-mdc-snack-bar-container.snack-error').waitFor().then(() => 'err'),
    ]);
    assert(res === 'ok', 'registro lista espera error');
    await shot(page, '55_lista_espera_registrada');
  }, adm.page);
  await step('CUS-10 Lista de espera: cancelar solicitud', async () => {
    const page = adm.page;
    const row = page.locator('tr.mat-mdc-row', { hasText: 'Pediatría' }).filter({ hasText: '40125987' }).filter({ hasText: 'PENDIENTE' }).first();
    await row.getByRole('button', { name: 'Cancelar' }).click();
    await shot(page, '56a_lista_espera_confirmar_cancelacion');
    await page.getByRole('dialog').getByRole('button', { name: 'Cancelar solicitud' }).click();
    await page.locator('tr.mat-mdc-row', { hasText: 'Pediatría' }).filter({ hasText: 'CANCELADA' }).first().waitFor();
    await shot(page, '56_lista_espera_cancelada');
  }, adm.page);
  await step('CUS-10 Lista de espera: ASEGURADO registra su propia solicitud', async () => {
    const page = aseg.page;
    const previa = page.locator('tr.mat-mdc-row', { hasText: 'Pediatría' }).filter({ hasText: '45871236' }).filter({ hasText: 'PENDIENTE' });
    while (await previa.count()) {
      await previa.first().getByRole('button', { name: 'Cancelar' }).click();
      await page.getByRole('dialog').getByRole('button', { name: 'Cancelar solicitud' }).click();
      await sleep(900);
    }
    await page.getByLabel('N.° documento').fill('45871236');
    await pick(page, page, 'Especialidad', 'Pediatría');
    await pick(page, page, 'Prioridad', '1 · Normal');
    await page.getByRole('button', { name: 'Registrar' }).click();
    const res = await Promise.race([
      page.locator('tr.mat-mdc-row', { hasText: 'Pediatría' }).filter({ hasText: 'PENDIENTE' }).first().waitFor().then(() => 'ok'),
      page.locator('.mat-mdc-snack-bar-container.snack-error').waitFor().then(() => 'err'),
    ]);
    assert(res === 'ok', 'aseg lista espera error');
    await shot(page, '57_lista_espera_asegurado');
    await page.locator('tr.mat-mdc-row', { hasText: 'Pediatría' }).filter({ hasText: '45871236' }).filter({ hasText: 'PENDIENTE' }).first().getByRole('button', { name: 'Cancelar' }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Cancelar solicitud' }).click();
    await page.locator('tr.mat-mdc-row', { hasText: 'Pediatría' }).filter({ hasText: '45871236' }).filter({ hasText: 'CANCELADA' }).first().waitFor();
  }, aseg.page);

  // ---------- CUS-15 reclamos ----------
  const recTxt = `Demora excesiva en la atencion en ventanilla ${SUF}`;
  await step('CUS-15 Reclamo: validacion de descripcion corta', async () => {
    const page = aseg.page;
    await nav(page, 'Reclamos');
    await page.getByRole('heading', { name: 'Reclamos', exact: true }).waitFor();
    await page.getByLabel('N.° documento').fill('45871236');
    await page.getByLabel('Descripción').fill('corto');
    await page.getByRole('button', { name: 'Registrar reclamo' }).click();
    await page.getByText('Mínimo 10 caracteres').first().waitFor();
    await shot(page, '60_reclamo_validacion');
  }, aseg.page);
  await step('CUS-15 Reclamo: ASEGURADO crea reclamo', async () => {
    const page = aseg.page;
    await page.getByLabel('Descripción').fill(recTxt);
    await page.getByRole('button', { name: 'Registrar reclamo' }).click();
    await page.locator('article.rec', { hasText: recTxt }).waitFor();
    await shot(page, '61_reclamo_creado_asegurado');
  }, aseg.page);
  await step('CUS-15 Reclamo: ADMISION responde', async () => {
    const page = adm.page;
    await page.goto(BASE + '/reclamos');
    const art = page.locator('article.rec', { hasText: recTxt });
    await art.waitFor();
    await shot(page, '62_reclamos_admision_pendiente');
    await art.getByRole('button', { name: 'Responder' }).click();
    const dlg = page.getByRole('dialog');
    await pick(page, dlg, 'Estado', 'Resuelto');
    await dlg.getByLabel('Respuesta').fill('Lamentamos el inconveniente. Se reforzo el personal de ventanilla en el horario indicado.');
    await shot(page, '63_reclamo_responder_dialogo');
    await dlg.getByRole('button', { name: 'Enviar' }).click();
    await page.locator('article.rec', { hasText: recTxt }).getByText('Respuesta:').waitFor();
    await shot(page, '64_reclamo_respondido');
  }, adm.page);
  await step('CUS-15 Reclamo: ASEGURADO ve la respuesta', async () => {
    const page = aseg.page;
    await page.goto(BASE + '/reclamos');
    await page.locator('article.rec', { hasText: recTxt }).getByText('Respuesta:').waitFor();
  }, aseg.page);

  // asegurado anula su cita (limpieza + CUS-09 como asegurado)
  await step('CUS-09 ASEGURADO anula su propia cita', async () => {
    const page = aseg.page;
    await page.goto(BASE + '/citas');
    const card = page.locator('app-cita-card', { hasText: state.codS });
    await card.getByRole('button', { name: 'Anular' }).click();
    await page.getByRole('dialog').getByLabel('Motivo de anulación').fill('Cambio de planes, reservare mas adelante');
    await page.getByRole('dialog').getByRole('button', { name: 'Anular cita' }).click();
    await snack(page, 'Cita anulada');
    await page.locator('app-cita-card', { hasText: state.codS }).getByText('ANULADA').waitFor();
    await shot(page, '65_asegurado_cita_anulada');
  }, aseg.page);

  // ---------- CUS-12 atención ----------
  {
    const { ctx, page } = await newSession('medico01');
    await loginOk(page, 'medico01');
    await step('CUS-12 Atencion: medico ve citas pendientes de la fecha', async () => {
      await nav(page, 'Atención');
      await page.getByRole('heading', { name: 'Atención médica' }).waitFor();
      await page.getByLabel('Fecha').fill(agendaFecha['Medicina General']);
      await page.locator('article.fila', { hasText: 'Quispe' }).first().waitFor().catch(() => {});
      await page.locator('article.fila').first().waitFor();
      await shot(page, '70_atencion_pendientes');
    }, page);
    await step('CUS-12 Atencion: validacion CIE-10 invalido', async () => {
      await page.locator('article.fila').first().getByRole('button', { name: 'Registrar atención' }).click();
      const dlg = page.getByRole('dialog');
      await dlg.getByLabel('Diagnóstico CIE-10').fill('ZZ');
      await dlg.getByRole('button', { name: 'Registrar' }).click();
      await dlg.getByText(/CIE-10 no válido/).waitFor();
      await shot(page, '71_atencion_validacion_cie10');
    }, page);
    await step('CUS-12 Atencion: registrar atencion (asistio, CIE-10 J00)', async () => {
      const dlg = page.getByRole('dialog');
      await dlg.getByLabel('Diagnóstico CIE-10').fill('J00');
      await dlg.getByLabel('Observación').fill('Rinofaringitis aguda. Reposo e hidratacion.');
      await shot(page, '72_atencion_formulario');
      await dlg.getByRole('button', { name: 'Registrar' }).click();
      await page.locator('.mat-mdc-snack-bar-container').first().waitFor();
      await shot(page, '73_atencion_registrada');
      await page.locator('article.fila').first().waitFor({ state: 'detached' }).catch(() => {});
    }, page);
    await ctx.close();
  }
  await step('CUS-12 Cita queda ATENDIDA (admision verifica en lista)', async () => {
    const page = adm.page;
    await page.goto(BASE + '/citas');
    await page.getByLabel('N.° documento').fill('40125987');
    await pick(page, page, 'Estado', 'ATENDIDA');
    await page.getByRole('button', { name: 'Filtrar' }).click();
    await page.locator('app-cita-card', { hasText: state.codMG }).getByText('ATENDIDA').waitFor();
    await shot(page, '74_cita_atendida');
  }, adm.page);
  await adm.ctx.close();
  await aseg.ctx.close();

  // ---------- CUS-14 reportes ----------
  {
    const { ctx, page } = await newSession('jefe01');
    await loginOk(page, 'jefe01');
    await step('CUS-14 Reportes: indicadores y graficos (jefe)', async () => {
      await nav(page, 'Reportes');
      await page.getByRole('heading', { name: 'Reportes' }).waitFor();
      await page.getByLabel('Desde').fill('2026-01-01');
      await page.getByLabel('Hasta').fill('2027-12-31');
      await page.getByRole('button', { name: 'Generar' }).click();
      await page.getByText('Total de citas').waitFor();
      await page.getByText('Citas por estado').waitFor();
      await page.getByText('Por especialidad').waitFor();
      const total = Number((await page.locator('.kpi', { hasText: 'Total de citas' }).locator('strong').innerText()).trim());
      assert(total > 0, 'total citas should be > 0');
      await shot(page, '80_reportes_jefe');
    }, page);
    await ctx.close();
  }

  // ---------- Swagger ----------
  {
    const { ctx, page } = await newSession('swagger');
    await step('API Swagger UI: documentacion visible', async () => {
      await page.goto(API + '/swagger-ui.html');
      await page.locator('.swagger-ui .opblock-tag').first().waitFor();
      await page.waitForTimeout(800);
      await page.screenshot({ path: path.join(EVI_API, 'swagger_ui.png') });
    }, page);
    await step('API Swagger UI: ejecutar POST /api/auth/login', async () => {
      const sum = page.locator('.opblock-summary', { has: page.locator('[data-path="/api/auth/login"]') }).first();
      await sum.scrollIntoViewIfNeeded();
      await sum.click();
      const block = page.locator('.opblock.is-open', { has: page.locator('[data-path="/api/auth/login"]') }).first();
      await block.getByRole('button', { name: 'Try it out' }).click();
      const ta = block.locator('textarea.body-param__text');
      await ta.fill(JSON.stringify({ username: 'jefe01', password: PASS_ }, null, 2));
      await block.getByRole('button', { name: 'Execute' }).click();
      await block.locator('.live-responses-table .response-col_status', { hasText: '200' }).waitFor();
      await block.locator('.live-responses-table').scrollIntoViewIfNeeded();
      await page.waitForTimeout(500);
      await page.screenshot({ path: path.join(EVI_API, 'swagger_login_response.png') });
      const body = await block.locator('.live-responses-table .microlight').first().innerText();
      state.swToken = body.match(/eyJ[\w-]+\.[\w-]+\.[\w-]+/)[0];
    }, page);
    await step('API Swagger UI: Authorize con JWT y ejecutar GET /api/especialidades', async () => {
      assert(state.swToken, 'no token');
      await page.reload();
      await page.locator('.swagger-ui .opblock-tag').first().waitFor();
      await page.locator('button.authorize').first().click();
      const modal = page.locator('.modal-ux');
      await modal.locator('input[type=text], input[type=password]').first().fill(state.swToken);
      await modal.getByRole('button',{name:'Apply credentials'}).click();
      await modal.getByRole('button', { name: 'Close' }).click();
      const sum = page.locator('.opblock-summary', { has: page.locator('[data-path="/api/reportes/resumen"]') }).first();
      await sum.scrollIntoViewIfNeeded();
      await sum.click();
      const block = page.locator('.opblock.is-open', { has: page.locator('[data-path="/api/reportes/resumen"]') }).first();
      await block.getByRole('button', { name: 'Try it out' }).click();
      await block.getByRole('button', { name: 'Execute' }).click();
      await block.locator('.live-responses-table .response-col_status', { hasText: '200' }).waitFor();
      await block.locator('.live-responses-table').scrollIntoViewIfNeeded();
      await page.waitForTimeout(500);
      await page.screenshot({ path: path.join(EVI_API, 'swagger_authorized_request.png') });
    }, page);
    await ctx.close();
  }

  // ---------- console errors ----------
  const unexpected = consoleErrors.filter((c) => !/Failed to load resource/.test(c.text));
  const http4xx = consoleErrors.length - unexpected.length;
  results.push(unexpected.length === 0
    ? { name: 'Consola del navegador sin errores de JavaScript inesperados', ok: true, ms: 0 }
    : { name: 'Consola del navegador sin errores de JavaScript inesperados', ok: false, ms: 0, msg: unexpected.slice(0, 5).map((u) => `[${u.user}] ${u.text}`).join(' || ') });
  console.log(unexpected.length === 0 ? 'PASS console' : 'FAIL console ' + JSON.stringify(unexpected.slice(0, 5)));

  const pass = results.filter((r) => r.ok).length;
  const lines = [
    'Resultado de pruebas E2E de interfaz (Playwright + Chrome, 1366x768)',
    `Fecha: ${new Date().toISOString()}   Sufijo de datos: ${SUF}`,
    `Frontend: ${BASE}   Backend: ${API}`,
    '-'.repeat(90),
    ...results.map((r, i) => `${String(i + 1).padStart(2, '0')}. [${r.ok ? 'PASS' : 'FAIL'}] ${r.name}${r.ok ? '' : '  -> ' + r.msg}`),
    '-'.repeat(90),
    `TOTAL: ${results.length}   PASS: ${pass}   FAIL: ${results.length - pass}`,
    `Respuestas HTTP 4xx registradas en consola por flujos negativos esperados: ${http4xx}`,
    `Citas creadas: ${state.codA || '-'} (anulada), ${state.codMG || '-'} (atendida), ${state.codS || '-'} (anulada)`,
  ];
  fs.writeFileSync(path.join(EVI, 'resultado_e2e_ui.txt'), lines.join('\n') + '\n');
  console.log(lines.slice(-4).join('\n'));
  await browser.close();
})().catch((e) => { console.error('FATAL', e); process.exit(1); });
