import { useState } from 'react';
import { titles } from '../domain/routines.js';
import {
  activeKind,
  elapsedOf,
  realActive,
  realVisuals,
} from '../domain/storage.js';
import { clock, durationLabel, EYE_DURATION } from '../domain/time.js';
import { Footer, Header } from './Shared.jsx';

const cells = ['Hora', 'Rutina', 'Duración', 'Tipo', 'Estado'];

function history(journal, day) {
  return [
    ...realActive(journal, day).map((entry) => ({
      ...entry,
      title: titles[entry.rid],
      elapsed: elapsedOf(entry),
      type: activeKind(entry),
    })),
    ...realVisuals(journal, day).map((entry) => ({
      ...entry,
      title: 'Descanso visual',
      elapsed: EYE_DURATION,
      type: 'Visual',
    })),
  ].sort(
    (a, b) =>
      b.day.localeCompare(a.day) ||
      b.time.localeCompare(a.time) ||
      (b.recordedAt ?? 0) - (a.recordedAt ?? 0),
  );
}

export default function ResultsPage({
  journal,
  day,
  done,
  seconds,
  exportCsv,
}) {
  const [all, setAll] = useState(false);
  const rows = history(journal, all ? undefined : day);
  const active = realActive(journal, day).length;
  const visuals = realVisuals(journal, day).length;
  const metrics = [
    ['Tiempo total en pausas', durationLabel(seconds, true)],
    ['Sesiones registradas', active],
    ['Pausas activas pendientes', 2 - done],
    ['Descansos visuales registrados', visuals],
  ];
  return (
    <section className="screen" aria-label="Resultados">
      <Header
        eyebrow="Cada pausa cuenta"
        title="Así va tu día."
        subtitle="Consulta las pausas y descansos realizados."
      >
        <button className="outline-btn" onClick={exportCsv}>
          Exportar reporte CSV
        </button>
      </Header>
      <div className="results-grid">
        <section className="card results-card">
          <h3>Cumplimiento de hoy</h3>
          <div className="progress-row">
            <div className="progress-ring" style={{ '--pct': done * 50 + '%' }}>
              <strong>{done * 50}%</strong>
            </div>
            <p>
              <b>{done} de 2 pausas activas</b>
              <br />
              <span className="muted">completadas hoy.</span>
            </p>
          </div>
        </section>
        <section className="card results-card">
          <h3>Tu actividad</h3>
          {metrics.map(([label, value]) => (
            <div className="metric-row" key={label}>
              <span className="muted">{label}</span>
              <b>{value}</b>
            </div>
          ))}
          <p className="form-note">
            Los descansos visuales tienen su propio registro.
          </p>
        </section>
      </div>
      <section className="card">
        <div className="section-line">
          <h3 className="card-title">
            {all ? 'Historial' : 'Registro diario'}
          </h3>
          <label className="history-filter">
            <span className="sr-only">Período del historial</span>
            <select
              value={all ? 'all' : 'today'}
              onChange={(event) => setAll(event.target.value === 'all')}
            >
              <option value="today">Hoy</option>
              <option value="all">Todo el historial</option>
            </select>
          </label>
        </div>
        <table className="result-table">
          <thead>
            <tr>
              {cells.map((label) => (
                <th scope="col" key={label}>
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={row.id ?? index}>
                <td data-label="Hora">
                  {all && <span className="history-date">{row.day}</span>}
                  {row.time}
                </td>
                <td data-label="Rutina">{row.title}</td>
                <td data-label="Duración">
                  {row.elapsed > 0 && row.elapsed < 1000
                    ? '< 1 s'
                    : clock(Math.floor(row.elapsed / 1000))}
                </td>
                <td data-label="Tipo">{row.type}</td>
                <td data-label="Estado">
                  <span className="pill-done">Completada</span>
                </td>
              </tr>
            ))}
            {!rows.length && (
              <tr>
                <td colSpan={5} className="muted empty">
                  Aún no se han registrado pausas en este período.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </section>
      <p className="foot-hint">El historial se guarda en este navegador.</p>
      <Footer />
    </section>
  );
}
