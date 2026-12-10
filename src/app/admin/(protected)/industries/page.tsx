import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { listIndustriesAdmin } from "@/services/industry.service";
import { getCurrentUser } from "@/lib/dal";
import { can } from "@/lib/permissions";
import { ConfirmSubmitButton } from "@/components/admin/confirm-submit-button";
import { deleteIndustryAction, reorderIndustryAction, setIndustryActiveAction } from "./actions";

export const metadata: Metadata = { title: "Industries" };

export default async function IndustriesPage() {
  const user = await getCurrentUser();
  if (!can(user.role, "update", "settings")) redirect("/admin/dashboard");
  const items = await listIndustriesAdmin();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-neutral-900">Industries We Serve</h1>
          <p className="text-sm text-neutral-500">Manage the industries and pictures shown on the home page.</p>
        </div>
        <Link href="/admin/industries/new" className="rounded bg-neutral-900 px-4 py-2 text-sm text-white">Add Industry</Link>
      </div>

      <div className="overflow-x-auto rounded border border-neutral-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-neutral-50 text-neutral-500">
            <tr>
              <th className="p-3 font-medium">Order</th>
              <th className="p-3 font-medium">Picture</th>
              <th className="p-3 font-medium">Name</th>
              <th className="p-3 font-medium">Status</th>
              <th className="p-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {items.length === 0 && (
              <tr><td colSpan={5} className="p-4 text-neutral-500">No industries yet. The section is hidden on the website until you add one.</td></tr>
            )}
            {items.map((item, index) => {
              const id = item._id.toString();
              return (
                <tr key={id}>
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      {index > 0 && (
                        <form action={reorderIndustryAction.bind(null, id, "up")}>
                          <button type="submit" className="text-neutral-500 hover:text-neutral-800" aria-label={`Move ${item.name} up`}>↑</button>
                        </form>
                      )}
                      {index < items.length - 1 && (
                        <form action={reorderIndustryAction.bind(null, id, "down")}>
                          <button type="submit" className="text-neutral-500 hover:text-neutral-800" aria-label={`Move ${item.name} down`}>↓</button>
                        </form>
                      )}
                    </div>
                  </td>
                  <td className="p-3">
                    {item.image?.url ? (
                      // eslint-disable-next-line @next/next/no-img-element -- admin-only thumbnail
                      <img src={item.image.url} alt="" className="h-12 w-20 rounded object-cover" />
                    ) : (
                      <span className="text-xs text-neutral-400">No picture</span>
                    )}
                  </td>
                  <td className="p-3">{item.name}</td>
                  <td className="p-3">
                    <span className={`rounded px-2 py-1 text-xs font-medium ${item.isActive ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}`}>
                      {item.isActive ? "ACTIVE" : "HIDDEN"}
                    </span>
                  </td>
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      <Link href={`/admin/industries/${id}/edit`} className="text-neutral-700 underline">Edit</Link>
                      <form action={setIndustryActiveAction.bind(null, id, !item.isActive)}>
                        <button type="submit" className="text-yellow-700 underline">{item.isActive ? "Hide" : "Show"}</button>
                      </form>
                      <form action={deleteIndustryAction.bind(null, id)}>
                        <ConfirmSubmitButton message={`Delete "${item.name}" and its picture? This cannot be undone.`} className="text-red-600 underline">
                          Delete
                        </ConfirmSubmitButton>
                      </form>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
