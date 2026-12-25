import { Toast } from "@base-ui/react/toast";
import { CheckCircle2, XCircle, Info, AlertTriangle, X } from "lucide-react";
import type { ReactNode } from "react";
import { toastManager } from "@/utils/toast";
import "./style.css";

const icons = {
  success: CheckCircle2,
  error: XCircle,
  info: Info,
  warning: AlertTriangle,
};

export type ToastType = keyof typeof icons;

export interface ToastData {
  showClose?: boolean;
  [key: string]: unknown;
}

interface ToastItemProps {
  toast: Toast.Root.ToastObject<ToastData>;
}

function ToastItem({ toast }: ToastItemProps) {
  const type = (toast.type || "info") as ToastType;
  const Icon = icons[type] || Info;

  return (
    <Toast.Root
      toast={toast}
      swipeDirection="up"
      className="custom-toast bg-[#FFF]/30 backdrop-blur-sm   shadow-xl shadow-black/30 "
    >
      <Toast.Content className="custom-toast-content">
        <Icon className={`toast-icon toast-${type}`} size={20} />

        <div className="toast-text">
          <Toast.Title className="toast-title" />
          <Toast.Description className="toast-description" />
        </div>

        {toast.data?.showClose && (
          <Toast.Close className="toast-close" aria-label="关闭提示">
            <X size={16} aria-hidden="true" />
          </Toast.Close>
        )}
      </Toast.Content>
    </Toast.Root>
  );
}

function ToastList() {
  const { toasts } = Toast.useToastManager<ToastData>();

  return (
    <>
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} />
      ))}
    </>
  );
}

export function ToastProvider({ children }: { children: ReactNode }) {
  return (
    <Toast.Provider toastManager={toastManager} timeout={3000} limit={5}>
      {children}

      <Toast.Portal>
        <Toast.Viewport className="custom-toast-viewport">
          <ToastList />
        </Toast.Viewport>
      </Toast.Portal>
    </Toast.Provider>
  );
}

// 统一导出 Base UI API
export { Toast };
