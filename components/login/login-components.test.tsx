// @vitest-environment jsdom
/**
 * Unit tests for login page components.
 *
 * Vitest + jsdom — note: LoginPage (server component) is not directly testable
 * in this env; we test the client-side pieces in isolation.
 *
 * Test IDs referenced from MoMorph spec:
 *   GUI-b9805e65 — SAA logo must be non-interactive (not a link)
 *   c18649fa     — Google button shows hover elevation (CSS-only; behaviour tested via class)
 *   37eae882     — Google button shows spinner + disabled state while loading
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor, act } from "@testing-library/react";
import "@testing-library/jest-dom";
import { LanguageSwitcher } from "./language-switcher";
import { LoginHeader } from "./login-header";
import { LoginFooter } from "./login-footer";
import { GoogleSignInButton } from "@/components/auth/google-sign-in-button";

// ---------------------------------------------------------------------------
// Mock next/image — jsdom doesn't support actual image loading
// ---------------------------------------------------------------------------
vi.mock("next/image", () => ({
  default: ({
    src,
    alt,
    width,
    height,
    ...rest
  }: {
    src: string;
    alt: string;
    width?: number;
    height?: number;
    [key: string]: unknown;
  }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} width={width} height={height} {...rest} />
  ),
}));

// ---------------------------------------------------------------------------
// Mock next-intl — provide translations used by components under test
// ---------------------------------------------------------------------------
vi.mock("next-intl", () => ({
  useTranslations: (namespace: string) => (key: string) => {
    const translations: Record<string, Record<string, string>> = {
      LoginPage: {
        googleButton: "LOGIN With Google",
        copyright: "Bản quyền thuộc về Sun* © 2025",
      },
      Common: {
        signingIn: "Đang đăng nhập…",
        selectLanguage: "Select language",
        "lang.vi": "Tiếng Việt",
        "lang.en": "English",
      },
    };
    return translations[namespace]?.[key] ?? key;
  },
}));

// ---------------------------------------------------------------------------
// Mock next-intl/server — used by LoginHeader (getLocale) and LoginFooter
// (getTranslations) which are server components rendered in tests
// ---------------------------------------------------------------------------
vi.mock("next-intl/server", () => ({
  getLocale: async () => "vi",
  getTranslations: async (namespace: string) => (key: string) => {
    const translations: Record<string, Record<string, string>> = {
      LoginPage: {
        googleButton: "LOGIN With Google",
        copyright: "Bản quyền thuộc về Sun* © 2025",
        welcomeLine1: "Bắt đầu hành trình của bạn cùng SAA 2025.",
        welcomeLine2: "Đăng nhập để khám phá!",
        metaTitle: "Đăng nhập — Sun* Annual Awards 2025",
      },
      Common: {
        signingIn: "Đang đăng nhập…",
        selectLanguage: "Select language",
        "lang.vi": "Tiếng Việt",
        "lang.en": "English",
      },
    };
    return translations[namespace]?.[key] ?? key;
  },
}));

// ---------------------------------------------------------------------------
// Mock locale Server Action
// ---------------------------------------------------------------------------
vi.mock("@/lib/i18n/locale-actions", () => ({
  setLocale: vi.fn().mockResolvedValue(undefined),
}));

// ---------------------------------------------------------------------------
// Mock Supabase client for GoogleSignInButton
// ---------------------------------------------------------------------------
const mockSignInWithOAuth = vi.fn();

vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({
    auth: {
      signInWithOAuth: mockSignInWithOAuth,
    },
  }),
}));

// ---------------------------------------------------------------------------
// LanguageSwitcher
// ---------------------------------------------------------------------------
describe("LanguageSwitcher", () => {
  it("renders the trigger button with VN as default language (vi locale)", () => {
    render(<LanguageSwitcher currentLocale="vi" />);
    expect(screen.getByRole("button", { name: /select language/i })).toBeInTheDocument();
    expect(screen.getByText("VN")).toBeInTheDocument();
  });

  it("renders EN as active when currentLocale is en", () => {
    render(<LanguageSwitcher currentLocale="en" />);
    expect(screen.getByText("EN")).toBeInTheDocument();
  });

  it("dropdown is closed on initial render", () => {
    render(<LanguageSwitcher currentLocale="vi" />);
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("opens dropdown when trigger button is clicked", () => {
    render(<LanguageSwitcher currentLocale="vi" />);
    fireEvent.click(screen.getByRole("button", { name: /select language/i }));
    expect(screen.getByRole("listbox")).toBeInTheDocument();
  });

  it("lists VN and EN options when open", () => {
    render(<LanguageSwitcher currentLocale="vi" />);
    fireEvent.click(screen.getByRole("button", { name: /select language/i }));
    const options = screen.getAllByRole("option");
    expect(options).toHaveLength(2);
    expect(options[0]).toHaveTextContent("VN");
    expect(options[1]).toHaveTextContent("EN");
  });

  it("calls setLocale with 'en' and closes dropdown when EN option is clicked", async () => {
    const { setLocale } = await import("@/lib/i18n/locale-actions");
    render(<LanguageSwitcher currentLocale="vi" />);
    // Open
    fireEvent.click(screen.getByRole("button", { name: /select language/i }));
    // Select EN
    const enOption = screen.getAllByRole("option")[1];
    fireEvent.click(enOption);
    // Dropdown closed
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    // setLocale called with 'en'
    expect(setLocale).toHaveBeenCalledWith("en");
  });

  it("closes dropdown on Escape key", () => {
    render(<LanguageSwitcher currentLocale="vi" />);
    fireEvent.click(screen.getByRole("button", { name: /select language/i }));
    expect(screen.getByRole("listbox")).toBeInTheDocument();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("closes dropdown on outside click", () => {
    const { container } = render(
      <div>
        <LanguageSwitcher currentLocale="vi" />
        <button data-testid="outside">outside</button>
      </div>,
    );
    // Open
    fireEvent.click(screen.getByRole("button", { name: /select language/i }));
    expect(screen.getByRole("listbox")).toBeInTheDocument();
    // Click outside
    fireEvent.mouseDown(screen.getByTestId("outside"));
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    void container; // prevent unused-var warning
  });

  it("button has aria-haspopup and aria-expanded attributes", () => {
    render(<LanguageSwitcher currentLocale="vi" />);
    const btn = screen.getByRole("button", { name: /select language/i });
    expect(btn).toHaveAttribute("aria-haspopup", "listbox");
    expect(btn).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(btn);
    expect(btn).toHaveAttribute("aria-expanded", "true");
  });
});

// ---------------------------------------------------------------------------
// LoginHeader — GUI-b9805e65: SAA logo must be a plain image, NOT a link
// ---------------------------------------------------------------------------
describe("LoginHeader", () => {
  it("renders the SAA logo as a plain image (not a link)", async () => {
    render(await LoginHeader());
    const logo = screen.getByAltText(/sun\* awards/i);
    expect(logo.tagName.toLowerCase()).toBe("img");
    // Must NOT be wrapped in an <a> tag
    expect(logo.closest("a")).toBeNull();
  });

  it("renders the language switcher", async () => {
    render(await LoginHeader());
    expect(screen.getByRole("button", { name: /select language/i })).toBeInTheDocument();
  });
});

// ---------------------------------------------------------------------------
// LoginFooter
// ---------------------------------------------------------------------------
describe("LoginFooter", () => {
  it("displays the copyright notice", async () => {
    render(await LoginFooter());
    expect(screen.getByText(/bản quyền thuộc về sun\*/i)).toBeInTheDocument();
    expect(screen.getByText(/2025/)).toBeInTheDocument();
  });
});

