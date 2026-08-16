const test = require('node:test');
const assert = require('node:assert');
const app = require('./index');

test('GET /api/health should return HEALTHY status', async () => {
  const server = app.listen(0);
  const { port } = server.address();
  
  try {
    const res = await fetch(`http://localhost:${port}/api/health`);
    const data = await res.json();
    assert.strictEqual(res.status, 200);
    assert.strictEqual(data.status, 'HEALTHY');
    assert.strictEqual(typeof data.awsMode, 'string');
  } finally {
    server.close();
  }
});

test('GET /api/orders should return orders array', async () => {
  const server = app.listen(0);
  const { port } = server.address();
  
  try {
    const res = await fetch(`http://localhost:${port}/api/orders`);
    const data = await res.json();
    assert.strictEqual(res.status, 200);
    assert.strictEqual(data.success, true);
    assert(Array.isArray(data.orders));
  } finally {
    server.close();
  }
});
