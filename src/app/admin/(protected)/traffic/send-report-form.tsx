"use client";

import Link from "next/link";
import { useActionState } from "react";
import { sendTrafficReportAction, type TrafficReportState } from "./actions";

export function SendReportForm({ recipient }: { recipient: string }) {
  const [state, action, pending] = useActionState<TrafficReportState>(() => sendTrafficReportAction(), undefined);
  return (
    <form action={action} className="flex flex-wrap items-center gap-3">
      <p className="text-sm text-neutral-600">
        {recipient ? <>Reports go to <span className="font-medium">{recipient}</span>.</> : "No report email set."}{" "}
        <Link href="/admin/settings" className="text-indigo-600 hover:underline">Change in Settings</Link>
      </p>
      <button type="submit" disabled={pending || !recipient} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60">
        {pending ? "Sending…" : "Email this report"}
      </button>
      {state && <p role="status" className={`text-sm ${state.ok ? "text-green-700" : "text-red-600"}`}>{state.message}</p>}
    </form>
  );
}
