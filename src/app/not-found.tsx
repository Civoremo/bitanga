import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/ui/PageHead";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <PageHead
      tag="Error 404"
      caption="Page not found"
      title="This page isn't on the drawings"
      intro="The link may be old, or the page has moved."
    >
      <Link href="/" className="btn-amber">
        Back to home
      </Link>
    </PageHead>
  );
}
