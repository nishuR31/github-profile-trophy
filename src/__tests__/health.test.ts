import { assertEquals, test } from "../../test_deps.ts";
import requestHandler from "../../api/index.ts";

test("health endpoint answers without touching GitHub", async () => {
  const response = await requestHandler(
    new Request("http://localhost/healthz"),
  );
  assertEquals(response.status, 200);
  assertEquals(await response.text(), "ok");
  assertEquals(response.headers.get("cache-control"), "no-store");
});
