/**
 * ExtentReporter.js
 * Custom Playwright Reporter that generates an ExtentReports-style HTML report.
 *
 * Implements the Playwright Reporter interface:
 *   onBegin  → record config / suite tree
 *   onTestEnd → collect per-test status, duration, steps, errors, screenshots
 *   onEnd    → write HTML file to <outputDir>/extent-report.html
 */

import fs   from 'fs';
import path from 'path';

export default class ExtentReporter {
  constructor(options = {}) {
    this._outputDir   = options.outputDir   ?? 'reports';
    this._reportTitle = options.reportTitle ?? 'Automation Test Report';
    this._tests = [];
    this._startTime = Date.now();
    this._config = null;
  }

  // ── Playwright Reporter hooks ──────────────────────────────────────────────

  onBegin(config) {
    this._config = config;
    this._startTime = Date.now();
    console.log(`\n[ExtentReporter] Report will be saved to: ${this._outputDir}/extent-report.html`);
  }

  onTestEnd(test, result) {
    const steps = result.steps.map(s => ({
      title: s.title,
      status: s.error ? 'fail' : 'pass',
      duration: s.duration,
    }));

    let screenshotPath = null;
    for (const att of result.attachments) {
      if (att.contentType === 'image/png' && att.path) {
        screenshotPath = att.path;
        break;
      }
    }

    this._tests.push({
      title:      test.title,
      file:       test.location?.file?.replace(/\\/g, '/') ?? '',
      suite:      test.parent?.title ?? '',
      status:     result.status,
      duration:   result.duration,
      steps,
      error:      result.error?.message ?? null,
      screenshot: screenshotPath,
      retry:      result.retry,
    });
  }

  async onEnd() {
    const duration = Date.now() - this._startTime;
    fs.mkdirSync(this._outputDir, { recursive: true });
    const html = this._buildHtml(duration);
    const outFile = path.join(this._outputDir, 'extent-report.html');
    fs.writeFileSync(outFile, html, 'utf8');
    console.log(`\n[ExtentReporter] ✅ Report generated → ${outFile}\n`);
  }

  printsToStdio() { return false; }

  // ── HTML builder ──────────────────────────────────────────────────────────