// ---------------------------------------------------------------------------
// GoogleSignInButton — tests 37eae882 (loading/spinner) + c18649fa (hover class)
// ---------------------------------------------------------------------------
describe("GoogleSignInButton", () => {
  beforeEach(() => {
    mockSignInWithOAuth.mockReset();
  });

  it("renders the LOGIN With Google button", () => {
    render(<GoogleSignInButton />);
    expect(screen.getByRole("button", { name: /login with google/i })).toBeInTheDocument();
  });

  it("renders the Google icon when not loading", () => {
    render(<GoogleSignInButton />);
    const icon = screen.getByRole("button").querySelector("img");
    expect(icon).toHaveAttribute("src", "/login/icon-google.svg");
  });

  it("test 37eae882: button is disabled and shows spinner while OAuth redirect is pending", async () => {
    // Simulate OAuth call that never resolves (redirect in progress)
    mockSignInWithOAuth.mockReturnValue(new Promise(() => {}));

    render(<GoogleSignInButton />);
    const btn = screen.getByRole("button", { name: /login with google/i });
    fireEvent.click(btn);

    await waitFor(() => {
      expect(btn).toBeDisabled();
    });

    // Spinner SVG should be present; Google img should be gone
    expect(btn.querySelector("svg")).toBeInTheDocument();
    expect(btn.querySelector("img")).toBeNull();
    expect(screen.getByText(/đang đăng nhập/i)).toBeInTheDocument();
  });

  it("test 37eae882: button is re-enabled and shows error when OAuth fails", async () => {
    mockSignInWithOAuth.mockResolvedValue({
      error: { message: "OAuth failed" },
    });

    render(<GoogleSignInButton />);
    const btn = screen.getByRole("button", { name: /login with google/i });

    await act(async () => {
      fireEvent.click(btn);
    });

    await waitFor(() => {
      expect(btn).not.toBeDisabled();
    });

    expect(screen.getByRole("alert")).toHaveTextContent("OAuth failed");
  });

  it("calls signInWithOAuth with google provider and correct redirectTo", async () => {
    mockSignInWithOAuth.mockResolvedValue({ error: null });

    render(<GoogleSignInButton />);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /login with google/i }));
    });

    expect(mockSignInWithOAuth).toHaveBeenCalledWith(
      expect.objectContaining({
        provider: "google",
        options: expect.objectContaining({
          redirectTo: expect.stringContaining("/auth/callback"),
        }),
      }),
    );
  });

  it("test c18649fa: login-google-btn CSS class is present for hover-elevation styling", () => {
    render(<GoogleSignInButton />);
    const btn = screen.getByRole("button", { name: /login with google/i });
    expect(btn.classList.contains("login-google-btn")).toBe(true);
  });
});
