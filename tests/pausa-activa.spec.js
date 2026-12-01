import { expect, chromium } from '@playwright/test';
import { test, serveBuiltFiles } from './site-fixture.js';
import { readFile } from 'node:fs/promises';
import { dayKey } from '../src/domain/time.js';
import { CHECKPOINT_KEY, JOURNAL_KEY } from '../src/domain/storage.js';
import { routinePhases } from '../src/domain/routines.js';

const morning = new Date(2026, 11, 1, 9);
const localUrl = 'http://127.0.0.1:5173';

async function login(page, password = 'Pausa2026') {
  await page.getByLabel('Usuario').fill('demo');
  await page.getByLabel('Contraseña').fill(password);
  await page.getByRole('button', { name: 'Iniciar sesión' }).click();
}

async function open(page, time = morning) {
  await page.clock.install({ time });
  await page.goto('/');
  await login(page);
  await expect(
    page.getByRole('heading', { name: 'Tu día, con más pausas.' }),
  ).toBeVisible();
}

function navigate(page, name) {
  if (name === 'Mi perfil')
    return page.getByRole('link', { name, exact: true }).click();
  return page
    .getByRole('navigation', { name: 'Menú principal' })
    .getByRole('link', { name, exact: true })
    .click();
}

async function waitForJournal(page) {
  await expect
    .poll(() =>
      page.evaluate((key) => Boolean(localStorage.getItem(key)), JOURNAL_KEY),
    )
    .toBe(true);
}

function readJournal(page) {
  return page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)),
    JOURNAL_KEY,
  );
}

async function finishBySkipping(page, routine = 'full') {
  const next = page.getByRole('button', { name: 'Siguiente fase' });
  for (const _phase of routinePhases[routine]) await next.click();
}

