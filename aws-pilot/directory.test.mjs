import { test } from "node:test";
import assert from "node:assert/strict";
import { readAllRows } from "../lib/aws/paging.mjs";
import { createDirectoryApi } from "./api.mjs";
const config = { backend:"https://example.invalid", key:"test-publishable" };
test("all 3424 rows are requested with stable paging, key header, and Gen 3 data path", async () => {
  const total = 3424, calls = [];
  const rows = await readAllRows({ ...config, select:"id,City,State", order:"rating.desc.nullslast" }, async (url, options) => {
    const u = new URL(url); calls.push(u);
    assert.equal(u.pathname,"/rest/providers");
    assert.equal(options.headers.apikey,config.key);
    assert.equal(options.headers.Authorization,undefined);
    assert.equal(u.searchParams.get("order"),"rating.desc.nullslast,id.asc");
    const offset=Number(u.searchParams.get("offset")), limit=Number(u.searchParams.get("limit"));
    return new Response(JSON.stringify(Array.from({length:Math.max(0,Math.min(limit,total-offset))},(_,i)=>({id:offset+i}))));
  });
  assert.equal(rows.length,total);
  assert.equal(new Set(rows.map(row=>row.id)).size,total);
  assert.equal(calls.length,7);
  assert.equal(calls.at(-1).searchParams.get("offset"),"3000");
});
test("propagates failed pages instead of reporting a partial list", async () => {
  await assert.rejects(readAllRows({...config,select:"id"}, async () => new Response("Failure",{status:403})),/HTTP 403/);
});
test("diagnostic requests only allowed fields", async () => {
  const api=createDirectoryApi(config,async (url,options)=>{
    const u=new URL(url);
    assert.equal(u.pathname,"/rest/providers");
    assert.equal(u.searchParams.get("State"),"eq.California");
    assert.equal(options.headers.apikey,config.key);
    return new Response("[]");
  });
  await api.providers({state:"California"});
});
