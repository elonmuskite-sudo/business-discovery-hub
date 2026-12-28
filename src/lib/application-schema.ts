import { z } from "zod";

export const AGE_RANGES = ["60–64", "65–69", "70–74", "75–79", "80 or older"] as const;

const text = (label: string, max: number) =>
  z.string().trim().min(1, `${label} is required`).max(max, `${label} is too long`);
const optionalText = (label: string, max: number) => z.string().trim().max(max, `${label} is too long`);

// The application asks for basic details and a postal address only. It never asks for
// taxpayer IDs, bank details, identity documents or payment.
export const applicationSchema = z.object({
  fullName: text("Full name", 100),
  email: z.string().trim().email("Enter a valid email address").max(255, "Email is too long"),
  phone: text("Phone number", 30).regex(/^[0-9+()\-.\s]{6,30}$/, "Enter a valid phone number"),
  ageRange: z.enum(AGE_RANGES, { message: "Choose an age range" }),
  country: text("Country", 80),
  addressLine1: text("Address line 1", 150),
  addressLine2: optionalText("Address line 2", 150),
  city: text("Town or city", 100),
  region: optionalText("State or region", 100),
  postalCode: text("Postal code", 20),
  situation: text("Your situation", 1500),
});

export type ApplicationInput = z.infer<typeof applicationSchema>;

export type SavedApplication = ApplicationInput & { status: string; updatedAt: string };
