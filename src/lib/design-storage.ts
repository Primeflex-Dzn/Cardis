import { CardDesignSchema, type CardDesign } from "./template-schema";

const STORAGE_KEY_PREFIX = "cardis:design:";

function getStorageKey(templateId: string): string {
  return `${STORAGE_KEY_PREFIX}${templateId}`;
}

export async function saveDesign(design: CardDesign): Promise<void> {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.setItem(
      getStorageKey(design.templateId),
      JSON.stringify(design)
    );
  } catch {
    // Ignore storage quota / privacy mode errors cleanly
  }
}

export async function loadDesign(
  templateId: string
): Promise<CardDesign | null> {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(getStorageKey(templateId));
    if (!raw) {
      return null;
    }

    const parsedJson: unknown = JSON.parse(raw);
    const result = CardDesignSchema.safeParse(parsedJson);
    if (!result.success || result.data.templateId !== templateId) {
      return null;
    }

    return result.data;
  } catch {
    return null;
  }
}

export async function clearDesign(templateId: string): Promise<void> {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.removeItem(getStorageKey(templateId));
  } catch {
    // Ignore storage removal errors cleanly
  }
}
