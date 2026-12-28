import { createServerFn } from "@tanstack/react-start";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { checkIdDocument, payoutSchema, type SavedPayout } from "./payout-schema";

const EXTENSIONS: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "application/pdf": "pdf" };

export const getMyPayout = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<SavedPayout> => {
    const application = await context.supabase
      .from("applications")
      .select("status")
      .eq("user_id", context.userId)
      .maybeSingle();
    if (application.error) {
      console.error("Could not load application status", application.error);
      throw new Error("We could not load your details. Please try again.");
    }
    const approved = application.data?.status === "approved";
    if (!approved) return { approved: false, details: null };

    const { data, error } = await context.supabase
      .from("payout_details")
      .select("account_holder, bank_name, account_number, id_document_path, updated_at")
      .eq("user_id", context.userId)
      .maybeSingle();
    if (error) {
      console.error("Could not load payout details", error);
      throw new Error("We could not load your details. Please try again.");
    }
    if (!data) return { approved, details: null };
    return {
      approved,
      details: {
        accountHolder: data.account_holder,
        bankName: data.bank_name,
        accountLast4: data.account_number.replace(/[^0-9A-Za-z]/g, "").slice(-4),
        hasIdDocument: data.id_document_path.length > 0,
        updatedAt: data.updated_at,
      },
    };
  });

export const saveMyPayout = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => {
    if (!(d instanceof FormData)) throw new Error("Invalid form");
    const fields = payoutSchema.parse({
      accountHolder: d.get("accountHolder"),
      bankName: d.get("bankName"),
      accountNumber: d.get("accountNumber"),
      routingCode: d.get("routingCode"),
    });
    const file = d.get("idDocument");
    if (file instanceof File && file.size > 0) {
      const problem = checkIdDocument(file);
      if (problem) throw new Error(problem);
      return { fields, file };
    }
    return { fields, file: null };
  })
  .handler(async ({ data, context }) => {
    const application = await context.supabase
      .from("applications")
      .select("status")
      .eq("user_id", context.userId)
      .maybeSingle();
    if (application.error || application.data?.status !== "approved") {
      throw new Error("Your application has not been approved yet, so payout details cannot be added.");
    }

    const existing = await context.supabase
      .from("payout_details")
      .select("id, id_document_path")
      .eq("user_id", context.userId)
      .maybeSingle();
    if (existing.error) {
      console.error("Could not check payout details", existing.error);
      throw new Error("We could not save your details. Please try again.");
    }

    let path = existing.data?.id_document_path ?? "";
    if (data.file) {
      path = `${context.userId}/id-document.${EXTENSIONS[data.file.type]}`;
      const upload = await context.supabase.storage
        .from("id-documents")
        .upload(path, await data.file.arrayBuffer(), { contentType: data.file.type, upsert: true });
      if (upload.error) {
        console.error("Could not upload ID document", upload.error);
        throw new Error("We could not upload your ID document. Please try again.");
      }
    }
    if (!path) throw new Error("Please upload a photo or scan of your ID document.");

    const row = {
      account_holder: data.fields.accountHolder,
      bank_name: data.fields.bankName,
      account_number: data.fields.accountNumber,
      routing_code: data.fields.routingCode,
      id_document_path: path,
    };
    const result = existing.data
      ? await context.supabase
          .from("payout_details")
          .update({ ...row, updated_at: new Date().toISOString() })
          .eq("user_id", context.userId)
      : await context.supabase.from("payout_details").insert({ ...row, user_id: context.userId });
    if (result.error) {
      console.error("Could not save payout details", result.error);
      throw new Error("We could not save your details. Please try again.");
    }
    return { ok: true };
  });
