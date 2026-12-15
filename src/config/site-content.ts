import { ABOUT_PAGE, CAPABILITIES, CONTACT_PAGE, FOOTER, PORTFOLIO, PROCESS_STEPS, SERVICES, SITE } from "@/lib/content";
import { SIZES } from "@/config/image-specs";
import { SERVICE_IMAGES } from "@/lib/service-images";

/**
 * Every editable text and picture on the public pages. The defaults below are what the site shows until an admin
 * saves something under Admin → Page Content; an empty field always falls back to its default.
 */
export type FieldType = "text" | "textarea" | "image";
export type ContentField = { key: string; label: string; type: FieldType; default: string; hint?: string; size?: string };
export type ContentGroup = { title: string; note?: string; fields: ContentField[] };
export type ContentPage = { id: string; label: string; path: string; description: string; groups: ContentGroup[] };

const text = (key: string, label: string, def: string, hint?: string): ContentField => ({ key, label, type: "text", default: def, hint });
const area = (key: string, label: string, def: string, hint?: string): ContentField => ({ key, label, type: "textarea", default: def, hint });
const image = (key: string, label: string, def: string, size: string, hint?: string): ContentField => ({ key, label, type: "image", default: def, size, hint });

const FAQS: [string, string][] = [
  ["What packaging services do you offer?", "We support packaging consultancy, structural and print design, sourcing, manufacturing coordination, and end-to-end project execution. We tailor the scope to your product, budget, and volumes."],
  ["Can you help with a new product launch?", "Yes. We can help develop your packaging from the initial brief through material selection, prototypes, sampling, and production coordination."],
  ["Is there a minimum order quantity?", "Minimum quantities depend on the material, structure, finishes, and manufacturing partner. Share your estimated quantity and we’ll help identify suitable options."],
  ["Do you work with businesses outside India?", "Box Theory serves brands in India, the GCC, and international markets. Contact us to discuss your destination and project requirements."],
  ["How do I get a quote?", "Send us your product details, dimensions, estimated quantity, and any design references. We’ll discuss the requirements with you before recommending the next steps."],
];

const MARQUEE = ["Packaging Consultancy", "Packaging Design & Development", "Manufacturing Coordination", "Packaging Sourcing", "End-to-End Project Execution", "B2B Packaging Solutions"];

const CONSIDERATIONS: [string, string][] = [
  ["Built around your product.", "We study your product, its competitors, and requirements before recommending a packaging solution."],
  ["Sourced with purpose.", "We identify the right materials, suppliers, and manufacturing partners to suit your needs and budget."],
  ["Taken from concept to creation.", "From design and digital concepts to physical prototypes and production coordination, we bring your packaging to life."],
];

const ABOUT_FEATURES = ["Packaging Consultancy", "Product Research", "Customised Solutions", "End-to-End Coordination"];

