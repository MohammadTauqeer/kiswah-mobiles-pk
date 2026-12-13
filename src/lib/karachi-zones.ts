export const SHOP_NAME = "Kiswah-Mobiles.PK" as const;
export const SHOP_ADDRESS =
  "Shop No. W125, Bhittai Colony, Korangi Crossing, Karachi" as const;

export const SUPPORTED_CITY = "Karachi" as const;
export const DEFAULT_KARACHI_DELIVERY_FEE_PKR = 500 as const;
export const STORE_PICKUP_FEE_PKR = 0 as const;

export const DEFAULT_KARACHI_ZONES = [
  "Bhittai Colony",
  "Korangi Crossing",
  "Korangi Industrial Area",
  "Korangi",
  "Landhi",
  "Shah Faisal Colony",
  "Malir",
  "DHA",
  "Clifton",
  "Gulshan-e-Iqbal",
  "Gulistan-e-Johar",
  "PECHS",
  "Bahadurabad",
  "Saddar",
  "Nazimabad",
  "North Nazimabad",
  "Federal B Area",
  "Scheme 33",
  "Buffer Zone",
] as const;

export type FulfillmentMode = "KARACHI_DELIVERY" | "STORE_PICKUP";

export type KarachiValidationResult =
  | {
      valid: true;
      normalizedCity: typeof SUPPORTED_CITY;
      matchedZone: string;
    }
  | {
      valid: false;
      reason: "OUT_OF_CITY" | "UNSUPPORTED_ZONE";
      message: string;
    };

/**
 * Normalizes a city or zone label for case-insensitive comparison.
 */
export function normalizeLocationText(value: string): string {
  return value.trim().replace(/\s+/g, " ").toLowerCase();
}

/**
 * Checks whether the supplied city is Karachi (case-insensitive).
 */
export function isKarachiCity(city: string): boolean {
  return normalizeLocationText(city) === "karachi";
}

/**
 * Finds the canonical supported Karachi zone matching the input, or null if unsupported.
 */
export function findSupportedKarachiZone(
  zone: string,
  allowedZones: readonly string[] = DEFAULT_KARACHI_ZONES,
): string | null {
  const normalizedInput = normalizeLocationText(zone);
  if (!normalizedInput) {
    return null;
  }

  for (const candidate of allowedZones) {
    if (normalizeLocationText(candidate) === normalizedInput) {
      return candidate;
    }
  }

  return null;
}

/**
 * Checks whether a Karachi delivery zone is within the active supported zone list.
 */
export function isSupportedKarachiZone(
  zone: string,
  allowedZones: readonly string[] = DEFAULT_KARACHI_ZONES,
): boolean {
  return findSupportedKarachiZone(zone, allowedZones) !== null;
}

/**
 * Validates that a local delivery address is strictly inside Karachi and within
 * an active supported Karachi zone. Out-of-city requests are politely blocked
 * with guidance toward Store Pickup at Shop No. W125, Bhittai Colony, Korangi Crossing.
 */
export function validateKarachiDeliveryAddress(
  input: { city: string; zone: string },
  allowedZones: readonly string[] = DEFAULT_KARACHI_ZONES,
): KarachiValidationResult {
  if (!isKarachiCity(input.city)) {
    return {
      valid: false,
      reason: "OUT_OF_CITY",
      message: `We currently deliver only within supported Karachi zones (flat Rs. ${DEFAULT_KARACHI_DELIVERY_FEE_PKR}). Nationwide shipping is unavailable. You may also choose Rs. 0 Store Pickup at ${SHOP_ADDRESS}.`,
    };
  }

  const matchedZone = findSupportedKarachiZone(input.zone, allowedZones);
  if (!matchedZone) {
    return {
      valid: false,
      reason: "UNSUPPORTED_ZONE",
      message: `Delivery is currently available only in supported Karachi zones including Bhittai Colony, Korangi Crossing, and listed neighborhoods (flat Rs. ${DEFAULT_KARACHI_DELIVERY_FEE_PKR}), or via Rs. 0 Store Pickup at ${SHOP_ADDRESS}.`,
    };
  }

  return {
    valid: true,
    normalizedCity: SUPPORTED_CITY,
    matchedZone,
  };
}

/**
 * Computes the delivery fee in PKR. Store Pickup is always Rs. 0; Karachi Local
 * Delivery always applies the configured flat fee with zero free-shipping waivers.
 */
export function calculateDeliveryFeePkr(
  fulfillmentType: FulfillmentMode,
  configuredKarachiFeePkr: number = DEFAULT_KARACHI_DELIVERY_FEE_PKR,
): number {
  if (fulfillmentType === "STORE_PICKUP") {
    return STORE_PICKUP_FEE_PKR;
  }

  if (!Number.isFinite(configuredKarachiFeePkr) || configuredKarachiFeePkr < 0) {
    return DEFAULT_KARACHI_DELIVERY_FEE_PKR;
  }

  return Math.round(configuredKarachiFeePkr);
}
