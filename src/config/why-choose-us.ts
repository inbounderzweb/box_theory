export type WhyChooseUsContent = {
  eyebrow: string;
  heading: string;
  headingAccent: string;
  intro: string;
  cards: { title: string; body: string }[];
};

export const WHY_CHOOSE_US_KEY = "why-choose-us";
export const WHY_CHOOSE_US_CARD_COUNT = 6;

export const DEFAULT_WHY_CHOOSE_US_CONTENT: WhyChooseUsContent = {
  eyebrow: "WHAT'S INSIDE THE BOX THEORY",
  heading: "Thinking Outside the",
  headingAccent: "Box",
  intro: "From product research to prototyping and delivery, we bring every packaging detail together.",
  cards: [
    { title: "Packaging Consultancy", body: "In-depth product briefings and competitor research to find the right packaging for your product." },
    { title: "Smart Sourcing.", body: "The right materials and manufacturing partners at the right cost." },
    { title: "End-to-End Execution with Prototyping", body: "From competitor research, design, and prototyping to manufacturing and delivery." },
    { title: "Product Protection", body: "Packaging tailored to your product's handling, transit, and storage needs." },
    { title: "Scalable Solutions", body: "Packaging that adapts as your business grows." },
    { title: "One-Point Coordination", body: "One partner managing your packaging, vendors, and production." },
  ],
};
