import "./src/runtime/load_env.ts";

import process from "node:process";
import { Buffer } from "node:buffer";
import { createServer } from "node:http";

import requestHandler from "./api/index.ts";

const PORT = Number(process.env.PORT) || 8080;

/**
 * Adapts a Node `IncomingMessage` into a web `Request`.
 *
 * The handler only reads the URL and headers, so the body is not forwarded.
 */
function toRequest(
  incoming: import("node:http").IncomingMessage,
): Request {
  // Prefer the forwarded host/proto so a reverse-proxied deployment previews
  // its own absolute URLs instead of localhost.
  const forwardedHost = incoming.headers["x-forwarded-host"];
  const forwardedProto = incoming.headers["x-forwarded-proto"];
  const host =
    (Array.isArray(forwardedHost) ? forwardedHost[0] : forwardedHost) ??
      incoming.headers.host ?? `localhost:${PORT}`;
  const proto =
    (Array.isArray(forwardedProto) ? forwardedProto[0] : forwardedProto) ??
      "http";
  const url = `${proto}://${host}${incoming.url ?? "/"}`;
  const headers = new Headers();

  for (const [name, value] of Object.entries(incoming.headers)) {
    if (typeof value === "string") {
      headers.set(name, value);
    } else if (Array.isArray(value)) {
      headers.set(name, value.join(", "));
    }
  }

  return new Request(url, {
    method: incoming.method ?? "GET",
    headers,
  });
}

const server = createServer(async (incoming, outgoing) => {
  try {
    const response = await requestHandler(toRequest(incoming));

    outgoing.statusCode = response.status;
    response.headers.forEach((value, name) => outgoing.setHeader(name, value));
    outgoing.end(Buffer.from(await response.arrayBuffer()));
  } catch (error) {
    console.error(error);
    outgoing.statusCode = 500;
    outgoing.end("Internal Server Error");
  }
});

server.listen(PORT, () => {
  console.log(`Listening on http://localhost:${PORT}/`);
});

// Let in-flight requests finish when a container platform stops the process.
for (const signal of ["SIGTERM", "SIGINT"] as const) {
  process.on(signal, () => {
    server.close(() => process.exit(0));
  });
}
