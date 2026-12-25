import { Toast, type ToastManagerAddOptions } from "@base-ui/react/toast";
import type { ToastData, ToastType } from "@/baseUi/Toast";

type ToastOptions = ToastManagerAddOptions<ToastData> & {
  showClose?: boolean;
};

export const toastManager = /* @__PURE__ */ Toast.createToastManager<ToastData>();

function addToast(
  type: ToastType,
  { showClose = false, data, ...options }: ToastOptions,
) {
  return toastManager.add({ ...options, type, data: { ...data, showClose } });
}

export const toast = {
  success: (options: ToastOptions) => addToast("success", options),
  error: (options: ToastOptions) => addToast("error", options),
  info: (options: ToastOptions) => addToast("info", options),
  warning: (options: ToastOptions) => addToast("warning", options),
  close: toastManager.close,
};
