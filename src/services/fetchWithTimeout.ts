/**
 * Resilient fetch wrapper with an AbortController timeout.
 * Prevents requests from hanging indefinitely when backend servers are cold-starting or offline.
 */
export async function fetchWithTimeout(
  url: string,
  timeoutMs: number = 3500,
  init?: RequestInit
): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => {
    controller.abort();
  }, timeoutMs);

  try {
    const response = await fetch(url, {
      ...init,
      credentials: "include",
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    return response;
  } catch (error) {
    clearTimeout(timeoutId);
    throw error;
  }
}