  _buildHtml(totalDurationMs) {
    const passed  = this._tests.filter(t => t.status === 'passed').length;
    const failed  = this._tests.filter(t => t.status === 'failed').length;
    const skipped = this._tests.filter(t => t.status === 'skipped').length;
    const total   = this._tests.length;
    const passRate = total > 0 ? Math.round((passed / total) * 100) : 0;
    const totalSec = (totalDurationMs / 1000).toFixed(1);
    const runDate = new Date(this._startTime).toLocaleString();
    const testRows = this._tests.map((t, idx) => this._buildTestRow(t, idx)).join('\n');

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${this._escHtml(this._reportTitle)}</title>
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Segoe UI', Roboto, Arial, sans-serif; background: #f0f2f5; color: #333; font-size: 14px; }
    a { color: inherit; text-decoration: none; }
    .topbar { background: linear-gradient(135deg, #1a1a2e 0%, #16213e 60%, #0f3460 100%);
              color: #fff; padding: 18px 30px; display: flex; align-items: center; justify-content: space-between; }
    .topbar h1 { font-size: 20px; font-weight: 600; letter-spacing: .5px; }
    .topbar .meta { font-size: 12px; opacity: .75; text-align: right; line-height: 1.6; }
    .summary { display: flex; gap: 16px; padding: 20px 30px; flex-wrap: wrap; }
    .card { flex: 1 1 160px; background: #fff; border-radius: 10px; padding: 18px 22px;
            box-shadow: 0 2px 8px rgba(0,0,0,.08); display: flex; flex-direction: column; align-items: flex-start; }
    .card .label { font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: .8px; opacity: .55; margin-bottom: 8px; }
    .card .value { font-size: 32px; font-weight: 700; line-height: 1; }
    .card.total  .value { color: #555; }
    .card.passed .value { color: #27ae60; }
    .card.failed .value { color: #e74c3c; }
    .card.skipped .value { color: #f39c12; }
    .card.rate   .value { color: #2980b9; }
    .progress-wrap { margin: 0 30px 24px; }
    .progress-bar { height: 8px; background: #e0e0e0; border-radius: 4px; overflow: hidden; }
    .progress-fill { height: 100%; border-radius: 4px;
      background: linear-gradient(90deg, #27ae60 ${passRate}%, #e74c3c ${passRate}%); }
    .progress-label { font-size: 12px; color: #777; margin-top: 5px; text-align: right; }
    .table-wrap { margin: 0 30px 30px; background: #fff; border-radius: 10px; overflow: hidden;
                  box-shadow: 0 2px 8px rgba(0,0,0,.08); }
    table { width: 100%; border-collapse: collapse; }
    thead { background: #1a1a2e; color: #fff; }
    thead th { padding: 12px 16px; text-align: left; font-size: 12px; font-weight: 600;
               text-transform: uppercase; letter-spacing: .6px; }
    tbody tr { border-bottom: 1px solid #f0f2f5; transition: background .15s; }
    tbody tr:hover { background: #fafbfc; }
    td { padding: 10px 16px; vertical-align: top; }
    .badge { display: inline-block; padding: 3px 10px; border-radius: 20px; font-size: 11px;
             font-weight: 700; text-transform: uppercase; letter-spacing: .5px; }
    .badge-passed  { background: #e8f8f0; color: #27ae60; }
    .badge-failed  { background: #fdecea; color: #e74c3c; }
    .badge-skipped { background: #fef9e7; color: #f39c12; }
    .badge-timedOut{ background: #f3e5f5; color: #8e44ad; }
    .expand-btn { cursor: pointer; background: none; border: none; font-size: 12px;
                  color: #2980b9; padding: 2px 0; }
    .detail-row td { padding: 0; }
    .detail-panel { background: #f8f9fa; padding: 14px 20px; border-left: 3px solid #2980b9;
                    font-size: 12px; display: none; }
    .detail-panel.open { display: block; }
    .step { padding: 3px 0; display: flex; align-items: center; gap: 6px; }
    .step .dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
    .dot-pass { background: #27ae60; } .dot-fail { background: #e74c3c; }
    .error-box { margin-top: 8px; background: #fff0f0; border: 1px solid #f5c6cb;
                 border-radius: 4px; padding: 8px 12px; color: #c0392b; font-family: monospace;
                 white-space: pre-wrap; word-break: break-all; max-height: 180px; overflow-y: auto; }
    .screenshot-thumb { margin-top: 8px; }
    .screenshot-thumb img { max-width: 320px; border: 1px solid #ddd; border-radius: 4px;
                             cursor: pointer; transition: transform .2s; }
    .screenshot-thumb img:hover { transform: scale(1.03); }
    footer { text-align: center; padding: 16px; font-size: 11px; color: #aaa; }
  </style>
</head>
<body>
<div class="topbar">
  <h1>${this._escHtml(this._reportTitle)}</h1>
  <div class="meta">
    <div>Run date: ${runDate}</div>
    <div>Duration: ${totalSec}s</div>
  </div>
</div>
<div class="summary">
  <div class="card total" ><span class="label">Total</span>  <span class="value">${total}</span></div>
  <div class="card passed"><span class="label">Passed</span> <span class="value">${passed}</span></div>
  <div class="card failed"><span class="label">Failed</span> <span class="value">${failed}</span></div>
  <div class="card skipped"><span class="label">Skipped</span><span class="value">${skipped}</span></div>
  <div class="card rate"  ><span class="label">Pass %</span> <span class="value">${passRate}%</span></div>
</div>
<div class="progress-wrap">
  <div class="progress-bar"><div class="progress-fill"></div></div>
  <div class="progress-label">${passed} of ${total} tests passed</div>
</div>
<div class="table-wrap">
  <table>
    <thead>
      <tr><th>#</th><th>Test Name</th><th>Suite</th><th>Status</th><th>Duration</th><th>Detail</th></tr>
    </thead>
    <tbody>${testRows}</tbody>
  </table>
</div>
<footer>Generated by ExtentReporter &bull; Playwright Automation Suite</footer>
<script>
  function toggleDetail(id) {
    document.getElementById('detail-' + id).classList.toggle('open');
  }
</script>
</body>
</html>`;
  }

  _buildTestRow(test, idx) {
    const durationSec = (test.duration / 1000).toFixed(2) + 's';
    const badgeClass  = `badge-${test.status}`;
    const statusLabel = test.status.charAt(0).toUpperCase() + test.status.slice(1);
    const retryBadge  = test.retry > 0 ? ` <span style="font-size:10px;color:#888">(retry ${test.retry})</span>` : '';

    const stepsHtml = (test.steps ?? []).map(s =>
      `<div class="step"><span class="dot ${s.status === 'pass' ? 'dot-pass' : 'dot-fail'}"></span>` +
      `<span>${this._escHtml(s.title)}</span>` +
      `<span style="color:#aaa;margin-left:auto">${(s.duration/1000).toFixed(2)}s</span></div>`
    ).join('');

    const errorHtml = test.error ? `<div class="error-box">${this._escHtml(test.error)}</div>` : '';
    const screenshotHtml = test.screenshot
      ? `<div class="screenshot-thumb"><p style="font-weight:600;margin-bottom:4px">Screenshot:</p>` +
        `<img src="${this._escHtml(test.screenshot)}" alt="screenshot" onclick="window.open(this.src,'_blank')" /></div>`
      : '';

    return `
    <tr onclick="toggleDetail(${idx})" style="cursor:pointer">
      <td style="color:#aaa;font-size:12px">${idx + 1}</td>
      <td><strong>${this._escHtml(test.title)}</strong>${retryBadge}</td>
      <td style="color:#777;font-size:12px">${this._escHtml(test.suite)}</td>
      <td><span class="badge ${badgeClass}">${statusLabel}</span></td>
      <td style="color:#777;font-size:12px">${durationSec}</td>
      <td><button class="expand-btn">&#9660; Details</button></td>
    </tr>
    <tr class="detail-row">
      <td colspan="6">
        <div class="detail-panel" id="detail-${idx}">
          <p style="font-size:11px;color:#aaa;margin-bottom:8px">${this._escHtml(test.file)}</p>
          ${stepsHtml}${errorHtml}${screenshotHtml}
        </div>
      </td>
    </tr>`;
  }

  _escHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
}
