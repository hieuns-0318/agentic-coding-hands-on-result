/**
 * Award category data — typed array used by AwardsSection + AwardCard.
 * imageSrc points to public/home/ assets (downloaded by Part A/B).
 * titleKey / descKey reference Homepage.awards.{slug} i18n keys.
 *
 * Note: award image files (award-*.png) are downloaded by Part B.
 * The paths are defined here so Part B only fills the files, not this array.
 */

export interface AwardCategory {
  /** URL-safe slug, used for card href ("#slug") and i18n key derivation */
  slug: string;
  /** Path relative to /public — served at this URL path by Next.js */
  imageSrc: string;
  /** i18n key under Homepage.awards for the award title (image asset) */
  titleKey: string;
  /** i18n key under Homepage.awards for the award description */
  descKey: string;
}

export const AWARD_CATEGORIES: AwardCategory[] = [
  {
    slug: "top-talent",
    imageSrc: "/home/award-top-talent.png",
    titleKey: "awards.topTalent.title",
    descKey: "awards.topTalent.desc",
  },
  {
    slug: "top-project",
    imageSrc: "/home/award-top-project.png",
    titleKey: "awards.topProject.title",
    descKey: "awards.topProject.desc",
  },
  {
    slug: "top-project-leader",
    imageSrc: "/home/award-top-project-leader.png",
    titleKey: "awards.topProjectLeader.title",
    descKey: "awards.topProjectLeader.desc",
  },
  {
    slug: "best-manager",
    imageSrc: "/home/award-best-manager.png",
    titleKey: "awards.bestManager.title",
    descKey: "awards.bestManager.desc",
  },
  {
    slug: "signature-creator",
    imageSrc: "/home/award-signature-creator.png",
    titleKey: "awards.signatureCreator.title",
    descKey: "awards.signatureCreator.desc",
  },
  {
    slug: "mvp",
    imageSrc: "/home/award-mvp.png",
    titleKey: "awards.mvp.title",
    descKey: "awards.mvp.desc",
  },
];
