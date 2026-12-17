import config from './config.mjs';
import { createDirectoryApi } from './api.mjs';
const api = createDirectoryApi(config);
const byId = (id) => document.getElementById(id);
const state = byId('state'), previous = byId('previous'), next = byId('next'), rows = byId('rows');
let offset = 0, generation = 0;
const size = 25;
const renderText = (node, value) => { node.textContent = value ?? '—'; };
let counts = [], total = 0;
function currentTotal() {
  return state.value ? Number(counts.find(x => x.state === state.value)?.count ?? 0) : total;
}
async function refresh() {
  const request = ++generation;
  previous.disabled = true; next.disabled = true;
  byId('status').textContent = 'Loading providers…';
  try {
    const result = await api.providers({ state: state.value, offset, limit: size });
    if (request !== generation) return;
    rows.replaceChildren();
    for (const p of result) {
      const tr = document.createElement('tr');
      for (const value of [p.business_name, p.City, p.State, p.rating, p.verification_status]) {
        const td = document.createElement('td'); renderText(td, value); tr.append(td);
      }
      rows.append(tr);
    }
    const count = currentTotal();
    byId('status').textContent = result.length ? 'Showing ' + (offset+1) + '–' + (offset+result.length) + ' of ' + count.toLocaleString() : 'No records found.';
    byId('page').textContent = 'Page ' + (Math.floor(offset/size)+1);
    previous.disabled = offset === 0;
    next.disabled = offset+size >= count;
  } catch (error) {
    if (request !== generation) return;
    rows.replaceChildren(); byId('status').textContent = error.message;
  }
}
async function init() {
  try {
    counts = await api.stateCounts();
    total = counts.reduce((sum, p) => sum + Number(p.count), 0);
    byId('count').textContent = total.toLocaleString();
    byId('connection').textContent = 'Connected';
    for (const item of counts) {
      if (!item.state) continue;
      const option = document.createElement('option');
      option.value = item.state;
      option.textContent = item.state + ' (' + Number(item.count).toLocaleString() + ')';
      state.append(option);
    }
    await refresh();
  } catch (error) {
    byId('connection').textContent = 'Failed';
    byId('status').textContent = error.message;
  }
}
state.addEventListener('change', () => { offset = 0; refresh(); });
previous.addEventListener('click', () => { offset = Math.max(0, offset-size); refresh(); });
next.addEventListener('click', () => { offset += size; refresh(); });
init();
