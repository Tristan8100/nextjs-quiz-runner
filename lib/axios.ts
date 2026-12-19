import axios, { AxiosError, type AxiosRequestConfig } from "axios";

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

export async function apiRequest<T>(
  path: string,
  options: AxiosRequestConfig & { token?: string } = {},
): Promise<T> {
  const { token, headers, ...config } = options;

  try {
    const response = await apiClient.request<T>({
      url: path,
      ...config,
      headers: {
        ...headers,
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });

    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      const message =
        error.response?.data?.message ??
        error.message ??
        "The API request failed";

      throw new ApiError(message, error.response?.status ?? 0);
    }

    throw error;
  }
}
