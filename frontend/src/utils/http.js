// Errors worth one more try: no response at all (network error or timeout,
// typical of a sleeping free-tier API) or a gateway/starting-up status.
export const isRetryable = (error) =>
  !error?.response || [502, 503, 504].includes(error.response.status);

export async function withRetry(
  request,
  {
    retries = 1,
    delayMs = 2000,
    wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
  } = {},
) {
  for (let attempt = 0; ; attempt += 1) {
    try {
      return await request(attempt);
    } catch (error) {
      if (attempt >= retries || !isRetryable(error)) throw error;
      await wait(delayMs);
    }
  }
}

// A 401 means an expired session, except on the login request itself,
// where it means a wrong username or password and must reach the form.
export const shouldEndSession = (error) =>
  error?.response?.status === 401 && !error.config?.url?.includes("/auth/login");
