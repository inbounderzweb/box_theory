import type { Metadata } from "next";
import { getVisitorStats } from "@/services/analytics.service";
import { getEmailRecipients } from "@/services/settings.service";
import { EnquiriesChart } from "@/components/admin/enquiries-chart";
import { PeopleIcon } from "@/components/admin/icons";
import { SendReportForm } from "./send-report-form";

export const metadata: Metadata = { title: "Traffic" };

export default async function TrafficPage() {
  const [visitors, recipients] = await Promise.all([getVisitorStats(14), getEmailRecipients()]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-neutral-900">Traffic</h1>
        <p className="text-sm text-neutral-500">Unique visitors to the public site, counted per day (bots and admin pages excluded)</p>
      </div>

      <section className="rounded-2xl border border-neutral-200 bg-white p-5">
        <div className="mb-4 flex items-center gap-2">
          <PeopleIcon className="h-5 w-5 text-indigo-600" />
          <p className="font-semibold text-neutral-900">Website Visitors</p>
        </div>
        <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {([["Today", visitors.today], ["Last 7 days", visitors.week], ["Last 30 days", visitors.month]] as const).map(([label, v]) => (
            <div key={label} className="rounded-xl bg-neutral-50 p-4">
              <p className="text-xs text-neutral-500">{label}</p>
              <p className="text-2xl font-semibold text-neutral-900">{v.visitors.toLocaleString()}</p>
              <p className="text-xs text-neutral-500">{v.views.toLocaleString()} page views</p>
            </div>
          ))}
        </div>
        <EnquiriesChart data={visitors.daily} unit="visitors" period="last 14 days" />
        <div className="mt-6 grid gap-6 md:grid-cols-3">
          <VisitorList title="Top pages (30 days)" rows={visitors.topPages} />
          <VisitorList title="Devices" rows={visitors.devices} />
          <VisitorList title="Where visitors come from" rows={visitors.referrers} />
        </div>
      </section>

      <section className="rounded-2xl border border-neutral-200 bg-white p-5">
        <p className="mb-1 font-semibold text-neutral-900">Email report</p>
        <p className="mb-3 text-xs text-neutral-500">Send this traffic summary to the report address.</p>
        <SendReportForm recipient={recipients.traffic} />
      </section>
    </div>
  );
}

function VisitorList({ title, rows }: { title: string; rows: { label: string; count: number }[] }) {
  const max = Math.max(...rows.map((r) => r.count), 1);
  return (
    <div>
      <p className="mb-2 text-sm font-medium text-neutral-900">{title}</p>
      <ul className="flex flex-col gap-2">
        {rows.length === 0 && <li className="text-sm text-neutral-500">No data yet.</li>}
        {rows.map((row) => (
          <li key={row.label} className="text-sm">
            <div className="flex justify-between gap-3"><span className="truncate capitalize text-neutral-700">{row.label}</span><span className="tabular-nums text-neutral-500">{row.count}</span></div>
            <div className="mt-1 h-1.5 rounded-full bg-neutral-100"><div className="h-full rounded-full bg-indigo-500" style={{ width: `${(row.count / max) * 100}%` }} /></div>
          </li>
        ))}
      </ul>
    </div>
  );
}
