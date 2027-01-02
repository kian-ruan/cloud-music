// captcha-ocr.ts
import type { Worker } from "tesseract.js";

class CaptchaOCR {
  private worker: Worker | null = null;
  private initPromise: Promise<void> | null = null;

  async init() {
    if (this.worker) return;

    // 防止并发调用时重复创建 Worker
    if (this.initPromise) {
      return this.initPromise;
    }

    this.initPromise = (async () => {
      const { createWorker, PSM } = await import("tesseract.js");

      this.worker = await createWorker("eng");

      await this.worker.setParameters({
        tessedit_char_whitelist:
          "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ",
        tessedit_pageseg_mode: PSM.SINGLE_LINE,
      });
    })();

    try {
      await this.initPromise;
    } catch (error) {
      this.worker = null;
      throw error;
    } finally {
      this.initPromise = null;
    }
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