import { toast } from "@/utils/toast";

const API_BASE_URL = "https://puduoduo.top";

type ApiMethod = "GET" | "POST";
type ResponseType = "json" | "text";
type BodyType = "json" | "form";

interface ApiRequest {
  path: string;
  method?: ApiMethod;
  params?: Record<string, string | number | boolean>;
  data?: Record<string, unknown>;
  bodyType?: BodyType;
  responseType?: ResponseType;
}


export type ApiResponse<T = unknown> = {
  code: number;
  data: T;
  error?: string;
};

// 仅允许请求指定 API 域名
function buildUrl(path: string, params?: ApiRequest["params"]): string {
  const url = new URL(path, API_BASE_URL);

  if (url.origin !== API_BASE_URL) {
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
  } = config;

  const url = buildUrl(path, params);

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

// 播放器页面调用 Background 的统一入口
async function sendRequest<T>(payload: ApiRequest): Promise<ApiResponse<T>> {
  try {
    const response: ApiResponse<T> | undefined = await requestApi(payload);
    console.log("rjq ~ sendRequest ~ response:", response);
    if (!response?.data) {
      throw new Error("接口返回的数据为空");
    }
    if (response.code !== 200) {
      throw response.data;
    }
    return response;
  } catch (error) {
    const description = getErrorMessage(error);
    // 相同错误在自动重试时更新原提示，避免重复叠放。
    toast.error({
      id: `api-error:${description}`,
      title: "请求失败",
      description,
    });
    throw error;
  }
}

// GET JSON
export function get<T = unknown>(
  path: string,
  params?: ApiRequest["params"],
): Promise<ApiResponse<T>> {
  return sendRequest<T>({
    path,
    method: "GET",
    params,
    responseType: "json",
  });
}

// POST JSON
export function post<T = unknown>(
  path: string,
  data?: Record<string, unknown>,
): Promise<ApiResponse<T>> {
  return sendRequest<T>({
    path,
    method: "POST",
    data,
    bodyType: "json",
    responseType: "json",
  });
}

// POST Form
export function postForm<T = unknown>(
  path: string,
  data?: Record<string, unknown>,
): Promise<ApiResponse<T>> {
  return sendRequest<T>({
    path,
    method: "POST",
    data,
    bodyType: "form",
    responseType: "json",
  });
}
