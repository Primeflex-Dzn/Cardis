import type { Metadata } from "next";
import { EditorShell } from "@/components/editor/EditorShell";

export const metadata: Metadata = {
  title: "Edit card — Cardis",
};

export default function EditorPage() {
  return <EditorShell />;
}
