// A small stand-in for Supabase for the automated tests: login, the tables "files" and "history",
// and file storage, all kept in memory. It answers only the requests this site makes.
// Any email logs in with the password "Test-1". It repeats the main access rules from
// supabase/migrations, but the real rules live in Supabase.
import { createServer } from "node:http";
import { createHash, generateKeyPairSync, randomUUID, sign } from "node:crypto";

const { privateKey, publicKey } = generateKeyPairSync("ec", { namedCurve: "P-256" });
const KEY_ID = "test-key";
const users = new Map(); // email -> user
const tables = { files: [], history: [] };
const objects = new Map(); // path -> { type, content }
const unfinished = new Map(); // resumable upload id -> { path, type, length, content }

const base64url = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");

function createSession(email) {
  if (!users.has(email)) {
    users.set(email, { id: randomUUID(), aud: "authenticated", role: "authenticated", email, app_metadata: {}, user_metadata: {}, created_at: new Date().toISOString() });
  }
  const user = users.get(email);
  const now = Math.floor(Date.now() / 1000);
  const claims = { sub: user.id, email, aud: "authenticated", role: "authenticated", iat: now, exp: now + 3600 };
  const unsigned = `${base64url({ alg: "ES256", typ: "JWT", kid: KEY_ID })}.${base64url(claims)}`;
  const signature = sign("sha256", Buffer.from(unsigned), { key: privateKey, dsaEncoding: "ieee-p1363" });
  return {
    access_token: `${unsigned}.${signature.toString("base64url")}`,
    token_type: "bearer",
    expires_in: 3600,
    expires_at: claims.exp,
    refresh_token: createHash("sha256").update(email).digest("hex"),
    user,
  };
}

function userIdOf(request) {
  try {
    const token = request.headers.authorization.replace("Bearer ", "");
    return JSON.parse(Buffer.from(token.split(".")[1], "base64url")).sub;
  } catch {
    return undefined; // a guest: the site sends its public key instead of a login token
  }
}

async function readBody(request) {
  const parts = [];
  for await (const part of request) parts.push(part);
  return Buffer.concat(parts);
}

