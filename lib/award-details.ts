/**
 * Award detail data — typed array driving the left-nav (components/awards/award-nav.tsx)
 * and the detail blocks (components/awards/award-detail-block.tsx) on /award-information.
 *
 * Source of truth: MoMorph screen zFYDgyj_pD ("Hệ thống giải thưởng SAA 2025"),
 * design items D.1–D.6. Quantities / units / prize values transcribed verbatim
 * from the rendered design.
 *
 * Trophy visual is composed in CSS: a shared 336×336 frame (public/awards/trophy-frame.png)
 * with the award name graphic (reused from public/home/award-<slug>.png) centred on top.
 *
 * `slug` MUST equal the homepage slugs in lib/awards.ts so the homepage award-card
 * deep-links (`/award-information#<slug>`) land on the matching block.
 */

export interface AwardPrize {
  /** Concrete monetary value, identical across locales (e.g. "7.000.000 VNĐ"). */
  value: string;
  /** i18n key under AwardInfo.meta for the caption below the value. */
  captionKey: "meta.perAward" | "meta.forIndividual" | "meta.forTeam";
}

export interface AwardDetail {
  /** Anchor id + i18n segment; matches lib/awards.ts slugs. */
  slug: string;
  /** Award name graphic reused from the homepage (gold text PNG). */
  nameImg: string;
  /** i18n key under AwardInfo.nav for the left-nav label. */
  navKey: string;
  /** i18n key under AwardInfo.items.<slug> for the block title. */
  titleKey: string;
  /** i18n key under AwardInfo.items.<slug> for the long description. */
  descKey: string;
  /** Award count, e.g. "10" / "02" / "01". */
  quantity: string;
  /** i18n key under AwardInfo.items.<slug> for the quantity unit. */
  unitKey: string;
  /** One prize normally; Signature 2025 - Creator has two (individual / team). */
  prizes: AwardPrize[];
}

/** Order MUST match the design top-to-bottom (TC ID-5). */
export const AWARD_DETAILS: AwardDetail[] = [
  {
    slug: "top-talent",
    nameImg: "/home/award-top-talent.png",
    navKey: "nav.top-talent",
    titleKey: "items.top-talent.title",
    descKey: "items.top-talent.desc",
    quantity: "10",
    unitKey: "items.top-talent.unit",
    prizes: [{ value: "7.000.000 VNĐ", captionKey: "meta.perAward" }],
  },
  {
    slug: "top-project",
    nameImg: "/home/award-top-project.png",
    navKey: "nav.top-project",
    titleKey: "items.top-project.title",
    descKey: "items.top-project.desc",
    quantity: "02",
    unitKey: "items.top-project.unit",
    prizes: [{ value: "15.000.000 VNĐ", captionKey: "meta.perAward" }],
  },
  {
    slug: "top-project-leader",
    nameImg: "/home/award-top-project-leader.png",
    navKey: "nav.top-project-leader",
    titleKey: "items.top-project-leader.title",
    descKey: "items.top-project-leader.desc",
    quantity: "03",
    unitKey: "items.top-project-leader.unit",
    prizes: [{ value: "7.000.000 VNĐ", captionKey: "meta.perAward" }],
  },
  {
    slug: "best-manager",
    nameImg: "/home/award-best-manager.png",
    navKey: "nav.best-manager",
    titleKey: "items.best-manager.title",
    descKey: "items.best-manager.desc",
    quantity: "01",
    unitKey: "items.best-manager.unit",
    prizes: [{ value: "10.000.000 VNĐ", captionKey: "meta.perAward" }],
  },
  {
    slug: "signature-creator",
    nameImg: "/home/award-signature-creator.png",
    navKey: "nav.signature-creator",
    titleKey: "items.signature-creator.title",
    descKey: "items.signature-creator.desc",
    quantity: "01",
    unitKey: "items.signature-creator.unit",
    prizes: [
      { value: "5.000.000 VNĐ", captionKey: "meta.forIndividual" },
      { value: "8.000.000 VNĐ", captionKey: "meta.forTeam" },
    ],
  },
  {
    slug: "mvp",
    nameImg: "/home/award-mvp.png",
    navKey: "nav.mvp",
    titleKey: "items.mvp.title",
    descKey: "items.mvp.desc",
    quantity: "01",
    unitKey: "items.mvp.unit",
    prizes: [{ value: "15.000.000 VNĐ", captionKey: "meta.perAward" }],
  },
];
