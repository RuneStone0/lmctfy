import type { Metadata } from "next";
import { Player } from "@/components/Player";

export const metadata: Metadata = {
  title: "a link, instead of a conversation",
  robots: { index: false, follow: false },
};

export default function PlayPage() {
  return <Player />;
}
