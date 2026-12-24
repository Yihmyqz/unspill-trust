import { checkProtectedRouter } from "../src/open/router-client.ts";
const timer=setTimeout(()=>{console.error("Router verification unconfirmed: timeout.");process.exit(1);},90000);
try {
  const evidence = await checkProtectedRouter("https://chat.unspill.ai");
  if (!evidence["Router release"] || !evidence["Release digest"] || !evidence["Code fingerprint"] || !evidence["Enclave fingerprint"]) {
    throw new Error("Evidence incomplete");
  }
  console.log(JSON.stringify(evidence, null, 2));
} catch {
  console.error("Router verification unconfirmed. No inference was requested.");
  process.exitCode = 1;
} finally {clearTimeout(timer);}
