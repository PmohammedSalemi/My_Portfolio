"use client";

import { getExportFilename, getExportPngFilename } from "./portfolioDefaults";

const A4_CSS_WIDTH = 794; // exact A4 width at 96 DPI
const A4_CSS_HEIGHT = 1123; // exact A4 height at 96 DPI
const A4_PNG_WIDTH = 2480; // exact A4 portrait width at 300 DPI
const A4_PNG_HEIGHT = 3508; // exact A4 portrait height at 300 DPI

const PAGE_PAD_X = 36;
const PAGE_PAD_TOP = 26;
const PAGE_PAD_BOTTOM = 14;
const FOOTER_HEIGHT = 42;

function triggerBlobDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

async function waitForImages(container) {
  const imgs = Array.from(container.querySelectorAll("img"));
  await Promise.all(
    imgs.map((img) => {
      if (img.complete && img.naturalWidth > 0) return Promise.resolve();
      return new Promise((resolve) => {
        const timer = window.setTimeout(resolve, 6000);
        img.addEventListener(
          "load",
          () => {
            window.clearTimeout(timer);
            resolve();
          },
          { once: true }
        );
        img.addEventListener(
          "error",
          () => {
            window.clearTimeout(timer);
            img.style.visibility = "hidden";
            resolve();
          },
          { once: true }
        );
      });
    })
  );
}

function resolveLoadedFontFamily(lang) {
  const rootStyle = window.getComputedStyle(document.documentElement);
  if (lang === "ar") {
    const ibm = rootStyle.getPropertyValue("--font-ibm-arabic").trim();
    const cairo = rootStyle.getPropertyValue("--font-cairo").trim();
    return [ibm, cairo, '"IBM Plex Sans Arabic"', '"Cairo"', '"Segoe UI"', "Tahoma", "Arial", "sans-serif"]
      .filter(Boolean)
      .join(", ");
  }
  const inter = rootStyle.getPropertyValue("--font-inter").trim();
  const grotesk = rootStyle.getPropertyValue("--font-space-grotesk").trim();
  return [inter, grotesk, '"Inter"', '"Space Grotesk"', '"Segoe UI"', "Arial", "sans-serif"]
    .filter(Boolean)
    .join(", ");
}

