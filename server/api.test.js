const {test, before, after} = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const axios = require('axios');

process.env.TMDB_API_KEY = 'fixture';
process.env.RAZORPAY_KEY_ID = 'rzp_test_fixture';
process.env.RAZORPAY_KEY_SECRET = 'fixture';
let calls = 0;
axios.get = async () => {
  calls++;
  await new Promise(resolve => setTimeout(resolve, 20));
  return {data: {results: [{id: 7}]}};
};
let captured = false;
const gateway = require.resolve('razorpay');
require(gateway);
require.cache[gateway].exports = class {
  orders = {create: async order => ({...order, id: 'order_7'})};
  payments = {fetch: async id => ({
    id, order_id: 'order_7', amount: 14900, currency: 'INR',
    status: captured ? 'captured' : 'authorized',
  })};
};
const app = require('./index');
let server, base;
before(async () => {
  await new Promise((resolve, reject) => {
    server = app.listen(0, '127.0.0.1', resolve).on('error', reject);
  });
  base = 'http://127.0.0.1:' + server.address().port + '/api/';
});
after(() => server.close());

function post(path, body) {
  return fetch(base + 'payments/' + path, {
    method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body),
  });
}
test('invalid IDs and disallowed origins never reach TMDB', async () => {
  assert.equal((await fetch(base + 'movies/0')).status, 400);
  assert.equal((await fetch(base + 'movies/1', {headers: {Origin: 'https://example.org'}})).status, 403);
  assert.equal(calls, 0);
});
test('concurrent and subsequent reads share one upstream call', async () => {
  const read = async () => (await fetch(base + 'movies/popular')).json();
  await Promise.all([read(), read()]);
  assert.deepEqual(await read(), {results: [{id: 7}]});
  assert.equal(calls, 1);
});
test('no key uses sample lists, details and cast without contacting TMDB', async (t) => {
  const count = calls;
  delete process.env.TMDB_API_KEY;
  process.env.TMDB_REACT_API_KEY = 'unused-legacy-fixture';
  t.after(() => {
    process.env.TMDB_API_KEY = 'fixture';
    delete process.env.TMDB_REACT_API_KEY;
  });
  const read = async path => (await fetch(base + 'movies/' + path)).json();
  for (const path of ['popular', 'top-rated', 'upcoming']) {
    const list = await read(path);
    assert.equal(list.demo, true);
    const {id, title} = list.results[0];
    assert.equal((await read(id)).original_title, title);
    assert.ok((await read(id + '/credits')).cast.length);
    for (const section of ['similar', 'recommendations']) {
      const {results} = await read(id + '/' + section);
      assert.ok(results.length && results.every(movie => movie.id !== id));
    }
  }
  assert.equal((await fetch(base + 'movies/1')).status, 404);
  assert.equal(calls, count);
});
test('server prices, signatures, capture and replay checks', async () => {
  assert.equal((await post('create-order', {amount: 1})).status, 400);
  const order = await (await post('create-order', {action: 'rent', movieId: 7, amount: 1})).json();
  assert.equal(order.amount, 14900);
  const body = {razorpay_order_id: order.orderId, razorpay_payment_id: 'pay_7', razorpay_signature: '0'.repeat(64)};
  const verify = () => post('verify', body);
  assert.equal((await verify()).status, 400);
  body.razorpay_signature = crypto.createHmac('sha256', 'fixture').update('order_7|pay_7').digest('hex');
  assert.equal((await verify()).status, 409);
  captured = true;
  assert.equal((await (await verify()).json()).verified, true);
  assert.equal((await verify()).status, 400);
});
test('reject live keys and throttle repeated order attempts', async () => {
  process.env.RAZORPAY_KEY_ID = 'rzp_live_fixture';
  assert.equal((await post('create-order', {})).status, 503);
  let response;
  for (let i = 0; i < 5; i++) response = await post('create-order', {});
  assert.equal(response.status, 429);
});
