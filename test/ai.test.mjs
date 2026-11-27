import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { handleAI } from "../server/ai.mjs";
import { practice } from "../public/practice.js";
import { createDatabase, migrate } from "../server/db.mjs";

const userId = randomUUID();
const lesson = {
  mode: "homework",
  language: "te",
  prompt: "Help me explain pairs of objects.",
};
const defaultResponse = {
  choices: [
    {
      finish_reason: "stop",
      message: {
        role: "assistant",
        content: "రెండు బటన్‌లను పక్కపక్కన పెట్టండి.",
      },
    },
  ],
};
const notice = {
  mode: "notice",
  language: "hi",
  material: "कक्षा 6 के बच्चे शुक्रवार को पुस्तक लाएँ।",
};
function mockContext(payload = defaultResponse) {
  const requests = [],
    queries = [];
  return {
    user: { id: userId },
    env: { GROQ_API_KEY: "test-fixture-key", GROQ_MODEL: "test-model" },
    db: {
      query: async (sql, args) => {
        queries.push({ sql, args });
        return sql.includes("ai_daily_usage")
          ? { rows: [{ requests: 1 }] }
          : {
              rows: [
                { mode: "reading", sessions: "2", correct: "3", total: "4" },
                { sessions: "2", correct: "3", total: "4" },
              ],
            };
      },
    },
    fetch: async (url, init) => {
      requests.push({ url, init, body: JSON.parse(init.body) });
      return Response.json(payload);
    },
    requests,
    queries,
  };
}
function post(body, ctx, options = {}) {
  const req = new Request("https://app.test/api/ai", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
    ...options,
  });
  return handleAI(req, "/api/ai", ctx);
}
test("all six activities build language-specific instructions with bounded, stateless calls", async () => {
  for (const mode of Object.keys(practice.en)) {
    const ctx = mockContext();
    const fields = {
      ...lesson,
      mode,
      material: "A short lesson",
      history: [{ role: "user", text: "Explain this again" }],
    };
    const out = await post(fields, ctx);
    assert.equal(out.status, 200);
    assert.equal(out.headers.get("cache-control"), "no-store");
    const result = await out.json();
    assert.equal(result.answer, defaultResponse.choices[0].message.content);
    assert.deepEqual(result.sources, []);
    assert.equal(result.fresh, false);
    assert.equal(ctx.requests.length, 1);
    const { url, body, init } = ctx.requests[0];
    assert.equal(url, "https://api.groq.com/openai/v1/chat/completions");
    assert.equal(init.headers.Authorization, "Bearer test-fixture-key");
    assert.equal(body.store, undefined);
    assert.equal(body.model, "test-model");
    assert.equal(body.tools, undefined);
    assert.match(body.messages[0].content, /Telugu/);
    const upstreamInput = JSON.parse(body.messages[1].content);
    assert.equal(upstreamInput.material, fields.material);
    assert.deepEqual(upstreamInput.earlierConversation, fields.history);
  }
});
test("Tamil and Kannada sessions ask the provider for replies in the selected language", async () => {
  for (const [language, name] of [["ta-IN", "Tamil"], ["kn", "Kannada"]]) {
    const ctx = mockContext();
    assert.equal((await post({ ...lesson, language }, ctx)).status, 200);
    assert.ok(ctx.requests[0].body.messages[0].content.includes("Answer in " + name + "."));
  }
});
test("the server uses only the signed-in account to construct progress suggestions", async () => {
  const ctx = mockContext();
  const out = await post(
    {
      mode: "progress",
      language: "hi",
      userId: randomUUID(),
      savedExerciseTotals: { correct: 100 },
    },
    ctx,
  );
  assert.equal(out.status, 200);
  for (const { args } of ctx.queries) assert.equal(args[0], userId);
  const data = JSON.parse(ctx.requests[0].body.messages[1].content);
  assert.deepEqual(data.savedExerciseTotals.summary, {
    sessions: 2,
    correct: 3,
    total: 4,
  });
  assert.equal(data.savedExerciseTotals.activities[0].mode, "reading");
  assert.ok(!JSON.stringify(ctx.requests[0].body).includes(userId));
});
test("an image of a notice is sent as a vision input and stays out of web search", async () => {
  const ctx = mockContext();
  const image =
    "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAOiur5sAAAAASUVORK5CYII=";
  const out = await post({ mode: "notice", language: "te-IN", image }, ctx);
  assert.equal(out.status, 200);
  assert.equal(ctx.requests[0].body.model, "qwen/qwen3.8-27b");
  assert.deepEqual(ctx.requests[0].body.messages[1].content[1], {
    type: "image_url",
    image_url: { url: image },
  });
  assert.equal(ctx.requests[0].body.tools, undefined);
});
test("demo suggestions use validated browser totals and the demo allowance", async () => {
  const ctx = mockContext();
  const totals = {
    summary: { sessions: 1, correct: 2, total: 3 },
    modes: [],
    days: [],
  };
  const request = {
    mode: "progress",
    language: "hi",
    demoProgress: { sample: true },
  };
  let reservations = 0;
  ctx.readDemoProgress = (input) => (input?.sample === true ? totals : null);
  ctx.reserveAI = () => ++reservations <= 1;
  assert.equal((await post({ ...request, demoProgress: [] }, ctx)).status, 400);
  assert.equal(reservations, 0);
  assert.equal((await post(request, ctx)).status, 200);
  assert.equal((await post(request, ctx)).status, 429);
  assert.equal(ctx.queries.length, 0);
  assert.equal(ctx.requests.length, 1);
  const input = JSON.parse(ctx.requests[0].body.messages[1].content);
  assert.deepEqual(input.savedExerciseTotals.summary, totals.summary);
});
for (const [title, fields, error] of [
  ["empty content", { ...lesson, prompt: "  " }, "missing_prompt"],
  ["invalid mode", { ...lesson, mode: "toString" }, "invalid_mode"],
  ["wrong mode type", { ...lesson, mode: ["homework"] }, "invalid_mode"],
  ["unknown language", { ...lesson, language: "fr" }, "invalid_language"],
  ["invalid locale", { ...lesson, language: "hi-invalid" }, "invalid_language"],
  [
    "oversized question",
    { ...lesson, prompt: "a".repeat(1501) },
    "invalid_text",
  ],
  [
    "oversized material",
    { ...lesson, material: "a".repeat(12001) },
    "invalid_text",
  ],
  ["non-string prompt", { ...lesson, prompt: {} }, "invalid_text"],
  [
    "excess conversation",
    { ...lesson, history: Array(9).fill({ role: "user", text: "hello" }) },
    "invalid_history",
  ],
  [
    "invalid prior speaker",
    { ...lesson, history: [{ role: "system", text: "hello" }] },
    "invalid_history",
  ],
  [
    "empty prior turn",
    { ...lesson, history: [{ role: "user", text: "  " }] },
    "invalid_history",
  ],
  [
    "unsupported media",
    { ...lesson, image: "data:image/gif;base64,R0lGODlh" },
    "invalid_image",
  ],
  [
    "mislabeled media",
    {
      ...lesson,
      image:
        "data:image/jpeg;base64," +
        Buffer.from("plain text").toString("base64"),
    },
    "invalid_image",
  ],
  [
    "invalid base64",
    { ...lesson, image: "data:image/png;base64,!!!!" },
    "invalid_image",
  ],
  [
    "remote attachment",
    { ...lesson, image: "https://ncert.nic.in/cover.jpg" },
    "invalid_image",
  ],
  [
    "no notice material",
    { mode: "notice", language: "en", prompt: "What is the date?" },
    "missing_material",
  ],
  ["non-boolean search", { ...lesson, fresh: "false" }, "invalid_search"],
  [
    "search including private document",
    { ...lesson, material: "A private assignment", fresh: true },
    "private_material",
  ],
  [
    "search including private conversation",
    { ...lesson, history: [{ role: "user", text: "Prior turn" }], fresh: true },
    "private_material",
  ],
  ["search using notice", { ...notice, fresh: true }, "private_material"],
  [
    "search using progress",
    { mode: "progress", language: "en", fresh: true },
    "private_material",
  ],
  [
    "progress attachment",
    { mode: "progress", language: "en", material: "work" },
    "invalid_progress",
  ],
])
  test("rejects " + title + " before reserving quota", async () => {
    const ctx = mockContext(),
      out = await post(fields, ctx);
    assert.equal(out.status, 400);
    assert.equal((await out.json()).code, error);
    assert.equal(ctx.requests.length, 0);
    assert.equal(ctx.queries.length, 0);
  });
