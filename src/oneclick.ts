import crypto from "node:crypto";

export class OneClickError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly code?: string,
    public readonly retryAfter?: number
  ) {
    super(message);
    this.name = "OneClickError";
  }
}

export interface SendEmailInput {
  to: string;
  subject: string;
  text?: string;
  html?: string;
  reply_to?: string;
  from_name?: string;
  idempotencyKey?: string;
}

export interface SendEmailResponse {
  status: "sent";
  to: string;
  quota_remaining: number;
  replayed: boolean;
}

export class OneClickClient {
  private readonly baseUrl: string;
  private readonly apiKey: string;

  constructor(options?: { baseUrl?: string; apiKey?: string }) {
    this.baseUrl = (options?.baseUrl || process.env.ONECLICK_API_URL || "https://oneclick-baas.com").replace(/\/+$/, "");
    this.apiKey = options?.apiKey || process.env.ONECLICK_API_KEY || "";

    if (!this.apiKey) {
      throw new Error("Missing ONECLICK_API_KEY environment variable.");
    }
  }

  private async request<T>(path: string, init: RequestInit & { timeoutMs?: number } = {}): Promise<{ data: T; headers: Headers }> {
    const { timeoutMs = 15_000, headers: customHeaders, ...rest } = init;
    const headers = new Headers(customHeaders);
    headers.set("Authorization", `Bearer ${this.apiKey}`);

    const res = await fetch(`${this.baseUrl}${path}`, {
      ...rest,
      headers,
      signal: AbortSignal.timeout(timeoutMs),
    });

    const rawText = await res.text();
    let parsed: Record<string, unknown> | null = null;
    try {
      parsed = rawText ? (JSON.parse(rawText) as Record<string, unknown>) : null;
    } catch {
      parsed = null;
    }

    if (!res.ok) {
      const msg = (parsed?.error as string) || rawText || `HTTP ${res.status}`;
      const code = typeof parsed?.code === "string" ? parsed.code : undefined;
      const retryHeader = res.headers.get("Retry-After");
      const retryAfter = retryHeader ? Number.parseInt(retryHeader, 10) : undefined;
      throw new OneClickError(res.status, msg, code, Number.isNaN(retryAfter) ? undefined : retryAfter);
    }

    return { data: (parsed ?? {}) as T, headers: res.headers };
  }

  /** L3 check: verifies API key and runs SELECT 1 on the isolated project PostgreSQL database. */
  async ping(): Promise<{ status: "authenticated"; project_id: string }> {
    const { data } = await this.request<{ status: "authenticated"; project_id: string }>("/v1/project/ping", {
      method: "GET",
      timeoutMs: 8_000,
    });
    return data;
  }

  /** Sends a transactional email with optional Idempotency-Key protection. */
  async sendEmail(input: SendEmailInput): Promise<SendEmailResponse> {
    const { idempotencyKey, ...payload } = input;
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (idempotencyKey) {
      headers["Idempotency-Key"] = idempotencyKey;
    }

    const { data, headers: resHeaders } = await this.request<Omit<SendEmailResponse, "replayed">>("/v1/email/send", {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
      timeoutMs: 20_000,
    });

    return {
      ...data,
      replayed: resHeaders.get("Idempotency-Replayed") === "true",
    };
  }

  /** Triggers an encrypted on-demand backup of the project's PostgreSQL database. */
  async createBackup(): Promise<Record<string, unknown>> {
    const { data } = await this.request<Record<string, unknown>>("/v1/backups/create", {
      method: "POST",
      timeoutMs: 20_000,
    });
    return data;
  }

  /** Verifies incoming X-OneClick-Signature headers on scheduled HTTP Cron Jobs. */
  static verifyCronSignature(params: {
    secret: string;
    timestamp: string;
    signatureHeader: string;
    rawBody: string;
    maxSkewSeconds?: number;
  }): boolean {
    const { secret, timestamp, signatureHeader, rawBody, maxSkewSeconds = 300 } = params;
    const ts = Number.parseInt(timestamp, 10);
    if (!Number.isFinite(ts)) return false;

    const nowSec = Math.floor(Date.now() / 1000);
    if (Math.abs(nowSec - ts) > maxSkewSeconds) return false;

    const expected = `sha256=${crypto.createHmac("sha256", secret).update(`${timestamp}.${rawBody}`).digest("hex")}`;
    const a = Buffer.from(expected, "utf8");
    const b = Buffer.from(signatureHeader, "utf8");
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  }
}
