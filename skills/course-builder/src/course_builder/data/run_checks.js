const vm = require("vm");
const LIMIT = 3000;
const fmt = a => a.map(x => typeof x === "object" && x !== null ? JSON.stringify(x) : String(x)).join(" ");
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function run(job) {
  const out = [];
  const res = [];
  const log = (...a) => { out.push(fmt(a)); };
  const ctx = vm.createContext({ console: { log, info: log, warn: log, error: log }, setTimeout, clearTimeout, setInterval, clearInterval });
  const calls = job.calls || [];
  let threw = false;
  try {
    ctx.__t = vm.runInContext(job.src + "\n;[" + calls.map(c => "function(){return (" + c + ")}").join(",") + "]", ctx, { timeout: LIMIT });
    calls.forEach((c, k) => {
      try { res.push({ v: vm.runInContext("JSON.stringify(__t[" + k + "]())", ctx, { timeout: LIMIT }) }); }
      catch (x) { res.push({ e: String(x && x.code === "ERR_SCRIPT_EXECUTION_TIMEOUT" ? "timed out after 3s" : x) }); }
    });
  } catch (x) {
    threw = true;
    out.push(x && x.code === "ERR_SCRIPT_EXECUTION_TIMEOUT" ? "Timed out after 3s (infinite loop?)" : String(x));
  }
  if (!calls.length) await sleep(150);
  return { out: out.join("\n"), res, threw };
}

let input = "";
process.stdin.on("data", d => { input += d; });
process.stdin.on("end", async () => {
  const results = [];
  for (const job of JSON.parse(input)) results.push(await run(job));
  process.stdout.write(JSON.stringify(results), () => process.exit(0));
});