test("validates JSON, declared and streamed sizes, authentication, method and missing key", async () => {
  const ctx = mockContext();
  assert.equal(
    await handleAI(new Request("https://app.test/"), "/", ctx),
    null,
  );
  assert.equal(
    (await handleAI(new Request("https://app.test/api/ai"), "/api/ai", ctx))
      .status,
    405,
  );
  assert.equal((await post(lesson, { ...ctx, user: null })).status, 401);
  assert.equal(
    (await post(lesson, ctx, { headers: { "content-type": "text/plain" } }))
      .status,
    415,
  );
  assert.equal((await post(lesson, ctx, { body: "not json" })).status, 400);
  assert.equal(
    (
      await post(lesson, ctx, {
        headers: {
          "content-type": "application/json",
          "content-length": "5000000",
        },
      })
    ).status,
    413,
  );
  assert.equal(
    (await post(lesson, ctx, { body: "a".repeat(4_500_000) })).status,
    413,
  );
  assert.equal((await post(lesson, { ...ctx, env: {} })).status, 503);
  assert.equal(ctx.requests.length + ctx.queries.length, 0);
});
function searchPayload(url = "https://ncert.nic.in/textbook.php") {
  return {
    choices: [
      {
        finish_reason: "stop",
        message: {
          role: "assistant",
          content: "Try this official book " + url + "【1†L1-L3】.",
          executed_tools: [
            {
              name: "browser.search",
              type: "browser_search",
              index: 0,
              search_results: { results: [{ title: "NCERT textbook", url }] },
            },
            {
              name: "browser.open",
              type: "browser.open",
              index: 1,
              output: "L1: URL: " + url,
            },
          ],
        },
      },
    ],
  };
}
test("live materials require a completed Groq search and link only a returned, official resource", async () => {
  const ctx = mockContext(searchPayload());
  const out = await post({ ...lesson, fresh: true }, ctx);
  assert.equal(out.status, 200);
  const result = await out.json();
  assert.equal(result.fresh, true);
  assert.deepEqual(result.sources, [
    { title: "NCERT textbook", url: "https://ncert.nic.in/textbook.php" },
  ]);
  assert.equal(result.segments[1].text, "NCERT textbook");
  assert.equal(result.segments[1].url, result.sources[0].url);
  assert.equal(result.answer, "Try this official book NCERT textbook.");
  const body = ctx.requests[0].body;
  assert.equal(body.tools[0].type, "browser_search");
  assert.ok(body.search_settings.include_domains.includes("ncert.nic.in"));
  assert.equal(body.tool_choice, "required");
  assert.equal(body.model, "openai/gpt-oss-20b");
});
test("no invented freshness when search, official source, exact URL, or completion is missing", async () => {
  const noSearch = searchPayload();
  noSearch.choices[0].message.executed_tools.shift();
  const inventedUrl = searchPayload();
  inventedUrl.choices[0].message.content =
    "Try https://ncert.nic.in/nonexistent";
  const extraUrl = searchPayload();
  extraUrl.choices[0].message.content += " More at https://example.org/book";
  for (const payload of [
    noSearch,
    inventedUrl,
    extraUrl,
    defaultResponse,
    searchPayload("https://ncert.nic.in.example.org/"),
    searchPayload("http://ncert.nic.in/"),
    searchPayload("https://user@ncert.nic.in/"),
    { choices: [{ ...defaultResponse.choices[0], finish_reason: "length" }] },
    { choices: [] },
  ]) {
    const out = await post({ ...lesson, fresh: true }, mockContext(payload));
    assert.equal(out.status, 502);
    assert.equal((await out.json()).answer, undefined);
  }
});
test("handles provider failure, network timeout, empty response and exhausted quota", async () => {
  const ctx = mockContext();
  for (const [fetch, status] of [
    [async () => new Response("private provider error", { status: 429 }), 503],
    [async () => new Response("malformed response"), 502],
    [
      async () => {
        throw new DOMException("expired", "TimeoutError");
      },
      504,
    ],
    [
      async () => {
        throw new Error("network");
      },
      502,
    ],
    [
      async () =>
        Response.json({
          choices: [
            {
              finish_reason: "stop",
              message: { role: "assistant", refusal: "Refusal" },
            },
          ],
        }),
      422,
    ],
  ]) {
    const out = await post(lesson, { ...ctx, fetch });
    assert.equal(out.status, status);
    assert.ok(!(await out.text()).includes("private provider error"));
  }
  assert.equal(
    (await post(lesson, { ...ctx, db: { query: async () => ({ rows: [] }) } }))
      .status,
    429,
  );
  assert.equal(
    (
      await post(lesson, {
        ...ctx,
        db: {
          query: async () => {
            throw new Error("no connection");
          },
        },
      })
    ).status,
    503,
  );
  assert.equal(ctx.requests.length, 0);
});
test("exercise bank covers each mode in all supported languages with complete answer feedback", () => {
  for (const lang of ["en", "hi", "te", "ta", "kn"]) {
    assert.deepEqual(Object.keys(practice[lang]), [
      "notice",
      "homework",
      "question",
      "book",
      "reading",
      "practical",
    ]);
    for (const bank of Object.values(practice[lang])) {
      assert.equal(bank.length, 3);
      for (const { q, options, answer, why } of bank) {
        assert.equal(new Set(options).size, 3);
        assert.ok(q && why && Number.isInteger(answer) && options[answer]);
        if (lang !== "en") {
          const script = { hi: /\p{Script=Devanagari}/u, te: /\p{Script=Telugu}/u, ta: /\p{Script=Tamil}/u, kn: /\p{Script=Kannada}/u }[lang];
          assert.match(q, script);
          assert.match(why, script);
        }
      }
    }
  }
});
test(
  "PostgreSQL quota stays per-user and caps simultaneous requests",
  { skip: !process.env.TEST_DATABASE_URL },
  async () => {
    const db = await createDatabase(process.env.TEST_DATABASE_URL);
    const ids = [randomUUID(), randomUUID()];
    try {
      await migrate(db);
      for (const id of ids)
        await db.query(
          "INSERT INTO accounts(id,username,username_key,password_hash,language,terms_version) VALUES($1,$2,$2,'fixture','en','test')",
          [id, "quota-" + id],
        );
      const ctx = { ...mockContext(), db, user: { id: ids[0] } };
      const responses = await Promise.all(
        Array.from({ length: 27 }, () => post(lesson, ctx)),
      );
      assert.equal(
        responses.filter((response) => response.status === 200).length,
        24,
      );
      assert.equal(
        responses.filter((response) => response.status === 429).length,
        3,
      );
      assert.equal(ctx.requests.length, 24);
      assert.equal(
        (await post(lesson, { ...ctx, user: { id: ids[1] } })).status,
        200,
      );
    } finally {
      try {
        await db.query("DELETE FROM accounts WHERE id = ANY($1::uuid[])", [
          ids,
        ]);
      } finally {
        await db.end();
      }
    }
  },
);

const pdfUri = (bytes) =>
  "data:application/pdf;base64," + Buffer.from(bytes).toString("base64");

test("invalid PDF type, missing trailer, invalid encoding, wrong signature and over-limit PDFs fail before billing", async () => {
  const ctx = mockContext();
  for (const pdf of [
    "https://school.example/notice.pdf",
    pdfUri("%PDF-1.7"),
    pdfUri("Other format %%EOF"),
    1,
    "data:application/pdf;base64,@@@@",
    "data:application/pdf;base64,",
  ]) {
    const response = await post({ mode: "notice", language: "hi", pdf }, ctx);
    assert.equal(response.status, 400);
    assert.equal((await response.json()).code, "invalid_pdf");
  }
  const response = await post(
    {
      mode: "notice",
      language: "en",
      pdf: pdfUri(Buffer.alloc(3 * 1024 * 1024 + 1)),
    },
    ctx,
  );
  assert.equal(response.status, 413);
  assert.equal(ctx.requests.length + ctx.queries.length, 0);
});
