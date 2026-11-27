import test from "node:test";
import assert from "node:assert/strict";
import { handleAI } from "../server/ai.mjs";

function noticePdf(streams) {
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    `<< /Type /Pages /Kids [${streams.map((_, i) => 4 + 2 * i + " 0 R").join(" ")}] /Count ${streams.length} >>`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
  ];
  for (const stream of streams) {
    objects.push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 300 200] /Resources << /Font << /F1 3 0 R >> >> /Contents ${objects.length + 2} 0 R >>`,
      `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
    );
  }
  let file = "%PDF-1.4\n";
  const offsets = [];
  for (const [index, obj] of objects.entries()) {
    offsets.push(file.length);
    file += `${index + 1} 0 obj\n${obj}\nendobj\n`;
  }
  const start = file.length;
  file += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const offset of offsets)
    file += String(offset).padStart(10, "0") + " 00000 n \n";
  file += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${start}\n%%EOF\n`;
  return "data:application/pdf;base64," + Buffer.from(file).toString("base64");
}

const textPage = "BT /F1 12 Tf 20 100 Td (Bring your book on Friday.) Tj ET";
// A raster-only page, like a short scanned notice.
const scanPage =
  "q 80 0 0 80 20 30 cm BI /W 1 /H 1 /BPC 8 /CS /RGB /F /AHx ID ff1122> EI Q";

function session() {
  const sent = [];
  let reserved = 0;
  const ctx = {
    user: { id: "test" },
    env: { GROQ_API_KEY: "fixture" },
    db: {
      query: async () => {
        reserved++;
        return { rows: [{}] };
      },
    },
    fetch: async (_, options) => {
      sent.push(JSON.parse(options.body));
      return Response.json({
        choices: [
          {
            finish_reason: "stop",
            message: { role: "assistant", content: "Check the notice." },
          },
        ],
      });
    },
  };
  function ask(fields) {
    return handleAI(
      new Request("https://school.example/api/ai", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          mode: "notice",
          language: "en",
          prompt: "Which class?",
          ...fields,
        }),
      }),
      "/api/ai",
      ctx,
    );
  }
  return { sent, ask, reserved: () => reserved };
}

test("all text pages of a notice reach Groq privately as exact source material", async () => {
  const { ask, sent, reserved } = session();
  const pdf = noticePdf(Array(4).fill(textPage));
  assert.equal((await ask({ pdf })).status, 200);
  const [body] = sent;
  assert.equal(body.model, "openai/gpt-oss-20b");
  assert.equal(body.tools, undefined);
  assert.equal(body.store, undefined);
  assert.deepEqual(
    JSON.parse(body.messages[1].content).noticePages,
    Array.from({ length: 4 }, (_, i) => ({
      page: i + 1,
      text: "Bring your book on Friday.",
    })),
  );
  assert.ok(!JSON.stringify(body).includes(pdf));
  assert.equal(reserved(), 1);
});

test("mixed text and scanned notices include page numbers and private vision input", async () => {
  const { ask, sent } = session();
  const pdf = noticePdf([textPage, scanPage]);
  assert.equal((await ask({ pdf })).status, 200);
  const [body] = sent;
  assert.equal(body.model, "qwen/qwen3.8-27b");
  assert.equal(body.tools, undefined);
  const [text, label, image] = body.messages[1].content;
  assert.deepEqual(JSON.parse(text.text).noticePages[0], {
    page: 1,
    text: "Bring your book on Friday.",
  });
  assert.match(label.text, /page 2/);
  assert.equal(image.type, "image_url");
  assert.match(image.image_url.url, /^data:image\/jpeg;base64,\/9j\//);
});

test("rejects incomplete PDFs, mixed attachments, public lookup and excessive scans before quota", async () => {
  const { ask, sent, reserved } = session();
  const pdf = noticePdf([textPage]);
  for (const fields of [
    { pdf, fresh: true },
    { pdf, mode: "book" },
    { pdf, image: "data:image/jpeg;base64,/9j/" },
    { pdf: "data:application/pdf;base64,YWJj" },
    {
      pdf:
        "data:application/pdf;base64," +
        Buffer.from("%PDF-1.7\n%%EOF").toString("base64"),
    },
    { pdf: null },
  ])
    assert.equal((await ask(fields)).status, 400);

  const tooMany = await ask({ pdf: noticePdf(Array(4).fill(scanPage)) });
  assert.equal(tooMany.status, 413);
  assert.equal((await tooMany.json()).code, "pdf_limit");
  assert.equal(sent.length + reserved(), 0);
});
