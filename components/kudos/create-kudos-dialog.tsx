/**
 * CreateKudosDialog — full "Viết Kudo" modal.
 *
 * Cream modal (bg #FFF8E1) centered via shadcn Dialog.
 * Composes all field sub-components via useCreateKudosForm.
 * P7 integration: submit uploads images → createKudosAction (sanitized
 * server-side) → success toast + close + router.refresh so the new kudos
 * appears in the /kudos feed (realtime only carries the bare row).
 *
 * Design: MoMorph node 520:11647 "Viết KUDO" (ihQ26W78P2)
 *   Container: 752px wide, padding 40px, radius 24px, bg rgba(255,248,225,1)
 *   Gap between sections: 32px
 */

"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { useCreateKudosForm } from "@/components/kudos/use-create-kudos-form";
import { RecipientSelect } from "@/components/kudos/recipient-select";
import { KudosTitleField } from "@/components/kudos/kudos-title-field";
import { RichTextEditor } from "@/components/kudos/rich-text-editor";
import { HashtagChips } from "@/components/kudos/hashtag-chips";
import { ImageUploader } from "@/components/kudos/image-uploader";
import { AnonymousToggle } from "@/components/kudos/anonymous-toggle";
import { searchMembersAction, createKudosAction, fetchHashtagsAction } from "@/lib/kudos/actions";
import { uploadKudosImages } from "@/lib/kudos/upload-kudos-images";
import { createClient } from "@/lib/supabase/client";
import type { Member, Hashtag } from "@/lib/kudos/types";

interface CreateKudosDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Member-search fn; defaults to the real server action (overridable in tests). */
  searchMembers?: (query: string) => Promise<Member[]>;
  /** Hashtag-list fn; defaults to the real server action (overridable in tests). */
  fetchHashtags?: () => Promise<Hashtag[]>;
}

export function CreateKudosDialog({
  open,
  onOpenChange,
  searchMembers = searchMembersAction,
  fetchHashtags = fetchHashtagsAction,
}: CreateKudosDialogProps) {
  const t = useTranslations("CreateKudos");
  const form = useCreateKudosForm();
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [hashtagOptions, setHashtagOptions] = useState<Hashtag[]>([]);

  // Fetch the fixed hashtag list once when the dialog first opens.
  useEffect(() => {
    if (!open || hashtagOptions.length > 0) return;
    fetchHashtags()
      .then(setHashtagOptions)
      .catch(() => {
        // Non-fatal: user can still submit with whatever options loaded.
      });
  }, [open, fetchHashtags, hashtagOptions.length]);

  function handleClose() {
    onOpenChange(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.isValid || submitting) return;
    const { receiver, title, content, hashtags, images, isAnonymous, anonymousName } =
      form.values;
    if (!receiver) return;

    setSubmitting(true);
    try {
      // Resolve the uploader's own id (storage folder is scoped to auth.uid()).
      const supabase = createClient();
      const { data: userData } = await supabase.auth.getUser();
      const uid = userData.user?.id;
      if (!uid) {
        toast.error(t("errSubmit"));
        return;
      }

      const imageUrls = images.length ? await uploadKudosImages(images, uid) : [];

      const res = await createKudosAction({
        receiverId: receiver.id,
        title: title.trim(),
        content,
        hashtags,
        images: imageUrls,
        isAnonymous,
        anonymousName: isAnonymous ? anonymousName : null,
      });

      if (res.ok) {
        toast.success(t("submitSuccess"));
        form.reset();
        onOpenChange(false);
        router.refresh();
      } else {
        toast.error(t("errSubmit"));
      }
    } catch {
      toast.error(t("errSubmit"));
    } finally {
      setSubmitting(false);
    }
  }

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      form.reset();
    }
    onOpenChange(nextOpen);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        className="create-kudos-dialog"
        showCloseButton={false}
        aria-describedby={undefined}
      >
        {/* Visually hidden title for a11y */}
        <DialogTitle className="create-kudos-dialog__title">
          {t("modalTitle")}
        </DialogTitle>

        <form
          onSubmit={handleSubmit}
          className="create-kudos-dialog__form"
          noValidate
        >
          {/* Recipient */}
          <RecipientSelect
            value={form.values.receiver}
            onChange={form.setReceiver}
            searchMembers={searchMembers}
            error={form.errors.receiver}
          />

          {/* Title / Danh hiệu */}
          <KudosTitleField
            value={form.values.title}
            onChange={form.setTitle}
            error={form.errors.title}
          />

          {/* Rich-text editor */}
          <RichTextEditor
            value={form.values.content}
            onChange={form.setContent}
            searchMembers={searchMembers}
            error={form.errors.content}
          />

          {/* Hashtag chips */}
          <HashtagChips
            hashtags={form.values.hashtags}
            options={hashtagOptions}
            onAdd={form.addHashtag}
            onRemove={form.removeHashtag}
            error={form.errors.hashtags}
          />

          {/* Image uploader */}
          <ImageUploader
            images={form.values.images}
            onAdd={form.addImages}
            onRemove={form.removeImage}
            error={form.errors.images}
          />

          {/* Anonymous toggle */}
          <AnonymousToggle
            isAnonymous={form.values.isAnonymous}
            anonymousName={form.values.anonymousName}
            onToggle={form.setIsAnonymous}
            onNameChange={form.setAnonymousName}
          />

          {/* Footer buttons */}
          <div className="create-kudos-dialog__footer">
            <button
              type="button"
              className="create-kudos-dialog__btn create-kudos-dialog__btn--cancel"
              onClick={handleClose}
              disabled={submitting}
            >
              {t("cancel")}
              <X size={20} className="create-kudos-dialog__btn-icon" aria-hidden="true" />
            </button>
            <button
              type="submit"
              className="create-kudos-dialog__btn create-kudos-dialog__btn--submit"
              disabled={!form.isValid || submitting}
              aria-disabled={!form.isValid || submitting}
              aria-busy={submitting}
            >
              {t("submit")}
              {/* Send icon — design asset (▷). */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/kudos/icon-sent.svg"
                alt=""
                width={24}
                height={24}
                className="create-kudos-dialog__btn-icon"
                aria-hidden="true"
              />
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