export const CONTENT_PAGES: ContentPage[] = [
  {
    id: "home",
    label: "Home",
    path: "/",
    description: "Hero text, scrolling ticker, industries heading, corrugated section, process steps and FAQs.",
    groups: [
      {
        title: "Hero",
        note: "The hero picture and videos are managed under Landing Banner.",
        fields: [
          text("hero.line1", "Heading — line 1", "Where Product Understanding"),
          text("hero.line2", "Heading — line 2", "Meets Packaging Expertise."),
          area("hero.copy", "Intro text", "Intelligent packaging for ambitious brands. We bring design, sourcing, and manufacturing together — so you can focus on what’s inside."),
          text("hero.primary", "Main button", "Let’s Find The Right Packaging Solution!"),
          text("hero.secondary", "Second link", "Explore Our Services"),
          text("hero.secondaryLink", "Second link goes to", "/services", "A page on this site such as /services or /contact, or a full https:// address."),
          text("hero.primaryLink", "Main button goes to", "#product-enquiry", "#product-enquiry scrolls to the enquiry form on this page."),
          text("hero.noteTitle", "Note under the buttons", "One partner. Every detail."),
          text("hero.noteSub", "Smaller note line", "Serving India, GCC & international markets"),
        ],
      },
      { title: "Scrolling ticker", fields: MARQUEE.map((item, i) => text(`marquee.${i + 1}`, `Item ${i + 1}`, item)) },
      {
        title: "Industries section",
        note: "The industries themselves (names, pictures, links) are managed under Industries.",
        fields: [
          text("industries.eyebrow", "Small line above the heading", "EVERY INDUSTRIES SERVED"),
          text("industries.heading", "Heading", "Industries We"),
          text("industries.accent", "Highlighted word", "Serve."),
          text("industries.listTitle", "List heading", "Find your industry."),
        ],
      },
      {
        title: "Corrugated packaging section",
        fields: [
          text("corrugated.eyebrow", "Small line above the heading", "CUSTOM SOLUTIONS"),
          text("corrugated.title1", "Heading — first part", "Before They See What's Inside,"),
          text("corrugated.title2", "Heading — highlighted part", "They See the Box."),
          area("corrugated.lead", "Intro text", "How often have you picked up a product because its packaging caught your eye, on a store shelf or while scrolling online? That's the power of a first impression."),
          image("corrugated.image", "Box picture", "/images/hero_section/box_png.png", SIZES.cutout),
          ...CONSIDERATIONS.flatMap(([title, body], i) => [text(`corrugated.c${i + 1}.title`, `Option ${i + 1} — title`, title), area(`corrugated.c${i + 1}.body`, `Option ${i + 1} — text`, body)]),
        ],
      },
      {
        title: "Process section",
        fields: [
          text("process.eyebrow", "Small line above the heading", "OPERATING PROCESS"),
          text("process.title", "Heading", "Boxing It ,"),
          text("process.accent", "Highlighted part", "Step by Step."),
          ...PROCESS_STEPS.flatMap((step, i) => [text(`process.s${i + 1}.title`, `Step ${i + 1} — title`, step.title), area(`process.s${i + 1}.body`, `Step ${i + 1} — text`, step.description)]),
        ],
      },
      {
        title: "FAQs",
        fields: [
          text("faq.eyebrow", "Small line above the heading", "FAQs"),
          text("faq.line1", "Heading — line 1", "No Questions"),
          text("faq.line2", "Heading — line 2", "Left Unboxed."),
          ...FAQS.flatMap(([q, a], i) => [text(`faq.q${i + 1}`, `Question ${i + 1}`, q), area(`faq.a${i + 1}`, `Answer ${i + 1}`, a)]),
        ],
      },
    ],
  },
  {
    id: "about",
    label: "About",
    path: "/about",
    description: "Opening section, vision and mission, and the “bring every piece together” section with its pictures.",
    groups: [
      {
        title: "Opening section",
        fields: [
          text("hero.eyebrow", "Small line above the heading", "About Us"),
          text("hero.title1", "Heading — line 1", "Packaging Consultancy"),
          text("hero.title2", "Heading — line 2", "Built Around Your Product"),
          area("hero.intro", "Intro text", ABOUT_PAGE.intro),
          ...ABOUT_FEATURES.map((label, i) => text(`hero.f${i + 1}`, `Feature ${i + 1}`, label)),
          text("hero.button", "Button text", "Know More"),
          image("hero.photo", "Photo on the unfolding carton", "/images/hero_section/desktop_banner_img1.png", SIZES.wide, "Wide pictures work best: it is spread across the faces of the carton."),
        ],
      },
      {
        title: "Vision and mission",
        fields: [
          text("vision.label", "Vision tab name", ABOUT_PAGE.vision.label),
          text("vision.title", "Vision heading", ABOUT_PAGE.vision.title),
          area("vision.text", "Vision text", ABOUT_PAGE.vision.text),
          text("mission.label", "Mission tab name", ABOUT_PAGE.mission.label),
          text("mission.title", "Mission heading", ABOUT_PAGE.mission.title),
          area("mission.text", "Mission text", ABOUT_PAGE.mission.text),
          image("stack.1", "Picture stack — back", "/images/industries/export-businesses.jpg", SIZES.square),
          image("stack.2", "Picture stack — middle", "/images/industries/fmcg.jpg", SIZES.square),
          image("stack.3", "Picture stack — front", "/images/industries/retail-ecommerce.jpg", SIZES.landscape43),
        ],
      },
      {
        title: "“Every piece of packaging” section",
        fields: [
          text("quality.eyebrow", "Small line above the heading", "About Us"),
          text("quality.heading", "Heading", "We Bring Every Piece of"),
          text("quality.accent", "Highlighted part", "Packaging Together."),
          area("quality.body", "Text", "The right packaging involves more than a design. It takes research, material selection, vendor expertise, and careful coordination. We bring these together under one roof, making the entire process simpler for your business."),
          text("quality.button", "Button text", "Read More"),
          text("quality.p1", "Highlight 1", "Affordable Custom Packaging"),
          text("quality.p2", "Highlight 2", "Short Lead-Time Delivery"),
          image("quality.img1", "Picture — top left", "/images/industries/export-businesses.jpg", SIZES.landscape43),
          image("quality.img2", "Picture — bottom left", "/images/industries/industrial-products.jpg", SIZES.portrait),
          image("quality.img3", "Picture — right", "/images/industries/electronics.jpg", SIZES.tall),
        ],
      },
    ],
  },
  {
    id: "services",
    label: "Services",
    path: "/services",
    description: "The four service pages: title, description, what it includes, and the picture of each.",
    groups: [
      { title: "Services page", fields: [text("banner", "Banner title on /services", "Our Services")] },
      ...SERVICES.map((service, i): ContentGroup => ({
        title: `Service ${i + 1}`,
        note: `Page address: /services/${service.slug}`,
        fields: [
          text(`s${i + 1}.title`, "Title", service.title),
          area(`s${i + 1}.desc`, "Description", service.heroDescription),
          image(`s${i + 1}.image`, "Main picture", SERVICE_IMAGES[service.slug] ?? SERVICE_IMAGES.default, SIZES.wide),
          ...service.whatItIncludes.map((item, j) => text(`s${i + 1}.inc${j + 1}`, `Includes — item ${j + 1}`, item)),
        ],
      })),
    ],
  },
  {
    id: "portfolio",
    label: "Portfolio",
    path: "/portfolio",
    description: "Page intro, the six capability cards and the closing call to action.",
    groups: [
      {
        title: "Intro",
        fields: [
          text("banner", "Banner title", "Portfolio"),
          text("intro.eyebrow", "Small line above the heading", PORTFOLIO.eyebrow),
          text("intro.heading", "Heading", PORTFOLIO.heading),
          area("intro.body", "Text", PORTFOLIO.body),
        ],
      },
      {
        title: "Capability cards",
        fields: [
          text("pillars.heading", "Section heading", "What Every Project"),
          text("pillars.accent", "Highlighted part", "Stands On"),
          area("pillars.text", "Intro text", "Six capabilities that work together, from the first conversation to the final delivery."),
          ...CAPABILITIES.flatMap((item, i) => [text(`cap${i + 1}.title`, `Card ${i + 1} — title`, item.title), area(`cap${i + 1}.body`, `Card ${i + 1} — text`, item.description)]),
        ],
      },
      {
        title: "Closing call to action",
        fields: [
          area("cta.text", "Text", "Have a packaging challenge? Let's talk about the work that fits your category."),
          text("cta.button", "Button text", "Discuss Your Project"),
        ],
      },
    ],
  },
  {
    id: "contact",
    label: "Contact",
    path: "/contact",
    description: "Banner and the headings beside the enquiry form. Phone, email and areas are under Site-wide.",
    groups: [
      {
        title: "Contact page",
        fields: [
          text("banner", "Banner title", "Contact Us"),
          text("heading", "Left heading", CONTACT_PAGE.heading),
          area("body", "Left text", CONTACT_PAGE.body),
          text("form.title", "Form heading", CONTACT_PAGE.form.title),
        ],
      },
    ],
  },
  {
    id: "site",
    label: "Site-wide",
    path: "/",
    description: "Phone, email, service areas and the footer — shown on every page.",
    groups: [
      {
        title: "Contact details",
        fields: [
          text("phone", "Phone number", SITE.phone, "Shown as typed. The call link uses the digits only."),
          text("email", "Email address", SITE.email),
          text("areas", "Areas served", SITE.serviceAreas.join(", "), "Separate with commas."),
        ],
      },
      {
        title: "Footer",
        fields: [
          area("footer.blurb", "Short description", FOOTER.blurb),
          text("footer.copyright", "Copyright line", FOOTER.copyright),
        ],
      },
    ],
  },
];

export function getContentPage(id: string) {
  return CONTENT_PAGES.find((page) => page.id === id);
}

export function allFields(page: ContentPage): ContentField[] {
  return page.groups.flatMap((group) => group.fields);
}
