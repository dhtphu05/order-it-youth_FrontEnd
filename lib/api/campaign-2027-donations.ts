import { z } from "zod"

import { API_ROOT } from "@/lib/api/donations"

// Optional 2027 staging host, independent of the existing checkout and 2026 API.
const campaignOrigin = process.env.NEXT_PUBLIC_CAMPAIGN_2027_API_BASE_URL?.trim().replace(/\/+$/, "")
const campaignApiRoot = campaignOrigin ? `${campaignOrigin.replace(/\/api$/, "")}/api` : API_ROOT
const endpoint = `${campaignApiRoot}/campaigns/2027/donations`
export const MIN_DONATION_AMOUNT = 5_000
export const MAX_DONATION_AMOUNT = 2_147_483_647
export const STUDENT_ID_PATTERN = /^[A-Za-z0-9._-]{3,20}$/

export type Donation2027Payload =
  | { donorType: "student"; amount: number; fullName: string; studentId: string; studentClass: string }
  | { donorType: "guest"; amount: number; fullName?: string }

const statusToken = z.string().regex(/^[A-Za-z0-9_-]{43}$/)
const referenceSchema = z.object({ id: z.uuidv4(), statusToken })
const configSchema = z.object({
  enabled: z.boolean(),
  minAmount: z.number().int().min(MIN_DONATION_AMOUNT).max(MAX_DONATION_AMOUNT),
})
const apiErrorSchema = z.object({ code: z.string() })
const statusSchema = z.object({
  transferCode: z.string().min(1).max(40),
  transferContent: z.string().min(1).max(95).optional(),
  amount: z.number().int().min(MIN_DONATION_AMOUNT).max(MAX_DONATION_AMOUNT),
  status: z.enum(["PENDING", "CONFIRMED"]),
})
const receiptSchema = statusSchema.extend({
  ...referenceSchema.shape,
  qrUrl: z.union([
    z.url({ protocol: /^https$/, hostname: /^img\.vietqr\.io$/ }),
    z.string().regex(/^data:image\/png;base64,(?=iVBORw0KGgo)(?:[A-Za-z0-9+/]{4})+(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/),
  ]),
  recipient: z.object({
    bankName: z.string().min(1),
    accountNumber: z.string().min(1),
    accountName: z.string().min(1),
  }),
})
const ledgerSchema = z.object({
  data: z.array(z.object({
    confirmedDate: z.iso.date(),
    amount: z.number().int().positive(),
  })).max(100),
  meta: z.object({
    page: z.number().int().positive(),
    limit: z.number().int().min(1).max(100),
    total: z.number().int().nonnegative(),
    pages: z.number().int().nonnegative(),
    totalAmount: z.number().int().nonnegative(),
  }),
})

export type Donation2027Config = z.infer<typeof configSchema>
export type Donation2027Receipt = z.infer<typeof receiptSchema>
export type Donation2027Status = z.infer<typeof statusSchema>
export type Donation2027Reference = z.infer<typeof referenceSchema>
export type Donation2027Ledger = z.infer<typeof ledgerSchema>

export class Donation2027ApiError extends Error {
  constructor(public readonly status: number, public readonly code?: string) {
    super("Campaign donation request failed")
  }
}

async function request<T>(
  path: string,
  schema: z.ZodType<T>,
  { signal, ...options }: RequestInit = {},
): Promise<T> {
  const timeout = AbortSignal.timeout(15_000)
  const response = await fetch(`${endpoint}${path}`, {
    ...options,
    cache: "no-store",
    credentials: "omit",
    // The status bearer belongs to this endpoint and must not follow redirects.
    redirect: "error",
    referrerPolicy: "no-referrer",
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
  })
  if (!response.ok) {
    const error = response.status === 400
      ? apiErrorSchema.safeParse(await response.json().catch(() => null))
      : undefined
    throw new Donation2027ApiError(response.status, error?.data?.code)
  }
  return schema.parse(await response.json())
}

export function getDonation2027Config(signal: AbortSignal) {
  return request("/config", configSchema, { signal })
}

export function getDonation2027Ledger(page: number, signal: AbortSignal) {
  const query = new URLSearchParams({ page: String(page), limit: "10" })
  return request(`/ledger?${query}`, ledgerSchema, { signal })
}

export function createDonation2027(payload: Donation2027Payload, idempotencyKey: string) {
  return request("", receiptSchema, {
    method: "POST",
    body: JSON.stringify(payload),
    headers: { "Content-Type": "application/json", "Idempotency-Key": idempotencyKey },
  })
}

export function getDonation2027Status({ id, statusToken }: Donation2027Reference) {
  return request(`/${encodeURIComponent(id)}`, statusSchema, {
    headers: { Authorization: `Bearer ${statusToken}` },
  })
}

export function parseDonation2027Reference(value: string): Donation2027Reference | null {
  const [id, statusToken, extra] = value.trim().split(".")
  if (extra !== undefined) return null
  const result = referenceSchema.safeParse({ id, statusToken })
  return result.success ? result.data : null
}
