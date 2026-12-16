import { assertEquals, test } from "../../test_deps.ts";
import { abridgeScore, CustomURLSearchParams, parseParams } from "../utils.ts";

test("parseParams reads query values", () => {
  const params = parseParams(
    new Request("https://example.com/?username=octocat&column=5"),
  );
  assertEquals(params.get("username"), "octocat");
  assertEquals(params.getNumberValue("column", 8), 5);
});

test("parseParams returns empty params when there is no query", () => {
  const params = parseParams(new Request("https://example.com/"));
  assertEquals(params.toString(), "");
});

test("parseParams keeps a '?' that appears inside a value", () => {
  // Without splitting only on the first "?", everything after "?" is dropped.
  const params = parseParams(
    new Request("https://example.com/?username=a&next=https%3A%2F%2Fx?y"),
  );
  assertEquals(params.get("username"), "a");
  assertEquals(params.get("next"), "https://x?y");
});

test("parseParams ignores the URL fragment", () => {
  const params = parseParams(
    new Request("https://example.com/?username=octocat#section"),
  );
  assertEquals(params.get("username"), "octocat");
});

test("getNumberValue falls back for malformed numbers", () => {
  const params = new CustomURLSearchParams("column=abc&row=3");
  assertEquals(params.getNumberValue("column", 8), 8);
  assertEquals(params.getNumberValue("row", 8), 3);
  assertEquals(params.getNumberValue("missing", 4), 4);
});

test("getBooleanValue treats only 'true' as true", () => {
  const params = new CustomURLSearchParams("a=true&b=false&c=1");
  assertEquals(params.getBooleanValue("a", false), true);
  assertEquals(params.getBooleanValue("b", true), false);
  assertEquals(params.getBooleanValue("c", true), false);
  assertEquals(params.getBooleanValue("missing", true), true);
});

test("getStringValue returns the default when absent", () => {
  const params = new CustomURLSearchParams("theme=nord");
  assertEquals(params.getStringValue("theme", "default"), "nord");
  assertEquals(params.getStringValue("missing", "default"), "default");
});

test("abridgeScore formats points and thousands", () => {
  assertEquals(abridgeScore(0), "0pt");
  assertEquals(abridgeScore(1), "1pt");
  assertEquals(abridgeScore(999), "999pt");
  assertEquals(abridgeScore(1000), "1.0kpt");
  assertEquals(abridgeScore(1234), "1.2kpt");
});
