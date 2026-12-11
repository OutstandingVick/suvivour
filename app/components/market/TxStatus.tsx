import { explorerTx } from "@/lib/env";
import type { TxState } from "./useSendInstructions";

export function TxStatus({ state, success }: { state: TxState; success: string }) {
  if (state.kind === "idle") return null;
  if (state.kind === "pending")
    return (
      <p role="status" className="text-sm text-muted">
        {state.label}
      </p>
    );
  if (state.kind === "error")
    return (
      <p role="alert" className="text-sm text-dies-text">
        {state.message}
      </p>
    );
  return (
    <p role="status" className="text-sm text-text">
      {success}{" "}
      <a
        href={explorerTx(state.signature)}
        target="_blank"
        rel="noopener noreferrer"
        className="text-info underline"
      >
        View transaction
      </a>
    </p>
  );
}
