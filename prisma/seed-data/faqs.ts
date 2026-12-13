export interface SeedFaq {
  category: string;
  question: string;
  answer: string;
  sortOrder: number;
  isPublished: boolean;
}

export const SEED_FAQS: readonly SeedFaq[] = [
  {
    category: "Karachi Delivery & Pickup",
    question: "Which cities do you deliver to, and what is the delivery fee?",
    answer:
      "Kiswah-Mobiles.PK delivers strictly within supported Karachi zones—prioritizing Bhittai Colony, Korangi Crossing, Korangi, Landhi, Shah Faisal Colony, Malir, DHA, Clifton, Gulshan-e-Iqbal, Gulistan-e-Johar, PECHS, Saddar, and North Nazimabad—for a flat Rs. 500 delivery fee regardless of order value. We do not offer free delivery or nationwide shipping outside Karachi.",
    sortOrder: 1,
    isPublished: true,
  },
  {
    category: "Karachi Delivery & Pickup",
    question: "Can I pick up my order from your shop for free?",
    answer:
      "Yes! Select Store Pickup during checkout for Rs. 0 delivery charges and collect your verified order directly from Shop No. W125, Bhittai Colony, Korangi Crossing, Karachi.",
    sortOrder: 2,
    isPublished: true,
  },
  {
    category: "Payments",
    question: "What payment methods are accepted at Kiswah-Mobiles.PK?",
    answer:
      "We accept Cash on Delivery (COD) across Karachi, as well as Bank Transfer, Raast, Easypaisa, and JazzCash. For Bank Transfer, Raast, Easypaisa, and JazzCash, please enter your Transaction ID and upload a receipt screenshot at checkout so our team can verify your payment.",
    sortOrder: 3,
    isPublished: true,
  },
  {
    category: "Authenticity & Warranty",
    question: "Are all smartphones PTA-approved and accessories 100% original?",
    answer:
      "Yes. Every smartphone listed as PTA Approved is officially registered for Pakistani cellular networks, and all Anker, Baseus, Apple, Samsung, Xiaomi, Joyroom, Audionic, and Ugreen accessories are 100% original sealed stock with official warranty coverage.",
    sortOrder: 4,
    isPublished: true,
  },
  {
    category: "Returns & Replacement",
    question: "How does your 7-Day Easy Replacement policy work?",
    answer:
      "If any item arrives damaged, defective, or mismatched, bring or send it back within 7 days with original packaging and your Kiswah-Mobiles.PK order number (KSW-2026-XXXX) for a quick inspection and replacement.",
    sortOrder: 5,
    isPublished: true,
  },
  {
    category: "Order Tracking",
    question: "How can I track my order status?",
    answer:
      "Open the Track Your Order page and enter your Order ID (e.g., KSW-2026-0001) along with the Pakistani mobile number you provided at checkout to view live fulfillment and payment verification status.",
    sortOrder: 6,
    isPublished: true,
  },
];
