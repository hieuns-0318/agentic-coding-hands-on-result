/**
 * HomeHeader — sticky top navigation bar for the homepage.
 *
 * Design values sourced from MoMorph node 2167:9091 (mms_A1_Header):
 *   width: 1512px (full)  height: 80px
 *   padding: 12px 144px
 *   background: rgba(16, 20, 23, 0.8)
 *   gap between logo+nav and controls: 238px (space-between)
 *
 * Nav text (node I2167:9091;178:653):
 *   Montserrat 700 14px/20px  letter-spacing: 0.1px  color: #FFFFFF
 *   Selected: color #FFEA9E + text-shadow + border-bottom 1px solid #FFEA9E
 *
 * Right controls: LanguageSwitcher (108×56) + Bell icon (40×40) + User icon (40×40 border #998C5F)
 */

import Image from "next/image";
import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { LanguageSwitcher } from "@/components/login/language-switcher";

type HeaderNavKey = "aboutSaa" | "awardsInfo" | "kudos";

interface HomeHeaderProps {
  /** Which nav entry is highlighted. Homepage = "aboutSaa" (default);
      /award-information passes "awardsInfo". */
  active?: HeaderNavKey;
}

export async function HomeHeader({ active = "aboutSaa" }: HomeHeaderProps = {}) {
  const [t, locale] = await Promise.all([
    getTranslations("Homepage"),
    getLocale(),
  ]);

  const navLinks = [
    // About SAA 2025 → homepage; Sun* Kudos page is out of scope → stays "#".
    { key: "aboutSaa", label: t("nav.aboutSaa"), href: "/", active: active === "aboutSaa" },
    { key: "awardsInfo", label: t("nav.awardsInfo"), href: "/award-information", active: active === "awardsInfo" },
    { key: "kudos", label: t("nav.kudos"), href: "/kudos", active: active === "kudos" },
  ];

  return (
    <header className="home-header sticky top-0 z-50 w-full">
      <div className="home-header__inner">
        {/* Left: Logo + Nav */}
        <div className="home-header__left">
          {/* Logo — node I2167:9091;178:1033 — 52×48px → homepage */}
          <Link href="/" aria-label="Sun* Annual Awards 2025" className="shrink-0">
            <Image
              src="/home/logo.png"
              alt="Sun* Annual Awards"
              width={52}
              height={48}
              priority
              className="object-contain"
            />
          </Link>

          {/* Navigation links */}
          <nav aria-label="Main navigation">
            <ul className="home-header__nav">
              {navLinks.map((link) => (
                <li key={link.key}>
                  <Link
                    href={link.href}
                    className={
                      link.active
                        ? "home-header__nav-link home-header__nav-link--active"
                        : "home-header__nav-link"
                    }
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {/* Right: Bell + Language + User (switcher sits between the icons) */}
        <div className="home-header__right">
          {/* Bell / Notification — node I2167:9091;186:2101 — 40×40px.
              Presentational placeholder (no menu yet) → hidden from a11y tree. */}
          <span className="home-header__icon-btn" aria-hidden="true">
            <Image src="/home/icon-bell.svg" alt="" width={24} height={24} />
          </span>

          {/* Language switcher — reuse login component */}
          <LanguageSwitcher currentLocale={locale} />

          {/* User avatar — node I2167:9091;186:1597 — 40×40px, border 1px solid #998C5F.
              Presentational placeholder (no account menu yet) → hidden from a11y tree. */}
          <span className="home-header__user-btn" aria-hidden="true">
            <Image src="/home/icon-user.svg" alt="" width={24} height={24} />
          </span>
        </div>
      </div>
    </header>
  );
}
