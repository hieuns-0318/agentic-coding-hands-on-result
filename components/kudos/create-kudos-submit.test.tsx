/**
 * Integration test for CreateKudosDialog submit wiring (P7).
 *
 * Verifies the submit flow: upload images → createKudosAction → success toast +
 * close + router.refresh. The form hook is mocked to a known-valid state so the
 * test targets the dialog's submit orchestration, not field interaction (covered
 * in create-kudos-dialog.test.tsx).
 *
 * @vitest-environment jsdom
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { Member } from "@/lib/kudos/types";

// Shared mock fns — hoisted so vi.mock factories may reference them.
const h = vi.hoisted(() => {
  const receiver: Member = {
    id: "r1",
    name: "Người Nhận",
    email: "r1@sun-asterisk.com",
    avatarUrl: "/kudos/avatar-1.png",
    department: "CEVC10",
    title: "Super Hero",
    stars: 1,
    kudosReceived: 12,
    kudosSent: 3,
    heartsReceived: 5,
    secretBoxOpened: 0,
    secretBoxUnopened: 0,
  };
  return {
    refresh: vi.fn(),
    toastSuccess: vi.fn(),
    toastError: vi.fn(),
    reset: vi.fn(),
    createKudosAction: vi.fn(
      async (): Promise<{ ok: boolean; id?: string; error?: string }> => ({ ok: true, id: "k1" }),
    ),
    searchMembersAction: vi.fn(async (): Promise<Member[]> => []),
    uploadKudosImages: vi.fn(async (): Promise<string[]> => [
      "https://x/storage/v1/object/public/kudos-images/u/a.jpg",
    ]),
    validForm: {
      values: {
        receiver,
        title: "  Người truyền cảm hứng  ",
        content: "<p>Cảm ơn bạn</p>",
        hashtags: ["#Toàn diện"],
        images: [] as File[],
        isAnonymous: false,
        anonymousName: null,
      },
      errors: {},
      isValid: true,
      setReceiver: vi.fn(),
      setTitle: vi.fn(),
      setContent: vi.fn(),
      addHashtag: vi.fn(),
      removeHashtag: vi.fn(),
      addImages: vi.fn(),
      removeImage: vi.fn(),
      setIsAnonymous: vi.fn(),
      setAnonymousName: vi.fn(),
      submit: vi.fn(),
    },
  };
});

// --- Module mocks ----------------------------------------------------------
vi.mock("next-intl", () => ({ useTranslations: () => (key: string) => key }));
vi.mock("next/image", () => ({
  // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
  default: (props: Record<string, unknown>) => <img {...(props as object)} />,
}));
vi.mock("isomorphic-dompurify", () => ({ default: { sanitize: (html: string) => html } }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: h.refresh }) }));
vi.mock("sonner", () => ({ toast: { success: h.toastSuccess, error: h.toastError } }));
vi.mock("@/lib/kudos/actions", () => ({
  createKudosAction: h.createKudosAction,
  searchMembersAction: h.searchMembersAction,
  fetchHashtagsAction: vi.fn(async () => [
    { id: 1, label: "#Toàn diện" },
    { id: 2, label: "#Giỏi chuyên môn" },
    { id: 3, label: "#Hiệu suất cao" },
    { id: 4, label: "#Truyền cảm hứng" },
    { id: 5, label: "#Cống hiến" },
  ]),
}));
vi.mock("@/lib/kudos/upload-kudos-images", () => ({ uploadKudosImages: h.uploadKudosImages }));
vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({ auth: { getUser: async () => ({ data: { user: { id: "uid1" } } }) } }),
}));
vi.mock("@/components/kudos/use-create-kudos-form", () => ({
  useCreateKudosForm: () => ({ ...h.validForm, reset: h.reset }),
}));

// Import AFTER mocks are registered.
import { CreateKudosDialog } from "@/components/kudos/create-kudos-dialog";

describe("CreateKudosDialog submit wiring", () => {
  beforeEach(() => {
    h.createKudosAction.mockClear();
    h.toastSuccess.mockClear();
    h.toastError.mockClear();
    h.refresh.mockClear();
    h.reset.mockClear();
    h.createKudosAction.mockResolvedValue({ ok: true, id: "k1" });
  });

  it("submits valid form: calls createKudosAction with trimmed title, toasts success, closes, refreshes", async () => {
    const onOpenChange = vi.fn();
    render(<CreateKudosDialog open onOpenChange={onOpenChange} />);

    await userEvent.click(screen.getByRole("button", { name: "submit" }));

    await waitFor(() => expect(h.createKudosAction).toHaveBeenCalledTimes(1));
    expect(h.createKudosAction).toHaveBeenCalledWith(
      expect.objectContaining({
        receiverId: "r1",
        title: "Người truyền cảm hứng", // trimmed
        content: "<p>Cảm ơn bạn</p>",
        hashtags: ["#Toàn diện"],
        isAnonymous: false,
        anonymousName: null,
      }),
    );
    expect(h.toastSuccess).toHaveBeenCalledTimes(1);
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(h.refresh).toHaveBeenCalledTimes(1);
  });

  it("shows an error toast when the action fails", async () => {
    h.createKudosAction.mockResolvedValueOnce({ ok: false, error: "unknown" });
    const onOpenChange = vi.fn();
    render(<CreateKudosDialog open onOpenChange={onOpenChange} />);

    await userEvent.click(screen.getByRole("button", { name: "submit" }));

    await waitFor(() => expect(h.toastError).toHaveBeenCalledTimes(1));
    expect(h.toastSuccess).not.toHaveBeenCalled();
    expect(h.refresh).not.toHaveBeenCalled();
  });
});
