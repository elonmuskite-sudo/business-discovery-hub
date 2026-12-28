import { describe, expect, it } from "vitest";

import { applicationSchema } from "@/lib/application-schema";

const valid = {
  fullName: "Margaret Hill",
  email: "margaret@example.com",
  phone: "+1 555 010 0199",
  ageRange: "70–74",
  country: "United States",
  addressLine1: "12 Orchard Lane",
  addressLine2: "",
  city: "Dayton",
  region: "Ohio",
  postalCode: "45402",
  situation: "Retired teacher on a fixed income.",
};

describe("application form rules", () => {
  it("accepts basic details with a full postal address", () => {
    expect(applicationSchema.safeParse(valid).success).toBe(true);
  });

  it("requires the postal address", () => {
    expect(applicationSchema.safeParse({ ...valid, addressLine1: " " }).success).toBe(false);
    expect(applicationSchema.safeParse({ ...valid, city: "" }).success).toBe(false);
    expect(applicationSchema.safeParse({ ...valid, postalCode: "" }).success).toBe(false);
  });

  it("stores only basic details and address, never bank or ID fields", () => {
    const parsed = applicationSchema.parse({ ...valid, bankAccount: "123", taxpayerId: "999" });
    expect(Object.keys(parsed).sort()).toEqual(Object.keys(valid).sort());
  });
});
