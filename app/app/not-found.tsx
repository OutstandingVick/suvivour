import Link from "next/link";
import { EmptyState } from "@/components/States";

export default function NotFound() {
  return (
    <EmptyState title="Nothing here">
      That market or receipt doesn’t exist.{" "}
      <Link href="/pools" className="text-info underline">
        Back to pools
      </Link>
    </EmptyState>
  );
}
