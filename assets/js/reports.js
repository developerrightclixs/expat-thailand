/* CSV export, generated in the browser from the figures on screen (sample data). */
window.EXReports = (function () {
  'use strict';
  /* Text starting with = + - @ would run as a formula in a spreadsheet, so it is prefixed. */
  function cell(value) {
    let text = String(value === undefined || value === null ? '' : value);
    if (typeof value !== 'number' && /^[=+\-@\t\r]/.test(text)) text = `'${text}`;
    return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  }
  const toCsv = (rows) => rows.map((r) => r.map(cell).join(',')).join('\r\n');

  function download(name, rows) {
    try {
      const stamped = [['Expat Thailand prototype — SAMPLE DATA, not actual results']].concat([[]], rows);
      const url = URL.createObjectURL(new Blob([`﻿${toCsv(stamped)}`], { type: 'text/csv;charset=utf-8' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `expat-thailand-${name}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      window.EX.toast(`${a.download} downloaded.`);
    } catch (e) {
      window.EX.toast('The report could not be created in this browser.');
    }
  }

  return { toCsv, download };
})();
