import type {
  FulfillmentType,
  PaymentMethod,
  PaymentVerificationStatus,
} from "@prisma/client";

export type SlipPaymentTone = "cod" | "verified" | "pending" | "rejected";

export interface OrderSlipPaymentSummary {
  isCod: boolean;
  codAmountDuePkr: number;
  dispatchBlocked: boolean;
  tone: SlipPaymentTone;
  fulfillmentBadge: string;
  sectionLabel: string;
  statusHeadline: string | null;
  paymentInstruction: string;
}

/**
 * Computes dispatch slip payment & collection instructions, ensuring only COD
 * orders show an amount to collect while digital transfers display prepaid or
 * hold-for-verification instructions.
 */
export function buildOrderSlipPaymentSummary(order: {
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentVerificationStatus;
  totalPkr: number;
  fulfillmentType: FulfillmentType;
}): OrderSlipPaymentSummary {
  const isCod = order.paymentMethod === "COD";

  if (isCod) {
    return {
      isCod: true,
      codAmountDuePkr: order.totalPkr,
      dispatchBlocked: false,
      tone: "cod",
      fulfillmentBadge:
        order.fulfillmentType === "STORE_PICKUP"
          ? "STORE PICKUP · COD"
          : "KARACHI COD / LOCAL DELIVERY",
      sectionLabel: "AMOUNT TO COLLECT (COD DUE)",
      statusHeadline: null,
      paymentInstruction: "Collect full Cash on Delivery total upon handoff.",
    };
  }

  const fulfillmentBadge =
    order.fulfillmentType === "STORE_PICKUP"
      ? "STORE PICKUP · DIGITAL TRANSFER"
      : "KARACHI LOCAL DELIVERY · DIGITAL TRANSFER";

  if (order.paymentStatus === "VERIFIED") {
    return {
      isCod: false,
      codAmountDuePkr: 0,
      dispatchBlocked: false,
      tone: "verified",
      fulfillmentBadge,
      sectionLabel: "PAYMENT STATUS",
      statusHeadline: "PAYMENT STATUS: VERIFIED (PREPAID — RS. 0 DUE)",
      paymentInstruction: "Prepaid & Verified — Do Not Collect Cash",
    };
  }

  if (order.paymentStatus === "REJECTED") {
    return {
      isCod: false,
      codAmountDuePkr: 0,
      dispatchBlocked: true,
      tone: "rejected",
      fulfillmentBadge,
      sectionLabel: "PAYMENT VERIFICATION HOLD",
      statusHeadline: "PAYMENT REJECTED — DO NOT DISPATCH",
      paymentInstruction:
        "Digital payment receipt was rejected. Hold order and contact customer.",
    };
  }

  return {
    isCod: false,
    codAmountDuePkr: 0,
    dispatchBlocked: true,
    tone: "pending",
    fulfillmentBadge,
    sectionLabel: "PAYMENT VERIFICATION HOLD",
    statusHeadline: "PENDING VERIFICATION — DO NOT DISPATCH UNTIL VERIFIED",
    paymentInstruction:
      "Verify Transaction ID and receipt screenshot in Admin Orders before dispatching.",
  };
}
