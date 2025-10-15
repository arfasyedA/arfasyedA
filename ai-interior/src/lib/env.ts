import "server-only";

export function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value || value.trim() === "") {
    throw new Error(`Missing environment variable: ${name}`);
  }
  return value;
}

export function getOpenAIKey(): string {
  return requireEnv("OPENAI_API_KEY");
}
