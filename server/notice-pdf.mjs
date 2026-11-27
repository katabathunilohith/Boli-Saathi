import {
  isMainThread,
  parentPort,
  Worker,
  workerData,
} from "node:worker_threads";

const MAX_PAGES = 32;
const MAX_TEXT = 40000;
const MAX_ILLUSTRATED_PAGES = 3; // Groq's vision model accepts three images per request.
let activeReaders = 0;

async function readPages(bytes) {
  const { PDFiumLibrary } = await import("@hyzyla/pdfium");
  const { default: jpeg } = await import("jpeg-js");
  const library = await PDFiumLibrary.init();
  let document;
  try {
    document = await library.loadDocument(bytes);
    const count = document.getPageCount();
    if (!count) return { error: "invalid_pdf" };
    if (count > MAX_PAGES) return { error: "pdf_limit" };
    const pages = [];
    const images = [];
    let textLength = 0;
    for (const page of document.pages()) {
      try {
        const text = page.getText().trim();
        textLength += text.length;
        if (textLength > MAX_TEXT) return { error: "pdf_limit" };
        const pageNumber = pages.length + 1;
        pages.push({ page: pageNumber, text });
        if (
          text &&
          Array.from(page.objects()).every((object) => object.type === "text")
        )
          continue;
        if (images.length >= MAX_ILLUSTRATED_PAGES)
          return { error: "pdf_limit" };
        const { originalWidth, originalHeight } = page.getOriginalSize();
        const scale = Math.min(
          2.5,
          1600 / Math.max(originalWidth, originalHeight),
        );
        const bitmap = await page.render({
          scale,
          renderFormFields: true,
          render: async (raw) => jpeg.encode(raw, 86).data,
        });
        images.push({
          page: pageNumber,
          url:
            "data:image/jpeg;base64," +
            Buffer.from(bitmap.data).toString("base64"),
        });
      } finally {
        page.close();
      }
    }
    return { pages, images };
  } finally {
    document?.destroy();
    library.destroy();
  }
}

if (!isMainThread && workerData?.noticePdf) {
  try {
    parentPort.postMessage(await readPages(workerData.noticePdf));
  } catch {
    parentPort.postMessage({ error: "invalid_pdf" });
  }
}

export async function prepareNoticePdf(bytes) {
  // Keep expensive or malformed PDFs from blocking HTTP requests or exhausting the host.
  if (activeReaders >= 2) return { error: "busy" };
  const worker = new Worker(new URL(import.meta.url), {
    workerData: { noticePdf: bytes },
    execArgv: [],
    resourceLimits: { maxOldGenerationSizeMb: 96 },
  });
  activeReaders++;
  let timer;
  try {
    return await new Promise((resolve) => {
      timer = setTimeout(() => resolve({ error: "pdf_limit" }), 8000);
      worker.once("message", resolve);
      worker.once("error", () => resolve({ error: "invalid_pdf" }));
      worker.once("exit", () => resolve({ error: "invalid_pdf" }));
    });
  } finally {
    clearTimeout(timer);
    try {
      await worker.terminate();
    } finally {
      activeReaders--;
    }
  }
}
