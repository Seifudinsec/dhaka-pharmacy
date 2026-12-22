import { isRetryable, withRetry, shouldEndSession } from "./http";

const err = (status, url = "/sales") =>
  status ? { response: { status }, config: { url } } : { config: { url } };

test("network errors, timeouts and 502/503/504 are retryable", () => {
  expect(isRetryable(err())).toBe(true);
  [502, 503, 504].forEach((s) => expect(isRetryable(err(s))).toBe(true));
});

test("client errors such as a wrong password are not retried", () => {
  [400, 401, 403, 500].forEach((s) => expect(isRetryable(err(s))).toBe(false));
});

test("withRetry retries once after a cold-start failure, then succeeds", async () => {
  let calls = 0;
  const result = await withRetry(
    async () => {
      calls += 1;
      if (calls === 1) throw err(503);
      return "ok";
    },
    { wait: async () => {} },
  );
  expect(result).toBe("ok");
  expect(calls).toBe(2);
});

test("withRetry does not retry a wrong password", async () => {
  let calls = 0;
  await expect(
    withRetry(async () => {
      calls += 1;
      throw err(401, "/auth/login");
    }, { wait: async () => {} }),
  ).rejects.toEqual(err(401, "/auth/login"));
  expect(calls).toBe(1);
});

test("a 401 from the login request does not end the session", () => {
  expect(shouldEndSession(err(401, "/auth/login"))).toBe(false);
  expect(shouldEndSession(err(401, "/sales"))).toBe(true);
  expect(shouldEndSession(err(403, "/sales"))).toBe(false);
});
