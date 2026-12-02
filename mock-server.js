const http = require("http")

const DATA_SOURCES = [
  {
    id: "ds1",
    name: "Loki",
    type: "loki",
    url: "http://loki:3100",
    status: "connected",
    createdAt: "2026-12-01T00:00:00Z",
    updatedAt: null,
  },
]

const FIELDS = {
  fields: [
    { name: "app", kind: "label" },
    { name: "env", kind: "label" },
    { name: "service", kind: "label" },
  ],
}

const VALUES = {
  values: [
    { value: "api", count: 42 },
    { value: "api-gateway", count: 17 },
    { value: "web", count: 9 },
  ],
}

const USER = {
  id: "user1",
  name: "Test User",
  email: "test@example.com",
  emailVerified: true,
  image: null,
  createdAt: "2026-01-01T00:00:00Z",
  updatedAt: "2026-01-01T00:00:00Z",
}

const SESSION = {
  id: "sess1",
  userId: "user1",
  token: "tok1",
  expiresAt: "2030-01-01T00:00:00Z",
  createdAt: "2026-01-01T00:00:00Z",
  updatedAt: "2026-01-01T00:00:00Z",
  ipAddress: "127.0.0.1",
  userAgent: "Playwright",
  activeOrganizationId: "org1",
}

const ORGANIZATION = {
  id: "org1",
  name: "Test Org",
  slug: "test-org",
  createdAt: "2026-01-01T00:00:00Z",
  updatedAt: "2026-01-01T00:00:00Z",
  metadata: null,
  members: [
    {
      id: "mem1",
      organizationId: "org1",
      userId: "user1",
      role: "owner",
      createdAt: "2026-01-01T00:00:00Z",
      user: USER,
    },
  ],
  invitations: [],
  teams: [],
}

function send(res, status, body, headers = {}) {
  const payload = body === undefined ? "" : JSON.stringify(body)
  res.writeHead(status, {
    "content-type": "application/json",
    "access-control-allow-origin": "http://localhost:3000",
    "access-control-allow-credentials": "true",
    "access-control-allow-headers": "content-type, authorization",
    "access-control-allow-methods": "GET,POST,PUT,PATCH,DELETE,OPTIONS",
    ...headers,
  })
  res.end(payload)
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, "http://localhost:3999")
  const p = url.pathname
  console.log(req.method, p, url.search)

  if (req.method === "OPTIONS") {
    send(res, 204)
    return
  }

  if (p === "/api/auth/get-session") {
    send(res, 200, { session: SESSION, user: USER })
    return
  }
  if (p === "/api/auth/organization/get-full-organization") {
    send(res, 200, ORGANIZATION)
    return
  }
  if (p.startsWith("/api/auth/")) {
    send(res, 200, {})
    return
  }
  if (p === "/api/data-sources") {
    send(res, 200, DATA_SOURCES)
    return
  }
  if (p === "/api/variables/tree" || p === "/api/variables") {
    send(res, 200, [])
    return
  }
  if (/^\/api\/data-sources\/[^/]+\/logs\/fields\/[^/]+\/values$/.test(p)) {
    send(res, 200, VALUES)
    return
  }
  if (/^\/api\/data-sources\/[^/]+\/logs\/fields$/.test(p)) {
    send(res, 200, FIELDS)
    return
  }
  send(res, 200, {})
})

server.listen(3999, "127.0.0.1", () => {
  console.log("mock API on http://127.0.0.1:3999")
})
