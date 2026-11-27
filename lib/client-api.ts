export async function readError(response: Response): Promise<string> {
  const payload = await response.json().catch(() => null);
  return payload?.error?.message ?? "Request failed.";
}

export async function readJson<T>(response: Response): Promise<T> {
  return (await response.json()) as T;
}
