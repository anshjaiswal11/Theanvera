const { test } = require("node:test");
const assert = require("node:assert/strict");
const { createHmac } = require("node:crypto");
const ts = require("typescript");
const source = require("node:fs").readFileSync(require.resolve("../src/lib/razorpay.ts"), "utf8");
const js = ts.transpileModule(source, {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
}).outputText;

// Exercise the real payment code without network access, a database or any merchant credentials.
function fixture(records = []) {
  const env = { RAZORPAY_MODE: "test", RAZORPAY_KEY_ID: "rzp_test_fixture", RAZORPAY_KEY_SECRET: "fixture" };
  const writes = [];
  const server = {
    ShopError: class extends Error {},
    db: () => async (_, ...values) => { writes.push(values); return [{ id: "AN-fixture" }]; },
  };
  const fetch = async url => {
    assert.ok(url.startsWith("https://api.razorpay.com/v1/"));
    return { ok: true, json: async () => url.includes("/orders/") ? { items: records } : records[0] };
  };
  const api = {};
  new Function("exports", "require", "fetch", "process", js)(
    api, name => name === "@/lib/server" ? server : require(name), fetch, { env }
  );
  return { api, env, writes };
}

const order = { id: "AN-fixture", gateway_mode: "test", gateway_order: "order_A", subtotal: 499, shipping: 40 };
const charge = { id: "pay_1", order_id: "order_A", amount: 53900, amount_refunded: 0,
  currency: "INR", status: "captured", captured: true };

test("production requires explicit approval, matching live keys and webhook configuration", () => {
  const { api, env } = fixture();
  assert.deepEqual(api.paymentConfig(), { mode: "test", shipping: 0 });
  env.VERCEL_ENV = "production";
  assert.equal(api.paymentConfig(), null);
  env.RAZORPAY_MODE = "live";
  env.RAZORPAY_KEY_ID = "rzp_live_fixture";
  assert.equal(api.paymentConfig(), null);
  env.RAZORPAY_WEBHOOK_SECRET = "different";
  assert.equal(api.paymentConfig(), null);
  env.RAZORPAY_APPROVED_HOST = "theanvera.in";
  assert.equal(api.paymentConfig(), null);
  env.RAZORPAY_APPROVED_HOST = "www.theanvera.in";
  assert.deepEqual(api.paymentConfig(), { mode: "live", shipping: 0 });
  env.RAZORPAY_SHIPPING_INR = "0";
  assert.equal(api.paymentConfig().shipping, 0);
  env.RAZORPAY_SHIPPING_INR = "-1";
  assert.equal(api.paymentConfig(), null);
  assert.throws(() => api.due({ ...order, shipping: null }));
});

test("included shipping always produces an immediate payment for the listed total", () => {
  const { api, env } = fixture();
  for (const fee of [undefined, "", "0", "0\n"]) {
    env.RAZORPAY_SHIPPING_INR = fee;
    const { shipping } = api.paymentConfig();
    assert.equal(api.due({ ...order, shipping }), 49900);
  }
});

test("the www handoff is tamper evident and expires", () => {
  const { api } = fixture();
  const id = "AN-1234567890ABCDEF";
  const ticket = api.checkoutTicket(id, "order_ABC", 49900);
  assert.deepEqual(api.readTicket(ticket), { id, ref: "order_ABC", amount: 49900 });
  assert.equal(api.readTicket(ticket.replace("49900", "1")), null);
  assert.equal(api.readTicket(ticket + ".extra"), null);
  const original = Date.now;
  try {
    Date.now = () => original() + 121000;
    assert.equal(api.readTicket(ticket), null);
  } finally { Date.now = original; }
});

test("signatures are bound to the exact bytes and correct secret", () => {
  const { api } = fixture();
  for (const data of ["order_A|pay_1", Buffer.from('{"event":"payment.captured"}')]) {
    const sig = createHmac("sha256", "fixture").update(data).digest("hex");
    assert.equal(api.checkSignature(data, sig, "fixture"), true);
    assert.equal(api.checkSignature(data + " ", sig, "fixture"), false);
    assert.equal(api.checkSignature(data, sig, "wrong"), false);
    assert.equal(api.checkSignature(data, "bad", "fixture"), false);
  }
});

test("only a failed attempt allows immediate retry, authorization is not payment", async () => {
  for (const status of ["failed", "authorized", "created"]) {
    const { api, writes } = fixture([{ ...charge, status, captured: false }]);
    assert.deepEqual(await api.syncPayment(order), { paid: false, pending: status !== "failed" });
    assert.equal(writes.length, 0);
  }
});

test("rejects mismatched order, payment, amount, currency, mode or refund", async () => {
  for (const change of [{ order_id: "order_B" }, { id: "pay_2" }, { amount: 49900 },
      { currency: "USD" }, { amount_refunded: 54000 }]) {
    const { api, writes } = fixture([{ ...charge, ...change }]);
    await assert.rejects(api.syncPayment(order, "pay_1"));
    assert.equal(writes.length, 0);
  }
  const { api } = fixture([charge]);
  await assert.rejects(api.syncPayment({ ...order, gateway_mode: "live" }));
});

test("recovers a later capture after a failed attempt and records refunds in paise", async () => {
  for (const amount of [0, 1250, 53900]) {
    const { api, writes } = fixture([
      { ...charge, id: "pay_0", status: "failed", captured: false },
      { ...charge, status: amount === charge.amount ? "refunded" : "captured", amount_refunded: amount },
    ]);
    assert.deepEqual(await api.syncPayment(order), { paid: true, pending: false });
    assert.equal(writes.length, 1);
    assert.equal(writes[0][0], "pay_1");
    assert.equal(writes[0][1], amount);
  }
});
