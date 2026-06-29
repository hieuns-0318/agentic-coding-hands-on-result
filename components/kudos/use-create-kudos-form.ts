/**
 * useCreateKudosForm — form state + validation for the Create Kudos dialog.
 *
 * Holds field values, derived errors, and the `isValid` gate. Submission
 * (image upload → createKudosAction) is orchestrated by CreateKudosDialog, not
 * here, so this hook stays UI-only and easy to unit-test.
 *
 * Valid when: receiver set + title non-empty + content non-empty + ≥1 hashtag.
 */

"use client";

import { useState, useCallback } from "react";
import type { Member } from "@/lib/kudos/types";

export interface CreateKudosFormValues {
  receiver: Member | null;
  title: string;
  /** Serialized HTML string from the rich-text editor. */
  content: string;
  hashtags: string[];
  images: File[];
  isAnonymous: boolean;
  anonymousName: string | null;
}

export interface CreateKudosFormErrors {
  receiver?: string;
  title?: string;
  content?: string;
  hashtags?: string;
  images?: string;
  anonymousName?: string;
}

export interface UseCreateKudosFormReturn {
  values: CreateKudosFormValues;
  errors: CreateKudosFormErrors;
  isValid: boolean;
  setReceiver: (member: Member | null) => void;
  setTitle: (title: string) => void;
  setContent: (content: string) => void;
  addHashtag: (label: string) => void;
  removeHashtag: (index: number) => void;
  addImages: (files: File[]) => void;
  removeImage: (index: number) => void;
  setIsAnonymous: (value: boolean) => void;
  setAnonymousName: (name: string) => void;
  reset: () => void;
}

const INITIAL_VALUES: CreateKudosFormValues = {
  receiver: null,
  title: "",
  content: "",
  hashtags: [],
  images: [],
  isAnonymous: false,
  anonymousName: null,
};

export function useCreateKudosForm(): UseCreateKudosFormReturn {
  const [values, setValues] = useState<CreateKudosFormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<CreateKudosFormErrors>({});

  const isValid =
    values.receiver !== null &&
    values.title.trim().length > 0 &&
    values.content.trim().length > 0 &&
    values.hashtags.length >= 1;

  const setReceiver = useCallback((member: Member | null) => {
    setValues((v) => ({ ...v, receiver: member }));
    setErrors((e) => ({ ...e, receiver: undefined }));
  }, []);

  const setTitle = useCallback((title: string) => {
    setValues((v) => ({ ...v, title }));
    setErrors((e) => ({ ...e, title: undefined }));
  }, []);

  const setContent = useCallback((content: string) => {
    setValues((v) => ({ ...v, content }));
    setErrors((e) => ({ ...e, content: undefined }));
  }, []);

  const addHashtag = useCallback((label: string) => {
    const trimmed = label.trim();
    if (!trimmed) return;
    setValues((v) => {
      if (v.hashtags.length >= 5) {
        setErrors((e) => ({ ...e, hashtags: "errHashtagMax" }));
        return v;
      }
      // Ignore duplicates — dropdown toggle should handle this, but guard here too.
      if (v.hashtags.includes(trimmed)) return v;
      setErrors((e) => ({ ...e, hashtags: undefined }));
      return { ...v, hashtags: [...v.hashtags, trimmed] };
    });
  }, []);

  const removeHashtag = useCallback((index: number) => {
    setValues((v) => {
      const next = v.hashtags.filter((_, i) => i !== index);
      return { ...v, hashtags: next };
    });
    setErrors((e) => ({ ...e, hashtags: undefined }));
  }, []);

  const addImages = useCallback((files: File[]) => {
    setValues((v) => {
      const valid = files.filter((f) =>
        ["image/jpeg", "image/png"].includes(f.type)
      );
      const invalid = files.some(
        (f) => !["image/jpeg", "image/png"].includes(f.type)
      );
      if (invalid) {
        setErrors((e) => ({ ...e, images: "errImageType" }));
      }
      const combined = [...v.images, ...valid].slice(0, 5);
      if (combined.length >= 5) {
        setErrors((e) => ({ ...e, images: "errImageMax" }));
      }
      return { ...v, images: combined };
    });
  }, []);

  const removeImage = useCallback((index: number) => {
    setValues((v) => ({
      ...v,
      images: v.images.filter((_, i) => i !== index),
    }));
    setErrors((e) => ({ ...e, images: undefined }));
  }, []);

  const setIsAnonymous = useCallback((value: boolean) => {
    setValues((v) => ({
      ...v,
      isAnonymous: value,
      anonymousName: value ? v.anonymousName : null,
    }));
  }, []);

  const setAnonymousName = useCallback((name: string) => {
    setValues((v) => ({ ...v, anonymousName: name }));
  }, []);

  const reset = useCallback(() => {
    setValues(INITIAL_VALUES);
    setErrors({});
  }, []);

  return {
    values,
    errors,
    isValid,
    setReceiver,
    setTitle,
    setContent,
    addHashtag,
    removeHashtag,
    addImages,
    removeImage,
    setIsAnonymous,
    setAnonymousName,
    reset,
  };
}