test('inicio y cierre de sesión, perfil, jornada y posposición de 10 minutos', async ({
  page,
}) => {
  await page.clock.install({ time: morning });
  await page.goto('/');
  await login(page, 'incorrecta');
  await expect(page.getByRole('alert')).toHaveText(
    'Usuario o contraseña incorrectos.',
  );
  await login(page);

  await navigate(page, 'Mi perfil');
  await page.getByLabel('Nombre del trabajador').fill('Michael Alberto');
  await page.getByLabel('Tipo de actividad').selectOption('Trabajo remoto');
  await page.getByLabel('Inicio de jornada').fill('08:30');
  await page.getByLabel('Fin de jornada').fill('08:35');
  await page.getByRole('button', { name: 'Guardar y continuar' }).click();
  await expect(page.getByRole('alert')).toContainText('al menos 10 minutos');
  await page.getByLabel('Fin de jornada').fill('17:00');
  await page.getByRole('button', { name: 'Guardar y continuar' }).click();

  await navigate(page, 'Mi jornada');
  await page.getByLabel('Recordatorio visual cada 20 minutos').uncheck();
  await page.getByRole('button', { name: 'Guardar mi jornada' }).click();
  await expect(
    page.getByRole('heading', { name: 'Tu día, con más pausas.' }),
  ).toBeVisible();
  await navigate(page, 'Mi jornada');
  await expect(page.getByText('11:17', { exact: true })).toBeVisible();
  await page
    .getByRole('button', { name: 'Posponer 10 min la pausa de las 11:17' })
    .click();
  await expect(page.getByText('11:27', { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByText('11:27', { exact: true })).toBeVisible();
  await expect(page.getByLabel('Fin de jornada')).toHaveValue('17:00');
  await expect(
    page.getByLabel('Recordatorio visual cada 20 minutos'),
  ).not.toBeChecked();

  await page.getByLabel('Fin de jornada').fill('08:40');
  await page.getByRole('button', { name: 'Guardar mi jornada' }).click();
  await expect(
    page.getByRole('heading', { name: 'Tu día, con más pausas.' }),
  ).toBeVisible();
  await navigate(page, 'Mi jornada');
  await page
    .getByRole('button', { name: 'Posponer 10 min la pausa de las 08:30' })
    .click();
  await expect(
    page.getByRole('status').filter({ hasText: 'No hay espacio' }),
  ).toBeVisible();

  await page.getByRole('button', { name: 'Cerrar sesión' }).click();
  await expect(
    page.getByRole('button', { name: 'Iniciar sesión' }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole('button', { name: 'Iniciar sesión' }),
  ).toBeVisible();
  await login(page);
  await navigate(page, 'Mi perfil');
  await expect(page.getByLabel('Nombre del trabajador')).toHaveValue(
    'Michael Alberto',
  );
  await expect(page.getByLabel('Tipo de actividad')).toHaveValue(
    'Trabajo remoto',
  );
});

test('todas las fases manuales cuentan, las interrumpidas no y hay un máximo diario de dos', async ({
  page,
}) => {
  await open(page);
  const start = page.getByRole('button', { name: 'Comenzar mi pausa' });
  await start.click();
  await page.getByRole('button', { name: 'Terminar antes' }).click();
  await navigate(page, 'Resultados');
  await expect(page.getByText('0%', { exact: true })).toBeVisible();

  await navigate(page, 'Mi día');
  await start.click();
  await page.clock.runFor(2400);
  await page.getByRole('button', { name: 'Pausar' }).click();
  await finishBySkipping(page);
  await expect(page.getByText('50%', { exact: true })).toBeVisible();
  let saved = await readJournal(page);
  expect(saved.sessions).toHaveLength(1);
  expect(saved.sessions[0].elapsedMs).toBeGreaterThanOrEqual(2400);
  expect(saved.sessions[0].elapsedMs).toBeLessThan(10_000);

  await navigate(page, 'Rutinas');
  await page.getByRole('button', { name: 'Piernas', exact: true }).click();
  await expect(page.locator('.routine-card')).toHaveCount(1);
  await page
    .getByRole('button', { name: 'Iniciar Activa tus piernas' })
    .click();
  await page.getByRole('button', { name: 'Pausar' }).click();
  await finishBySkipping(page, 'legs');
  await expect(page.getByText('100%', { exact: true })).toBeVisible();

  const downloadEvent = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Exportar reporte CSV' }).click();
  const download = await downloadEvent;
  const csv = await readFile(await download.path(), 'utf8');
  expect(download.suggestedFilename()).toBe(
    'pausas_activas_' + dayKey(morning) + '.csv',
  );
  expect(csv).toContain(
    '"Una pausa completa";"' + saved.sessions[0].elapsedMs / 1000 + '"',
  );
  expect(csv).toContain('"Activa tus piernas"');
  expect(csv.split('\r\n')).toHaveLength(3);

  await navigate(page, 'Mi día');
  await expect(start).toBeDisabled();
  await page.getByRole('button', { name: 'Ver recordatorio' }).click();
  await expect(
    page.getByText('Ya completaste las dos pausas activas de hoy.').first(),
  ).toBeVisible();
  await navigate(page, 'Rutinas');
  await expect(
    page.getByRole('button', { name: 'Iniciar Una pausa completa' }),
  ).toBeDisabled();
  saved = await readJournal(page);
  expect(saved.sessions).toHaveLength(2);
});

test('avance automático, recuperación en pausa y duración automática completa', async ({
  page,
}) => {
  await open(page);
  await page.getByRole('button', { name: 'Comenzar mi pausa' }).click();
  await page.clock.runFor(16_500);
  await expect(page.locator('.time-label')).toHaveText(
    'Relaja y vuelve al centro',
  );
  await page.getByLabel('Repetir video cada').selectOption('6');
  await expect.poll(async () => (await readJournal(page)).repeatEvery).toBe(6);
  await page.reload();

  await expect(
    page.getByRole('heading', { name: 'Inclinación lateral del cuello' }),
  ).toBeVisible();
  await expect(page.locator('.time-label')).toHaveText(
    'Relaja y vuelve al centro · En pausa',
  );
  await expect(page.getByLabel('Repetir video cada')).toHaveValue('6');
  const clock = await page.getByLabel('Tiempo de la fase').textContent();
  const saved = await page.evaluate(
    (key) => JSON.parse(sessionStorage.getItem(key)),
    CHECKPOINT_KEY,
  );
  expect(saved.index).toBe(1);
  expect(saved.left).toBeGreaterThan(0);
  expect(saved.left).toBeLessThan(4000);

  await page.clock.runFor(6000);
  await expect(page.getByLabel('Tiempo de la fase')).toHaveText(clock);
  await page.getByRole('button', { name: 'Continuar' }).click();
  await page.clock.runFor(4200);
  await expect(page.locator('.time-label')).toHaveText('Lado derecho');
  await expect(page.locator('.exercise-motion')).toHaveAttribute(
    'style',
    /scaleX\(-1\)/,
  );
  await page.clock.fastForward(300_000);
  await expect(page.getByText('50%', { exact: true })).toBeVisible();
  expect((await readJournal(page)).sessions[0].elapsedMs).toBe(300_000);
});

test('recordatorio visual de 20 minutos y descanso de 20 segundos independiente', async ({
  page,
}) => {
  await open(page);
  await waitForJournal(page);
  await page.getByRole('button', { name: 'Descansar la vista' }).click();
  await expect(page.getByLabel('Tiempo del descanso visual')).toHaveText(
    '00:20',
  );
  await page.getByRole('button', { name: 'Terminar descanso' }).click();
  expect((await readJournal(page)).visuals).toHaveLength(0);

  await page.clock.fastForward(20 * 60_000 + 1500);
  await expect(
    page.getByRole('heading', { name: /Mira más allá/ }),
  ).toBeVisible();
  await expect(
    page.getByText('6 metros (20 pies)', { exact: false }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Pausar' }).click();
  await page.clock.fastForward(20_000);
  expect((await readJournal(page)).visuals).toHaveLength(0);
  await page.getByRole('button', { name: 'Continuar' }).click();
  await page.clock.fastForward(20_500);
  await expect(
    page.getByText('Descanso visual completado y registrado.'),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Ver resultados' }).click();
  await expect(page.getByText('0%', { exact: true })).toBeVisible();
  await expect(
    page.getByRole('row').filter({ hasText: 'Descanso visual' }),
  ).toContainText('00:20');
  const downloadEvent = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Exportar reporte CSV' }).click();
  const csv = await readFile(await (await downloadEvent).path(), 'utf8');
  expect(csv).toContain('"Descanso visual";"20";"Visual"');
});

test('avisa la pausa programada en la aplicación y respeta la posposición', async ({
  page,
}) => {
  await open(page, new Date(2026, 11, 1, 10, 36));
  await waitForJournal(page);
  await page.clock.fastForward(62_000);
  await expect(
    page.getByRole('heading', { name: 'Un momento para moverte.' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Posponer 10 min' }).click();
  await expect(page.getByText('10:47', { exact: true })).toBeVisible();
  await page.clock.fastForward(10 * 60_000);
  await expect(
    page.getByRole('heading', { name: 'Un momento para moverte.' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Empezar mi pausa' }).click();
  await page.clock.fastForward(300_500);
  await expect(page.getByText('50%', { exact: true })).toBeVisible();
  await expect(
    page.getByRole('row').filter({ hasText: 'Una pausa completa' }),
  ).toContainText('Programada');
});

test('anima la pausa recomendada y el ejercicio, con vistas previas estáticas', async ({
  page,
}) => {
  await open(page);
  const hero = page.locator('.hero-art video');
  await expect(page.locator('video')).toHaveCount(1);
  await expect(page.locator('.home-cards .routine-photo')).toHaveCount(3);
  await expect
    .poll(() => hero.evaluate((video) => video.currentTime))
    .toBeGreaterThan(0);
  await navigate(page, 'Rutinas');
  const posters = page.locator('.routine-card img');
  await expect(posters).toHaveCount(6);
  await expect(page.locator('video')).toHaveCount(0);
  for (const poster of await posters.all()) {
    await expect
      .poll(() => poster.evaluate((image) => image.naturalWidth))
      .toBeGreaterThan(0);
  }
  await page
    .getByRole('button', { name: 'Iniciar Una pausa completa' })
    .click();
  const movement = page.locator('.exercise-motion');
  await expect(page.locator('video')).toHaveCount(1);
  await expect
    .poll(() => movement.evaluate((video) => video.currentTime))
    .toBeGreaterThan(0);
  await page.getByLabel('Repetir video cada').selectOption('2');
  await expect
    .poll(() =>
      movement.evaluate((video) =>
        Math.abs(video.playbackRate - video.duration / 2),
      ),
    )
    .toBeLessThan(0.01);
  await page.getByRole('button', { name: 'Siguiente fase' }).click();
  await expect
    .poll(() => movement.evaluate((video) => video.paused))
    .toBe(true);

  const clips = [
    'inclinacion-cuello',
    'giro-cuello',
    'hombro-cruzado',
    'triceps',
    'muneca-palma-abajo',
    'muneca-palma-arriba',
    'apertura-pecho',
    'rodilla-al-pecho',
    'parte-posterior-muslo',
    'caminar',
  ];
  const media = await page.evaluate(
    (names) =>
      Promise.all(
        names.map(
          (name) =>
            new Promise((resolve) => {
              const video = document.createElement('video');
              video.muted = true;
              video.playsInline = true;
              video.onplaying = () => {
                video.pause();
                resolve([video.videoWidth, video.videoHeight, video.duration]);
              };
              video.onerror = () => resolve(null);
              video.src = '/media/' + name + '.mp4';
              void video.play().catch(() => resolve(null));
            }),
        ),
      ),
    clips,
  );
  expect(media).toHaveLength(10);
  for (const entry of media) {
    expect(entry).not.toBeNull();
    expect(entry[0]).toBeGreaterThan(0);
    expect(entry[1]).toBeGreaterThan(0);
    expect(entry[2]).toBeGreaterThan(0);
  }
});

test('seis pantallas accesibles en móvil sin desbordamiento horizontal', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await open(page);
  const mobile = page.getByRole('navigation', { name: 'Navegación móvil' });
  for (const [link, title] of [
    ['Rutinas', 'Una pausa para cada zona.'],
    ['Mi jornada', 'Tu jornada, a tu ritmo.'],
    ['Resultados', 'Así va tu día.'],
    ['Ergonomía', 'Tu espacio también cuenta.'],
    ['Mi perfil', 'Tu pausa empieza aquí.'],
    ['Mi día', 'Tu día, con más pausas.'],
  ]) {
    const source = link === 'Mi perfil' ? page : mobile;
    await source.getByRole('link', { name: link, exact: true }).click();
    await expect(page.getByRole('heading', { name: title })).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(320);
  }
  await page.getByRole('button', { name: 'Comenzar mi pausa' }).click();
  await expect(
    page.getByRole('button', { name: 'Siguiente fase' }),
  ).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
});

test('la configuración y el historial persisten al cerrar el navegador y excluyen registros antiguos de prueba', async ({}, info) => {
  const directory = info.outputPath('edge-profile');
  let context = await chromium.launchPersistentContext(directory, {
    channel: 'msedge',
  });
  try {
    await serveBuiltFiles(context);
    let page = context.pages()[0];
    await page.clock.install({ time: morning });
    await page.goto(localUrl);
    await page.evaluate(
      (day) =>
        localStorage.setItem(
          'pausa_activa_office_v3_20261109',
          JSON.stringify({
            profile: {
              name: 'Michael',
              activeReminder: false,
              eyeReminder: false,
            },
            sessions: [
              { day, time: '08:21', rid: 'full', duration: 100, test: true },
              { day: '2026-11-30', time: '09:10', rid: 'legs', duration: 42 },
            ],
            visuals: [{ day, time: '08:22', test: true }],
          }),
        ),
      dayKey(morning),
    );
    await page.reload();
    await login(page);
    await navigate(page, 'Mi perfil');
    await expect(page.getByLabel('Nombre del trabajador')).toHaveValue(
      'Michael',
    );
    await page.getByLabel('Nombre del trabajador').fill('Michael Alberto');
    await page.getByRole('button', { name: 'Guardar y continuar' }).click();
    await expect(
      page.getByRole('heading', { name: 'Tu día, con más pausas.' }),
    ).toBeVisible();
    await page.getByRole('button', { name: 'Comenzar mi pausa' }).click();
    await page.clock.fastForward(300_500);
    await expect(page.getByText('50%', { exact: true })).toBeVisible();
    await context.close();

    context = await chromium.launchPersistentContext(directory, {
      channel: 'msedge',
    });
    await serveBuiltFiles(context);
    page = context.pages()[0];
    await page.clock.install({ time: morning });
    await page.goto(localUrl);
    await login(page);
    await navigate(page, 'Mi perfil');
    await expect(page.getByLabel('Nombre del trabajador')).toHaveValue(
      'Michael Alberto',
    );
    await navigate(page, 'Mi jornada');
    await expect(
      page.getByLabel('Recordatorios de pausas activas'),
    ).not.toBeChecked();
    await navigate(page, 'Resultados');
    await expect(page.getByText('50%', { exact: true })).toBeVisible();
    await expect(page.locator('tbody tr')).toHaveCount(1);
    await page.getByLabel('Período del historial').selectOption('all');
    await expect(page.locator('tbody tr')).toHaveCount(2);
    const downloadEvent = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Exportar reporte CSV' }).click();
    const csv = await readFile(await (await downloadEvent).path(), 'utf8');
    expect(csv).not.toContain('08:21');
    expect(csv).not.toContain('08:22');
    expect(csv).toContain('Activa tus piernas');
    expect(
      await page.evaluate(
        () =>
          JSON.parse(localStorage.getItem('pausa_activa_office_v3_20261109'))
            .sessions[0].test,
      ),
    ).toBe(true);
  } finally {
    await context.close();
  }
});

test('avisa cuando el navegador impide guardar', async ({ page }) => {
  await page.addInitScript(() => {
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function setItem(...args) {
      if (this === localStorage)
        throw new DOMException('Storage blocked', 'QuotaExceededError');
      return write.apply(this, args);
    };
  });
  await open(page);
  await expect(
    page.getByText('El navegador impidió guardar los datos.', { exact: false }),
  ).toBeVisible();
  await navigate(page, 'Mi perfil');
  await page.getByLabel('Nombre del trabajador').fill('Michael');
  await page.getByRole('button', { name: 'Guardar y continuar' }).click();
  await expect(page.getByRole('alert')).toContainText(
    'Los cambios se aplicaron solo en esta pestaña',
  );
});
