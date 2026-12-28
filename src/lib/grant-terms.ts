// The confirmed terms of the Senior Taxpayers Grant, in one place for pages, form and checks.
export const GRANT_TERMS = {
  minAge: 30,
  maxAge: 84,
  minAmount: 700,
  maxAmount: 10000,
  currency: "USD",
} as const;

export const AGE_RANGES = ["30–39", "40–49", "50–59", "60–69", "70–79", "80–84"] as const;

export const GRANT_AMOUNT_TEXT = `USD ${GRANT_TERMS.minAmount.toLocaleString("en-US")} to USD ${GRANT_TERMS.maxAmount.toLocaleString("en-US")}`;
export const GRANT_AGE_TEXT = `${GRANT_TERMS.minAge} to ${GRANT_TERMS.maxAge} years old`;
