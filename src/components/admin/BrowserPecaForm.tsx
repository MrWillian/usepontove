"use client";

import type { ComponentProps } from "react";
import { removeFoto, uploadFoto } from "@/lib/pecas/repo";
import { createClient } from "@/lib/supabase/browser";
import { PecaForm } from "./PecaForm";

// The photo goes straight from the browser to the bucket with the artisan's
// session (design approach A); the text goes through the save action.
const upload = (path: string, file: File) => uploadFoto(createClient(), path, file);
const removeUpload = (path: string) => removeFoto(createClient(), path);

type Props = Omit<ComponentProps<typeof PecaForm>, "upload" | "removeUpload">;

export function BrowserPecaForm(props: Props) {
  return <PecaForm {...props} upload={upload} removeUpload={removeUpload} />;
}
