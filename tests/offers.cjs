const { test } = require("node:test");
const assert = require("node:assert/strict");
const ts = require("typescript");
function load(path, imports = {}) {
  const source = require("node:fs").readFileSync(require.resolve(path), "utf8");
  const js = ts.transpileModule(source, {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
  }).outputText;
  const api = {};
  new Function("exports", "require", js)(api, name => imports[name] || require(name));
  return api;
}
const offers = load("../src/lib/offers.ts");
const sets = load("../src/data/anvera-nails.ts");
const shop = load("../src/lib/shop.ts", {"@/data/anvera-nails": sets});
const {offer, welcome, welcomeAvailable, regularPrices} = offers;
test("every current design is 30% off the planned regular price within one rupee", () => {
  for (const p of sets.nailSets) assert.equal(Math.round(regularPrices[p.price] * .7), p.price);
});
test("best single offer, quantities, rounding and paid-account exclusions", () => {
  const one = [{price:499, quantity:1}];
  assert.equal(offer(one).subtotal,499);
  assert.equal(offer(one,welcome).subtotal,474);
  assert.equal(offer([...one,{price:699,quantity:1}],welcome).subtotal,1078);
  assert.equal(offer([{price:699,quantity:3}],welcome).subtotal,1678);
  assert.equal(offer([{price:799,quantity:4}]).subtotal,2557);
  const pending = {promotion:welcome,paid:false,gateway_mode:"live",gateway_order:"order_A",status:"Received"};
  assert.equal(welcomeAvailable([pending],"live"),false);
  assert.equal(welcomeAvailable([{...pending,status:"Cancelled"}],"live"),true);
  assert.equal(welcomeAvailable([{...pending,paid:true,promotion:null}],"live"),false);
  assert.equal(welcomeAvailable([{...pending,paid:true,gateway_mode:"test"}],"live"),true);
});
test("order API checks paid history, price and expected payable amount before saving",async () => {
  let paid = false, saved;
  const sql = async (q,...args) => {
    if(q[0].includes("SELECT 1 FROM orders")) return paid ? [{}] : [];
    if(q[0].includes("SELECT id, status")) return [];
    if(q[0].includes("WITH placed")) { saved = args; return [{id:args[0],identical:true}]; }
    throw new Error("Unexpected query");
  };
  const server = {db:()=>sql,endpoint:f=>f,session:async()=>({customer_id:"fixture"}),rateLimit:async()=>{},ShopError:Error};
  const {POST} = load("../src/app/api/orders/route.ts",{"@/lib/server":server,"@/lib/shop":shop,"@/data/anvera-nails":sets,
    "@/lib/offers":offers,"@/lib/razorpay":{paymentConfig:()=>({mode:"test",shipping:0})}});
  function place(quantity,total,coupon,price=699) {
    return POST({json:async()=>({requestId:require("node:crypto").randomUUID(),accept:true,gateway:"test",shipping:0,
      saveAddress:false,notes:"",address:{name:"QA Test",phone:"9000000000",line:"Test lane",locality:"Test",city:"Delhi",state:"Delhi",landmark:"",pin:"110001"},
      bag:{"ribbon-rose":quantity},prices:{"ribbon-rose":price},total,coupon})});
  }
  await assert.rejects(place(2,1398),/offer changed/);
  await assert.rejects(place(1,1,undefined,1),/Prices/);
  await assert.rejects(place(1,664,"OTHER"));
  await place(1,664,welcome);
  assert.equal(saved[6],664);
  assert.equal(saved[10],welcome);
  paid=true;
  await assert.rejects(place(1,664,welcome),/first orders/);
  await place(2,1258);
  assert.equal(saved[6],1258);
  await place(3,1678);
  assert.equal(saved[6],1678);
  const gateway=load("../src/lib/razorpay.ts",{"@/lib/server":server});
  assert.equal(gateway.due({subtotal:saved[6],shipping:0}),167800);
});
