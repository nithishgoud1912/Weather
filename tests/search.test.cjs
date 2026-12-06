const { readFileSync } = require('node:fs');
const vm = require('node:vm');
const test = require('node:test');
const assert = require('node:assert/strict');
const html = readFileSync(new URL('../index.html', `file://${__filename}`), 'utf8');
const source = readFileSync(new URL('../server.js', `file://${__filename}`), 'utf8');

function setup(responses) {
  const handlers = new Map();
  const nodes = new Map();
  const calls = [];
  const classes = new Set([...html.matchAll(/class="([^"]*)"/g)].flatMap(([, raw]) => raw.split(/\s+/)));
  const document = {
    addEventListener: (_, run) => run(),
    querySelector(selector) {
      assert.ok(classes.has(selector.slice(1)), selector + ' missing from index.html');
      if (!nodes.has(selector)) nodes.set(selector, {
        style: {}, value: '', textContent: '', addEventListener: (event, run) => handlers.set(selector + event, run),
      });
      return nodes.get(selector);
    },
  };
  vm.runInNewContext(source, {
    document, AbortController, URL, URLSearchParams, fetch: async (url) => {
      calls.push(url);
      const next = responses.shift();
      return { ok: next.ok ?? true, json: async () => next.data };
    },
  });
  const run = async (city) => {
    nodes.get('.search-input').value = city;
    await handlers.get('.search-btnclick')();
  };
  return { nodes, calls, run };
}

test('search populates local date and temperature via actual HTML selectors', async () => {
  const { nodes, calls, run } = setup([
    { data: { results: [{ name: 'New Delhi', country: 'India', latitude: 28.61, longitude: 77.2 }] } },
    { data: {
      current: { temperature_2m: 25, relative_humidity_2m: 40, wind_speed_10m: 2, is_day: 1, weather_code: 0 },
      daily: {
        time: ['2026-12-03','2026-12-04','2026-12-05','2026-12-06','2026-12-07'],
        weather_code: [0,0,0,0,0],
        relative_humidity_2m_mean: [40,40,40,40,40],
        temperature_2m_min: [15,15,15,15,15],
        temperature_2m_max: [30,30,30,30,30],
        wind_speed_10m_max: [1,1,1,1,1],
      },
    } },
  ]);
  await run(' New Delhi ');
  assert.equal(calls[0].searchParams.get('name'), 'New Delhi');
  assert.equal(nodes.get('.city-name').textContent, 'New Delhi');
  assert.equal(nodes.get('.today-temp-main').textContent, '25°C');
  assert.equal(nodes.get('.today-label').textContent, 'Saturday');
});

test('empty lookup and upstream failure have different messages', async () => {
  const { nodes, run } = setup([{data: {}}, {ok: false}]);
  await run('unmatched');
  assert.equal(nodes.get('.city-name').textContent, 'City not found');
  await run('Delhi');
  assert.equal(nodes.get('.city-name').textContent, 'Weather unavailable');
});
