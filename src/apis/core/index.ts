// import { toast } from "@/utils/toast";

type ApiMethod = "GET" | "POST";
type ResponseType = "json" | "text";
type BodyType = "json" | "form";

interface ApiRequest {
  path: string;
  baseUrl: string;
  method?: ApiMethod;
  params?: Record<string, string | number | boolean>;
  data?: Record<string, unknown>;
  bodyType?: BodyType;
  responseType?: ResponseType;
}

export const CROS_PROXY_BASE_URL = "https://cors.tools";

export type ApiResponse<T = unknown> = {
  code: number;
  data: T;
  error?: string;
};

// 仅允许请求指定 API 域名
export function buildUrl(data: {
  path: string;
  params?: ApiRequest["params"];
  baseUrl: string;
}): string {
  const { path, params, baseUrl } = data;
  const url = new URL(path, baseUrl);

  if (!baseUrl) {
    throw new Error("Invalid API URL");
  }

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      url.searchParams.set(key, String(value));
    });
  }

  return url.toString();
}

export async function requestApi<T = unknown>(config: ApiRequest): Promise<T> {
  const {
    path,
    method = "GET",
    params,
    data,
    bodyType = "json",
    responseType = "json",
    baseUrl,
  } = config;
  const url = buildUrl({ path, params, baseUrl: baseUrl });

  const headers: Record<string, string> = {};

  let body: string | undefined;

  if (method === "POST" && data) {
    if (bodyType === "form") {
      headers["Content-Type"] =
        "application/x-www-form-urlencoded; charset=UTF-8";

      body = new URLSearchParams(
        Object.entries(data).map(([key, value]) => [key, String(value)]),
      ).toString();
    } else {
      headers["Content-Type"] = "application/json";
      body = JSON.stringify(data);
    }
  }

  const response = await fetch(url, {
    method,
    headers,
    body,
    credentials: "omit",
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  }

  if (responseType === "text") {
    return (await response.text()) as T;
  }

  return (await response.json()) as T;
}

function getErrorMessage(error: unknown): string {
  if (typeof error === "string" && error.trim()) {
    return error;
  }
  if (typeof error === "object" && error !== null) {
    const details = error as Record<string, unknown>;
    for (const key of ["error", "message", "msg"]) {
      const value = details[key];
      if (typeof value === "string" && value.trim()) {
        return value;
      }
    }
  }
  return "接口请求失败，请稍后重试";
}

async function sendRequest<T>(
  payload: ApiRequest,
): Promise<ApiResponse<T> & T> {
  try {
    return await requestApi(payload);
  } catch (error) {
    const description = getErrorMessage(error);
    console.error(description)
    // 相同错误在自动重试时更新原提示，避免重复叠放。
    // toast.error({
    //   id: `api-error:${description}`,
    //   description: `请求失败,${description}`,
    // });
    throw error;
  }
}

// GET JSON
export function getJson<T = unknown>(
  path: string,
  options: Omit<ApiRequest, "path">,
): Promise<ApiResponse<T>> {
  return sendRequest<T>({
    path,
    method: "GET",
    responseType: "json",
    ...options,
  });
}

export function getText<T = unknown>(
  path: string,
  options: Omit<ApiRequest, "path">,
): Promise<T> {
  return sendRequest<T>({
    path,
    method: "GET",
    responseType: "text",
    ...options,
  });
}

// POST JSON
export function postJson<T = unknown>(
  path: string,
  options: Omit<ApiRequest, "path">,
): Promise<ApiResponse<T>> {
  return sendRequest<T>({
    path,
    method: "POST",
    bodyType: "json",
    responseType: "json",
    ...options,
  });
}

// POST Form
export function postForm<T = unknown>(
  path: string,
  options: Omit<ApiRequest, "path">,
): Promise<ApiResponse<T>> {
  return sendRequest<T>({
    path,
    method: "POST",
    bodyType: "form",
    responseType: "json",
    ...options,
  });
}
