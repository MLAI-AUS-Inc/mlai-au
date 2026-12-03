/** Content comes only from the authenticated, team-gated backend at runtime. */
export interface CreditLink { label: string; url: string }
export interface CreditStep { text: string; links: CreditLink[]; code?: string; example?: string }
export interface CreditOffer {
  id: "autohand" | "exa" | "prune";
  title: string;
  description: string;
  steps: CreditStep[];
  callouts: string[];
  help: string[];
}
export interface BuilderCredits {
  title: string;
  intro: string;
  before_arrival: string[];
  offers: CreditOffer[];
  footer: string[];
}
