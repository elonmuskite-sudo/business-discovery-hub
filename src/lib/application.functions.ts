import { createServerFn } from "@tanstack/react-start";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { AGE_RANGES, applicationSchema, type SavedApplication } from "./application-schema";

const COLUMNS =
  "full_name, email, phone, age_range, country, address_line1, address_line2, city, region, postal_code, situation, status, updated_at";

function isAgeRange(value: string): value is (typeof AGE_RANGES)[number] {
  return (AGE_RANGES as readonly string[]).includes(value);
}

export const getMyApplication = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<SavedApplication | null> => {
    const { data, error } = await context.supabase
      .from("applications")
      .select(COLUMNS)
      .eq("user_id", context.userId)
      .maybeSingle();
    if (error) {
      console.error("Could not load application", error);
      throw new Error("We could not load your application. Please try again.");
    }
    if (!data) return null;
    return {
      fullName: data.full_name,
      email: data.email,
      phone: data.phone,
      ageRange: isAgeRange(data.age_range) ? data.age_range : AGE_RANGES[0],
      country: data.country,
      addressLine1: data.address_line1,
      addressLine2: data.address_line2,
      city: data.city,
      region: data.region,
      postalCode: data.postal_code,
      situation: data.situation,
      status: data.status,
      updatedAt: data.updated_at,
    };
  });

export const saveMyApplication = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => applicationSchema.parse(d))
  .handler(async ({ data, context }) => {
    const row = {
      full_name: data.fullName,
      email: data.email,
      phone: data.phone,
      age_range: data.ageRange,
      country: data.country,
      address_line1: data.addressLine1,
      address_line2: data.addressLine2,
      city: data.city,
      region: data.region,
      postal_code: data.postalCode,
      situation: data.situation,
    };
    const existing = await context.supabase
      .from("applications")
      .select("id")
      .eq("user_id", context.userId)
      .maybeSingle();
    if (existing.error) {
      console.error("Could not check application", existing.error);
      throw new Error("We could not save your application. Please try again.");
    }
    const result = existing.data
      ? await context.supabase
          .from("applications")
          .update({ ...row, updated_at: new Date().toISOString() })
          .eq("user_id", context.userId)
      : await context.supabase.from("applications").insert({ ...row, user_id: context.userId });
    if (result.error) {
      console.error("Could not save application", result.error);
      throw new Error("We could not save your application. Please try again.");
    }
    return { ok: true };
  });
