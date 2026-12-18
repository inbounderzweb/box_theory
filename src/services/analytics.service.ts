import "server-only";
import { connectToDatabase } from "@/lib/mongodb";
import { PageView } from "@/models/PageView";

type Count = { label: string; count: number };

export type VisitorStats = {
  today: { views: number; visitors: number };
  week: { views: number; visitors: number };
  month: { views: number; visitors: number };
  daily: { date: string; count: number }[]; // unique visitors per day
  topPages: Count[];
  devices: Count[];
  referrers: Count[];
};

const daysAgo = (days: number) => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - days);
  return d;
};

export async function getVisitorStats(days = 14): Promise<VisitorStats> {
  await connectToDatabase();
  const rangeStart = daysAgo(days - 1);
  const monthStart = daysAgo(29);
  const weekStart = daysAgo(6);
  const todayStart = daysAgo(0);
  const since = rangeStart < monthStart ? rangeStart : monthStart;

  const totals = (from: Date) =>
    PageView.aggregate<{ views: number; visitors: number }>([
      { $match: { createdAt: { $gte: from } } },
      { $group: { _id: null, views: { $sum: 1 }, visitors: { $addToSet: "$visitorId" } } },
      { $project: { _id: 0, views: 1, visitors: { $size: "$visitors" } } },
    ]).then(rows => rows[0] ?? { views: 0, visitors: 0 });
  const top = (field: string, limit: number) =>
    PageView.aggregate<{ _id: string; count: number }>([
      { $match: { createdAt: { $gte: monthStart } } },
      { $group: { _id: `$${field}`, count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: limit },
    ]).then(rows => rows.map(row => ({ label: row._id, count: row.count })));

  const [today, week, month, dailyRows, topPages, devices, referrers] = await Promise.all([
    totals(todayStart),
    totals(weekStart),
    totals(monthStart),
    PageView.aggregate<{ _id: string; visitors: string[] }>([
      { $match: { createdAt: { $gte: since } } },
      { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, visitors: { $addToSet: "$visitorId" } } },
    ]),
    top("path", 8),
    top("device", 3),
    top("referrer", 6),
  ]);

  const byDate = new Map(dailyRows.map(row => [row._id, row.visitors.length]));
  const daily = Array.from({ length: days }, (_, i) => {
    const d = new Date(rangeStart);
    d.setDate(d.getDate() + i);
    const key = d.toISOString().slice(0, 10);
    return { date: key, count: byDate.get(key) ?? 0 };
  });

  return { today, week, month, daily, topPages, devices, referrers };
}
