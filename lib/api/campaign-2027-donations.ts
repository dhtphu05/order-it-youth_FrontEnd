import { z } from "zod"
import { campaign2027Api } from "./campaign-2027"

const endpoint = `${campaign2027Api}/donations`
export const MIN_DONATION_AMOUNT = 5_000
export const MAX_DONATION_AMOUNT = 2_147_483_647
export const CAMPAIGN_2027_LEDGER_PAGE_SIZE = 20
export const STUDENT_ID_PATTERN = /^[A-Za-z0-9._-]{3,20}$/
export const STUDENT_EMAIL_MAX_LENGTH = 254
export const studentEmailSchema = z.email().max(STUDENT_EMAIL_MAX_LENGTH)

export type Donation2027Payload =
  | { donorType: "student"; amount: number; fullName: string; studentId: string; studentClass: string; studentEmail?: string }
  | { donorType: "guest"; amount: number; fullName?: string }

const statusToken = z.string().regex(/^[A-Za-z0-9_-]{43}$/)
const referenceSchema = z.object({ id: z.uuidv4(), statusToken })
const configSchema = z.object({
  enabled: z.boolean(),
  minAmount: z.number().int().min(MIN_DONATION_AMOUNT).max(MAX_DONATION_AMOUNT),
  studentEmailSupported: z.boolean().default(false),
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
    confirmedAt: z.iso.datetime({ offset: true }).optional(),
    transferDate: z.iso.date().nullish(),
    donorDisplayName: z.string().max(124).regex(/^\*\*\* \p{L}[\p{L}\p{M}]*(?:[-'’]\p{L}[\p{L}\p{M}]*)*$/u).nullish().catch(null),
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
    const error = response.status === 400 || response.status === 409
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
  const query = new URLSearchParams({ page: String(page), limit: String(CAMPAIGN_2027_LEDGER_PAGE_SIZE) })
  return request(`/ledger?${query}`, ledgerSchema, { signal })
}

export function searchDonation2027Ledger(search: string, page: number, signal: AbortSignal) {
  return request("/ledger/search", ledgerSchema, {
    method: "POST",
    body: JSON.stringify({ search, page, limit: CAMPAIGN_2027_LEDGER_PAGE_SIZE }),
    headers: { "Content-Type": "application/json" },
    signal,
  })
}

export function createDonation2027(payload: Donation2027Payload, idempotencyKey: string) {
  return request("", receiptSchema, {
    method: "POST",
    body: JSON.stringify(payload),
    headers: { "Content-Type": "application/json", "Idempotency-Key": idempotencyKey },
  })
}
