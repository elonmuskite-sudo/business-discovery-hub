import { z } from "zod";

export const ID_DOCUMENT_TYPES = ["image/jpeg", "image/png", "application/pdf"] as const;
export const ID_DOCUMENT_MAX_BYTES = 5 * 1024 * 1024;

const text = (label: string, max: number) =>
  z.string().trim().min(1, `${label} is required`).max(max, `${label} is too long`);

// Payout details are asked for only after an application has been approved. They are never
// asked for in the application itself, and never passwords, one-time codes or payments.
export const payoutSchema = z.object({
  accountHolder: text("Account holder name", 100),
  bankName: text("Bank name", 100),
  accountNumber: z.string().trim().regex(/^[0-9A-Za-z][0-9A-Za-z\- ]{4,33}$/, "Enter a valid account number"),
  routingCode: z.string().trim().regex(/^[0-9A-Za-z][0-9A-Za-z\- ]{2,19}$/, "Enter a valid routing or sort code"),
});

export type PayoutInput = z.infer<typeof payoutSchema>;

export function checkIdDocument(file: { type: string; size: number }): string | null {
  if (!(ID_DOCUMENT_TYPES as readonly string[]).includes(file.type)) return "Upload a JPG, PNG or PDF file";
  if (file.size <= 0) return "The file is empty";
  if (file.size > ID_DOCUMENT_MAX_BYTES) return "The file must be 5 MB or smaller";
  return null;
}

export type SavedPayout = {
  approved: boolean;
  details: { accountHolder: string; bankName: string; accountLast4: string; hasIdDocument: boolean; updatedAt: string } | null;
};