function buildPaginatedA4Pages(rootEl, lang, fontFamily) {
  const isAr = lang === "ar";
  const footerText = rootEl.getAttribute("data-export-footer") || "";
  const blockEls = Array.from(rootEl.querySelectorAll('[data-export-block="true"]'));

  const blocks = blockEls.map((el) => {
    const rect = el.getBoundingClientRect();
    return {
      el,
      height: Math.ceil(rect.height),
      fullBleed: el.getAttribute("data-export-full-bleed") === "true",
      keepWithNext: el.getAttribute("data-export-keep-with-next") === "true",
      gapAfter: Math.max(0, Number(el.getAttribute("data-export-gap-after")) || 0),
    };
  });

  const pages = [];
  let current = null;

  const startNewPage = (isCover = false) => {
    const topPad = isCover ? 0 : PAGE_PAD_TOP;
    const maxHeight = A4_CSS_HEIGHT - FOOTER_HEIGHT - topPad - PAGE_PAD_BOTTOM;
    const page = { isCover, topPad, maxHeight, usedHeight: 0, items: [] };
    pages.push(page);
    current = page;
    return page;
  };

  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i];
    if (!current) {
      startNewPage(block.fullBleed);
    }

    const nextBlock = blocks[i + 1];
    // Prevent orphaned section headings at the bottom of an A4 page
    const requiredHeight =
      block.keepWithNext && nextBlock
        ? block.height + block.gapAfter + nextBlock.height
        : block.height;

    const remaining = current.maxHeight - current.usedHeight;
    if (current.items.length > 0 && requiredHeight > remaining) {
      startNewPage(false);
    }

    current.items.push(block);
    current.usedHeight += block.height + (i < blocks.length - 1 ? block.gapAfter : 0);
  }

  const pageBgColor = rootEl.getAttribute("data-export-bg") || "#ffffff";

  // Render real DOM page shells with exact A4 dimensions & true page numbers
  const wrapper = document.createElement("div");
  wrapper.setAttribute("aria-hidden", "true");
  wrapper.style.position = "fixed";
  wrapper.style.left = "-14000px";
  wrapper.style.top = "0px";
  wrapper.style.width = `${A4_CSS_WIDTH}px`;
  wrapper.style.backgroundColor = pageBgColor;
  wrapper.style.zIndex = "-1";
  wrapper.style.pointerEvents = "none";

  const totalPages = pages.length;
  const pageEls = pages.map((page, pageIndex) => {
    const pageEl = document.createElement("div");
    pageEl.setAttribute("data-rendered-page", "true");
    pageEl.setAttribute("dir", isAr ? "rtl" : "ltr");
    pageEl.style.width = `${A4_CSS_WIDTH}px`;
    pageEl.style.height = `${A4_CSS_HEIGHT}px`;
    pageEl.style.backgroundColor = pageBgColor;
    pageEl.style.color = "#111827";
    pageEl.style.fontFamily = fontFamily;
    pageEl.style.letterSpacing = "0px";
    pageEl.style.direction = isAr ? "rtl" : "ltr";
    pageEl.style.boxSizing = "border-box";
    pageEl.style.position = "relative";
    pageEl.style.overflow = "hidden";

    const bodyEl = document.createElement("div");
    bodyEl.style.paddingTop = `${page.topPad}px`;
    bodyEl.style.paddingBottom = `${PAGE_PAD_BOTTOM}px`;
    bodyEl.style.boxSizing = "border-box";

    page.items.forEach((item, idx) => {
      const clone = item.el.cloneNode(true);
      clone.style.boxSizing = "border-box";
      clone.style.width = "100%";
      if (!item.fullBleed) {
        clone.style.paddingLeft = `${PAGE_PAD_X}px`;
        clone.style.paddingRight = `${PAGE_PAD_X}px`;
      }
      if (idx < page.items.length - 1 && item.gapAfter > 0) {
        clone.style.marginBottom = `${item.gapAfter}px`;
      }
      bodyEl.appendChild(clone);
    });

    const footerEl = document.createElement("div");
    footerEl.setAttribute("dir", isAr ? "rtl" : "ltr");
    footerEl.style.position = "absolute";
    footerEl.style.left = "0px";
    footerEl.style.right = "0px";
    footerEl.style.bottom = "0px";
    footerEl.style.height = `${FOOTER_HEIGHT}px`;
    footerEl.style.borderTop = "1px solid #5A6070";
    footerEl.style.backgroundColor = "#F5F2EE";
    footerEl.style.paddingLeft = `${PAGE_PAD_X}px`;
    footerEl.style.paddingRight = `${PAGE_PAD_X}px`;
    footerEl.style.boxSizing = "border-box";
    footerEl.style.display = "table";
    footerEl.style.width = "100%";
    footerEl.style.fontSize = "11px";
    footerEl.style.color = "#5A6070";

    const footerRow = document.createElement("div");
    footerRow.style.display = "table-row";

    const leftCell = document.createElement("span");
    leftCell.style.display = "table-cell";
    leftCell.style.verticalAlign = "middle";
    leftCell.style.textAlign = isAr ? "right" : "left";
    leftCell.textContent = footerText;

    const rightCell = document.createElement("span");
    rightCell.style.display = "table-cell";
    rightCell.style.verticalAlign = "middle";
    rightCell.style.textAlign = isAr ? "left" : "right";
    rightCell.style.fontWeight = "700";
    rightCell.style.color = "#0A1E5A";
    rightCell.style.whiteSpace = "nowrap";
    rightCell.textContent = isAr
      ? `صفحة ${pageIndex + 1} من ${totalPages}`
      : `Page ${pageIndex + 1} of ${totalPages}`;

    footerRow.appendChild(leftCell);
    footerRow.appendChild(rightCell);
    footerEl.appendChild(footerRow);

    pageEl.appendChild(bodyEl);
    pageEl.appendChild(footerEl);
    wrapper.appendChild(pageEl);
    return pageEl;
  });

  document.body.appendChild(wrapper);
  return { wrapper, pageEls };
}