const server = createServer(async (request, response) => {
  const url = new URL(request.url, `http://${request.headers.host}`);
  const { method } = request;
  const path = decodeURIComponent(url.pathname);
  const userId = userIdOf(request);
  const body = await readBody(request);

  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": request.headers["access-control-request-headers"] ?? "*",
    "Access-Control-Allow-Methods": "GET, HEAD, POST, PATCH, DELETE, OPTIONS",
    "Access-Control-Expose-Headers": "*, Location, Upload-Offset, Upload-Length, Tus-Resumable",
  };
  const send = (status, content, extra = {}) => {
    const isJson = content !== undefined && !Buffer.isBuffer(content);
    response.writeHead(status, { ...headers, ...(isJson && { "Content-Type": "application/json" }), ...extra });
    response.end(isJson ? JSON.stringify(content) : content);
  };
  const refuse = () => send(403, { code: "42501", message: "new row violates row-level security policy" });

  if (method === "OPTIONS") return send(204);
  if (path === "/health") return send(200, {});

  // Login
  if (path === "/auth/v1/.well-known/jwks.json") {
    return send(200, { keys: [{ ...publicKey.export({ format: "jwk" }), kid: KEY_ID, alg: "ES256", use: "sig", key_ops: ["verify"] }] });
  }
  if (path === "/auth/v1/token") {
    const { email, password } = JSON.parse(body);
    if (password !== "Test-1") return send(400, { code: 400, error_code: "invalid_credentials", msg: "Invalid login credentials" });
    return send(200, createSession(email));
  }
  if (path === "/auth/v1/user") return send(200, [...users.values()].find((user) => user.id === userId));
  if (path === "/auth/v1/logout") return send(204);

  // Tables
  if (path === "/rest/v1/files" || path === "/rest/v1/history") {
    const name = path.split("/").pop();
    const owner = name === "files" ? "owner_id" : "user_id";
    if (name === "history" && !userId) return refuse();
    const filters = [...url.searchParams].filter(([, value]) => value.startsWith("eq."));
    const matches = (row) =>
      filters.every(([column, value]) => row[column] === value.slice(3)) &&
      ((name === "files" && method === "GET") || row[owner] === userId);

    if (method === "GET") return send(200, tables[name].filter(matches).reverse());
    if (!userId) return refuse();
    if (method === "POST") {
      const row = { id: randomUUID(), created_at: new Date().toISOString(), ...JSON.parse(body), [owner]: userId };
      if (tables[name].some((other) => other.id === row.id)) return send(409, { code: "23505", message: "duplicate key" });
      if (name === "files" && !(row.storage_path.startsWith(`${userId}/`) && objects.has(row.storage_path))) return refuse();
      tables[name].push(row);
      return send(201);
    }
    if (method === "DELETE") {
      tables[name] = tables[name].filter((row) => !matches(row));
      return send(204);
    }
  }

  // Files: resumable upload (tus protocol)
  if (path === "/storage/v1/upload/resumable" && method === "POST") {
    const metadata = Object.fromEntries(
      request.headers["upload-metadata"].split(",").map((pair) => {
        const [key, value] = pair.split(" ");
        return [key, Buffer.from(value, "base64").toString()];
      }),
    );
    if (!userId || !metadata.objectName.startsWith(`${userId}/`)) return refuse();
    const id = randomUUID();
    const upload = { path: metadata.objectName, type: metadata.contentType, length: Number(request.headers["upload-length"]), content: body };
    unfinished.set(id, upload);
    if (upload.content.length === upload.length) objects.set(upload.path, upload);
    return send(201, undefined, {
      Location: `http://${request.headers.host}/storage/v1/upload/resumable/${id}`,
      "Upload-Offset": upload.content.length,
      "Tus-Resumable": "1.0.0",
    });
  }
  if (path.startsWith("/storage/v1/upload/resumable/")) {
    const upload = unfinished.get(path.split("/").pop());
    if (!upload) return send(404, { message: "not found" });
    if (method === "PATCH") {
      if (Number(request.headers["upload-offset"]) !== upload.content.length) return send(409, { message: "wrong offset" });
      upload.content = Buffer.concat([upload.content, body]);
      if (upload.content.length === upload.length) objects.set(upload.path, upload);
    }
    return send(method === "PATCH" ? 204 : 200, undefined, {
      "Upload-Offset": upload.content.length,
      "Upload-Length": upload.length,
      "Tus-Resumable": "1.0.0",
    });
  }

  // Files: small upload (previews), download, delete
  if (path === "/storage/v1/object/files" && method === "DELETE") {
    const { prefixes } = JSON.parse(body);
    const own = prefixes.filter((name) => name.startsWith(`${userId}/`) && objects.delete(name));
    return send(200, own.map((name) => ({ name })));
  }
  if (path.startsWith("/storage/v1/object/public/files/")) {
    const object = objects.get(path.replace("/storage/v1/object/public/files/", ""));
    return object ? send(200, object.content, { "Content-Type": object.type }) : send(404, { message: "not found" });
  }
  if (path.startsWith("/storage/v1/object/files/") && method === "POST") {
    const name = path.replace("/storage/v1/object/files/", "");
    if (!userId || !name.startsWith(`${userId}/`)) return refuse();
    // The browser sends a form with the picture inside. The site sends only JPG here, so find where it starts.
    const content = body.subarray(body.indexOf(Buffer.from([0xff, 0xd8, 0xff])));
    objects.set(name, { type: "image/jpeg", content });
    return send(200, { Id: randomUUID(), Key: `files/${name}` });
  }

  send(404, { message: `Not in the stand-in: ${method} ${path}` });
});

server.listen(Number(process.env.PORT ?? 54321), "127.0.0.1");
