/**
 * HomeFooter — node 5001:14800 (mms_7_Footer)
 * Design: 1512px width, padding 40px 90px
 *   border-top: 1px solid #2E3940
 *   flex row, align center, justify space-between
 * Left: logo (69×64) + nav links (gap 48px)
 *   Nav: About SAA 2025 | Award Information (highlight #FFEA9E) | Sun* Kudos | Tiêu chuẩn chung
 *   Nav link: Montserrat 700 16px/24px #FFFFFF, padding 16px
 * Right: copyright — Montserrat Alternates 700 16px/24px #FFFFFF
 */

import { getTranslations } from "next-intl/server";
import Image from "next/image";
import Link from "next/link";

type FooterNavKey = "aboutSaa" | "awardsInfo" | "kudos" | "generalStandards";

interface HomeFooterProps {
  /** Which footer entry is highlighted (gold). Homepage = "aboutSaa" (default);
      /award-information passes "awardsInfo". */
  active?: FooterNavKey;
}

export async function HomeFooter({ active = "aboutSaa" }: HomeFooterProps = {}) {
  const t = await getTranslations("Homepage");

  // About SAA 2025 → homepage; Sun* Kudos & Tiêu chuẩn chung are out of scope → "#".
  const navLinks = [
    { key: "footer.aboutSaa" as const, navKey: "aboutSaa" as const, href: "/" },
    { key: "footer.awardsInfo" as const, navKey: "awardsInfo" as const, href: "/award-information" },
    { key: "footer.kudos" as const, navKey: "kudos" as const, href: "/kudos" },
    { key: "footer.generalStandards" as const, navKey: "generalStandards" as const, href: "#" },
  ];

  return (
    <footer aria-label="Site footer" className="home-footer">
      <div className="home-footer__inner">
        {/* Left: logo + nav */}
        <div className="home-footer__left">
          {/* Logo — I5001:14800;342:1408;178:1030 — 69×64px → homepage */}
          <Link href="/" aria-label="Sun* Annual Awards 2025" className="shrink-0">
            <Image
              src="/home/footer-logo.png"
              alt="Sun* Annual Awards 2025"
              width={69}
              height={64}
              className="home-footer__logo"
            />
          </Link>

          {/* Nav links — Frame 476, gap 48px */}
          <nav aria-label="Footer navigation">
            <ul className="home-footer__nav">
              {navLinks.map(({ key, navKey, href }) => (
                <li key={key}>
                  <Link
                    href={href}
                    className={`home-footer__nav-link${navKey === active ? " home-footer__nav-link--highlight" : ""}`}
                  >
                    {t(key)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {/* Copyright — I5001:14800;342:1413 */}
        <p className="home-footer__copyright">{t("footer.copyright")}</p>
      </div>
    </footer>
  );
}
