import { chromium } from "playwright";
import assert from "node:assert/strict";
import { cleanImage } from "../content.mjs";

// Never copy the original file. Only pixels drawn to an opaque canvas survive.
export async function optimize(file) {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ offline: true });
    await page.setContent('<input type="file">');
    await page.setInputFiles("input", file);
    const result = await page.locator("input").evaluate(async (input) => {
      const image = await createImageBitmap(input.files[0], {
        imageOrientation: "from-image",
      });
      const canvas = document.createElement("canvas");
      for (const bound of [1600, 1280, 960]) {
        const scale = Math.min(1, bound / Math.max(image.width, image.height));
        canvas.width = Math.round(image.width * scale);
        canvas.height = Math.round(image.height * scale);
        const ctx = canvas.getContext("2d", { alpha: false });
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
        const data = canvas.toDataURL("image/webp", 0.82);
        if (data.length < 800000)
          return { width: canvas.width, height: canvas.height, data };
      }
    });
    assert(result, "Resize source before import");
    // Chromium can add a color profile. Retain only the opaque pixel frame.
    const encoded = Buffer.from(result.data.split(",")[1], "base64");
    let bytes;
    for (let i = 12; i < encoded.length;) {
      const size = encoded.readUInt32LE(i + 4);
      const end = i + 8 + size + (size % 2);
      if (["VP8 ", "VP8L"].includes(encoded.toString("ascii", i, i + 4))) {
        bytes = Buffer.concat([
          encoded.subarray(0, 12),
          encoded.subarray(i, end),
        ]);
        bytes.writeUInt32LE(bytes.length - 8, 4);
        break;
      }
      i = end;
    }
    assert(bytes, "Image conversion failed");
    return {
      bytes,
      file: cleanImage(bytes),
      width: result.width,
      height: result.height,
    };
  } finally {
    await browser.close();
  }
}
