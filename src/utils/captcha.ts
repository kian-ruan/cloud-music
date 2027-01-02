// captcha-ocr.ts
import { createWorker, PSM, type Worker } from "tesseract.js";

class CaptchaOCR {
  private worker: Worker | null = null;

  async init() {
    if (this.worker) return;

    this.worker = await createWorker("eng");

    await this.worker.setParameters({
      tessedit_char_whitelist:
        "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ",
      tessedit_pageseg_mode: PSM.SINGLE_LINE,
    });
  }

  async recognize(base64: string): Promise<string> {
    await this.init();

    const result = await this.worker!.recognize(base64);

    return result.data.text.replace(/[^a-zA-Z0-9]/g, "").trim();
  }

  async destroy() {
    await this.worker?.terminate();
    this.worker = null;
  }
}

export const captchaOCR = new CaptchaOCR();
