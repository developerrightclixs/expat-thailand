/* Shared form validation. Live site: repeat every rule on the server. */
window.EXForms = (function () {
  'use strict';
  const { esc } = window.EX;

  /* field: { name, label, type: text|textarea|select|checkbox|file, options: [[value, label]], required, min, max, accept, hint } */
  function render(fields, values) {
    const v = values || {};
    return fields.map((f) => {
      const value = v[f.name] === undefined ? '' : v[f.name];
      const id = `f-${f.name}`;
      if (f.type === 'checkbox') {
        return `<label class="ex-check"><input type="checkbox" name="${f.name}"${value ? ' checked' : ''}><span>${f.label}</span></label><p class="ex-error" data-error="${f.name}"></p>`;
      }
      let control;
      if (f.type === 'textarea') control = `<textarea class="ex-input" id="${id}" name="${f.name}" maxlength="${f.max || 1000}">${esc(value)}</textarea>`;
      else if (f.type === 'select') control = `<select class="ex-input" id="${id}" name="${f.name}">${f.options.map(([key, text]) => `<option value="${esc(key)}"${key === value ? ' selected' : ''}>${esc(text)}</option>`).join('')}</select>`;
      else if (f.type === 'file') control = `<input class="ex-input" id="${id}" name="${f.name}" type="file" accept="${f.accept}">`;
      else control = `<input class="ex-input" id="${id}" name="${f.name}" maxlength="${f.max || 120}" value="${esc(value)}" autocomplete="off">`;
      return `<label class="ex-field" for="${id}"><span>${f.label}${f.required ? ' *' : ''}</span>${control}${f.hint ? `<small>${f.hint}</small>` : ''}</label><p class="ex-error" data-error="${f.name}"></p>`;
    }).join('');
  }

  /* Returns { values, ok } and writes a message under each invalid field. */
  function read(form, fields) {
    const values = {};
    let first = null;
    fields.forEach((f) => {
      const input = form.elements[f.name];
      let value;
      let message = '';
      if (f.type === 'checkbox') {
        value = input.checked;
        if (f.required && !value) message = 'Please tick this box to continue.';
      } else if (f.type === 'file') {
        value = input.files[0] || null;
        if (f.required && !value) message = 'Please choose a file.';
      } else {
        value = input.value.trim();
        if (f.required && !value) message = `${f.label} is required.`;
        else if (value && f.min && value.length < f.min) message = `Please enter at least ${f.min} characters.`;
        else if (value && f.pattern && !f.pattern.test(value)) message = f.patternMessage;
      }
      values[f.name] = value;
      form.querySelector(`[data-error="${f.name}"]`).textContent = message;
      input.setAttribute('aria-invalid', message ? 'true' : 'false');
      if (message && !first) first = input;
    });
    if (first) first.focus();
    return { values, ok: !first };
  }

  return { render, read };
})();
