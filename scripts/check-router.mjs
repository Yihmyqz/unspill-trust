import { checkProtectedRouter } from "../src/open/router-client.ts";
try {
  const evidence = await checkProtectedRouter("https://chat.unspill.ai");
  console.log(JSON.stringify(evidence, null, 2));
} catch (error) {
  console.error("Router verification did not complete:", error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