function normalizeCanvasToExactA4(sourceCanvas) {
  const out = document.createElement("canvas");
  out.width = A4_PNG_WIDTH;
  out.height = A4_PNG_HEIGHT;
  const ctx = out.getContext("2d");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, A4_PNG_WIDTH, A4_PNG_HEIGHT);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(sourceCanvas, 0, 0, A4_PNG_WIDTH, A4_PNG_HEIGHT);
  return out;
}

export async function downloadDocxFile({ type, lang, data }) {
  const res = await fetch(
    `/api/export?type=${encodeURIComponent(type)}&lang=${encodeURIComponent(lang)}&format=docx`,
    { cache: "no-store" }
  );
  if (!res.ok) {
    throw new Error(`DOCX export failed (${res.status})`);
  }
  const blob = await res.blob();
  const filename = getExportFilename(type, lang, "docx", data);
  triggerBlobDownload(blob, filename);
  return { filenames: [filename], pageCount: 1 };
}

export async function exportRenderedContainer({ container, type, lang, format, data }) {
  if (!container) {
    throw new Error("Export container missing");
  }

  const rootEl = container.querySelector('[data-export-root="true"]');
  if (!rootEl) {
    throw new Error("Export root missing");
  }

  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  // Apply concrete loaded font-family string (html2canvas ignores CSS var() fonts)
  const resolvedFontFamily = resolveLoadedFontFamily(lang);
  rootEl.style.fontFamily = resolvedFontFamily;

  await waitForImages(rootEl);
  // Let browser finalize Arabic glyph shaping & table layout measurements
  await new Promise((r) => window.requestAnimationFrame(() => window.requestAnimationFrame(r)));

  const { wrapper, pageEls } = buildPaginatedA4Pages(rootEl, lang, resolvedFontFamily);

  try {
    await waitForImages(wrapper);
    await new Promise((r) => window.requestAnimationFrame(() => window.requestAnimationFrame(r)));

    const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
      import("html2canvas"),
      import("jspdf"),
    ]);

    const captureScale = A4_PNG_WIDTH / A4_CSS_WIDTH; // ~3.1234 -> 2480 x 3508
    const a4Canvases = [];

    for (const pageEl of pageEls) {
      const rawCanvas = await html2canvas(pageEl, {
        scale: captureScale,
        width: A4_CSS_WIDTH,
        height: A4_CSS_HEIGHT,
        windowWidth: A4_CSS_WIDTH,
        windowHeight: A4_CSS_HEIGHT,
        useCORS: true,
        allowTaint: false,
        backgroundColor: pageBgColor,
        logging: false,
      });
      a4Canvases.push(normalizeCanvasToExactA4(rawCanvas));
    }

    if (format === "pdf") {
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
        compress: true,
      });
      const pdfW = pdf.internal.pageSize.getWidth();
      const pdfH = pdf.internal.pageSize.getHeight();

      a4Canvases.forEach((canvas, idx) => {
        if (idx > 0) pdf.addPage();
        const imgData = canvas.toDataURL("image/jpeg", 0.92);
        pdf.addImage(imgData, "JPEG", 0, 0, pdfW, pdfH, undefined, "FAST");
      });

      const filename = getExportFilename(type, lang, "pdf", data);
      pdf.save(filename);
      return { filenames: [filename], pageCount: a4Canvases.length };
    }

    // PNG: download each A4 page separately as an exact 2480 x 3508 px PNG
    const filenames = [];
    for (let i = 0; i < a4Canvases.length; i++) {
      const blob = await new Promise((resolve) => a4Canvases[i].toBlob(resolve, "image/png", 1));
      if (!blob) {
        throw new Error(`PNG generation failed on page ${i + 1}`);
      }
      const filename = getExportPngFilename(type, lang, i + 1);
      filenames.push(filename);
      triggerBlobDownload(blob, filename);
      // Small spacing so browsers reliably save every numbered page
      if (i < a4Canvases.length - 1) {
        await new Promise((r) => window.setTimeout(r, 350));
      }
    }

    return { filenames, pageCount: filenames.length };
  } finally {
    wrapper.remove();
  }
}
