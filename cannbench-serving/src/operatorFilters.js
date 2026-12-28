import { operatorRows } from './operatorData.js';

export const operatorBase = Object.freeze({
  task: 'official-tasks',
  operator: '全部',
  hardware: '950DT',
  release: '最新',
  kind: '全部',
  search: '',
  sort: 'score',
  order: 'desc',
  page: 1,
});

export const operatorOptions = Object.freeze({
  task: ['全部', 'official-tasks', 'Micro-official-tasks'],
  hardware: ['全部', '950PR', '950DT', 'A3'],
  release: ['最新', '2.1', '2.0', '1.1', '全部'],
  kind: ['全部', ...new Set(operatorRows.map((row) => row.kind))],
  operator: ['全部', ...new Set(operatorRows.map((row) => row.operator))],
});

const sortFields = new Set(['score', 'average', 'speedup', 'theory', 'submitted', 'passRate']);
export const PAGE_SIZE = 10;
const newestRelease = '2.1';
const numeric = (value) => Number.isFinite(Number(value)) ? Number(value) : 0;

function validState(input = {}) {
  const state = { ...operatorBase, ...input };
  for (const key of ['task', 'hardware', 'release', 'kind', 'operator']) {
    if (!operatorOptions[key].includes(state[key])) state[key] = operatorBase[key];
  }
  if (!sortFields.has(state.sort)) state.sort = operatorBase.sort;
  if (!['asc', 'desc'].includes(state.order)) state.order = operatorBase.order;
  state.search = typeof state.search === 'string' ? state.search.slice(0, 200) : '';
  state.page = Number.isInteger(Number(state.page)) && Number(state.page) > 0 ? Number(state.page) : 1;
  return state;
}

export function operatorResults(input = {}) {
  const state = validState(input);
  const query = state.search.trim().toLocaleLowerCase();
  const rows = operatorRows.filter((row) =>
    (state.task === '全部' || row.task === state.task) &&
    (state.operator === '全部' || row.operator === state.operator) &&
    (state.hardware === '全部' || row.hardware === state.hardware) &&
    (state.release === '全部' || row.release === (state.release === '最新' ? newestRelease : state.release)) &&
    (state.kind === '全部' || row.kind === state.kind) &&
    (!query || [row.solution, row.user, row.operator].some((value) => value.toLocaleLowerCase().includes(query)))
  ).sort((a, b) => {
    const delta = numeric(a[state.sort]) - numeric(b[state.sort]);
    return (state.order === 'asc' ? delta : -delta) || a.id.localeCompare(b.id);
  });

  if (!rows.length) return { rows, high: null, median: null, pass: null, submitted: null };
  const speedups = rows.map((row) => numeric(row.speedup)).sort((a, b) => a - b);
  const middle = Math.floor(speedups.length / 2);
  const median = speedups.length % 2 ? speedups[middle] : (speedups[middle - 1] + speedups[middle]) / 2;
  return {
    rows,
    high: Math.max(...rows.map((row) => numeric(row.score))),
    median,
    pass: rows.reduce((sum, row) => sum + numeric(row.passRate), 0) / rows.length,
    submitted: Math.max(...rows.map((row) => numeric(row.submitted))),
  };
}

export function operatorFromHash(hash = '') {
  const raw = String(hash).replace(/^#/, '');
  const [route, ...parts] = raw.split('&');
  if (route !== 'leaderboard') return { ...operatorBase };
  const params = new URLSearchParams(parts.join('&'));
  const candidate = {};
  for (const key of ['task', 'operator', 'hardware', 'release', 'kind', 'search', 'sort', 'order', 'page']) {
    if (params.has(key)) candidate[key] = params.get(key);
  }
  const state = validState(candidate);
  const count = operatorResults({ ...state, page: 1 }).rows.length;
  state.page = Math.min(state.page, Math.max(1, Math.ceil(count / PAGE_SIZE)));
  return state;
}

export function operatorHash(input = {}) {
  const state = validState(input);
  const params = new URLSearchParams();
  for (const key of ['task', 'operator', 'hardware', 'release', 'kind', 'search', 'sort', 'order', 'page']) {
    if (state[key] !== operatorBase[key]) params.set(key, String(state[key]));
  }
  const query = params.toString();
  return `#leaderboard${query ? `&${query}` : ''}`;
}
