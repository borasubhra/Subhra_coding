/**
 * Affiliate / partner offer boxes.
 *
 * HOW TO MONETIZE: sign up free at EarnKaro or Cuelinks, create your
 * affiliate ("profit") link for each merchant page below, then replace
 * `href` with that link and set `sponsored: true`. Nothing else to change —
 * the box, labels and rel attributes update automatically.
 */

export interface Offer {
  title: string;
  blurb: string;
  cta: string;
  href: string;
  /** true once href is a commission-earning link — adds the Sponsored label */
  sponsored: boolean;
}

export interface Placement {
  heading: string;
  note: string;
  offers: Offer[];
}

/** Key is a tool slug or guide slug. */
export const AFFILIATE_PLACEMENTS: Record<string, Placement> = {
  "emi-calculator": {
    heading: "Compare live loan rates",
    note: "Before you commit to an EMI, five minutes of rate comparison can save lakhs over the tenure.",
    offers: [
      {
        title: "Personal loan offer in minutes — MoneyView",
        blurb: "Paperless eligibility check and quick disbursal, up to \u20B910 lakh.",
        cta: "Check your offer",
        href: "https://ekaro.in/enkr2020S9124031",
        sponsored: true,
      },
      {
        title: "Home loan rates, all major banks",
        blurb: "Side-by-side current rates and processing fees across 30+ lenders.",
        cta: "Compare home loans",
        href: "https://www.paisabazaar.com/home-loan/",
        sponsored: false,
      },
      {
        title: "Balance transfer check",
        blurb: "Paying over 9%? See if moving your existing loan cuts your EMI.",
        cta: "Check transfer offers",
        href: "https://www.bankbazaar.com/home-loan-balance-transfer.html",
        sponsored: false,
      },
    ],
  },
  "home-loan-emi-pay-less-interest": {
    heading: "Put this guide to work",
    note: "The biggest single saving in this guide is a lower rate — compare what lenders offer today.",
    offers: [
      {
        title: "Current home loan rates",
        blurb: "Live rate comparison across major banks and HFCs.",
        cta: "Compare rates",
        href: "https://www.paisabazaar.com/home-loan/",
        sponsored: false,
      },
      {
        title: "Balance transfer offers",
        blurb: "Move an old, expensive loan to a cheaper lender — the guide's step 3.",
        cta: "See transfer deals",
        href: "https://www.bankbazaar.com/home-loan-balance-transfer.html",
        sponsored: false,
      },
      {
        title: "Renovation or down-payment top-up — MoneyView",
        blurb: "A quick personal loan can bridge a gap without touching the home loan.",
        cta: "Check your offer",
        href: "https://ekaro.in/enkr2020S9124031",
        sponsored: true,
      },
    ],
  },
};

export const AFFILIATE_DISCLOSURE =
  "Partner links on this page may earn FatafatTools a commission, at no extra cost to you. It never changes our numbers or advice.";
