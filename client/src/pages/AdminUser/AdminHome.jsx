import { useMemo, useState } from "react";
import {
  CircleAlert,
  Clock3,
  DollarSign,
  MoreHorizontal,
  Search,
  Users,
} from "lucide-react";

const USERS = [
  { name: "Amina Yusuf", email: "amina.yusuf@example.com", plan: "Premium", time: "18h 42m", lastActive: "Just now", status: "Active" },
  { name: "Brian Otieno", email: "brian.otieno@example.com", plan: "Free", time: "9h 15m", lastActive: "4 min ago", status: "Active" },
  { name: "Chloe Martin", email: "chloe.martin@example.com", plan: "Premium", time: "14h 08m", lastActive: "12 min ago", status: "Active" },
  { name: "Daniel Kimani", email: "daniel.kimani@example.com", plan: "Free", time: "3h 51m", lastActive: "1 hr ago", status: "Away" },
  { name: "Fatima Noor", email: "fatima.noor@example.com", plan: "Premium", time: "22h 34m", lastActive: "2 hr ago", status: "Active" },
];

const METRICS = [
  { label: "TIME SPENT", value: "18,426 hrs", detail: "+12.8% vs last month", color: "text-slate-900", icon: Clock3 },
  { label: "DAILY ACTIVE USERS", value: "2,847", detail: "+8.4% vs yesterday", color: "text-slate-900", icon: Users },
  { label: "REPORTED USERS", value: "126", detail: "18 need review", color: "text-red-600", icon: CircleAlert },
  { label: "PREMIUM USERS", value: "1,204", detail: "42 new this month", color: "text-slate-900", icon: Users },
  { label: "TOTAL NET REVENUE", value: "$84,620", detail: "+16.2% vs last month", color: "text-emerald-700", icon: DollarSign },
];

const ACTIVE_USER_DATA = [
  ["Sep 4", 1280], ["Sep 5", 1480], ["Sep 6", 1360], ["Sep 7", 1710],
  ["Sep 8", 1590], ["Sep 9", 1790], ["Sep 10", 1680], ["Sep 11", 2050],
  ["Sep 12", 1940], ["Sep 13", 2160], ["Sep 14", 2330], ["Sep 15", 2210],
  ["Sep 16", 2560], ["Today", 2847],
];

const AdminPage = () => {
  const [query, setQuery] = useState("");

  const filteredUsers = useMemo(() => {
    const value = query.trim().toLowerCase();
    return USERS.filter((user) => `${user.name} ${user.email} ${user.plan} ${user.status}`.toLowerCase().includes(value));
  }, [query]);

  return (
    <main className="min-h-full bg-[#fff] px-5 py-6 text-[#25282b] sm:px-8 lg:px-12">
      <div className="mx-auto max-w-[1240px]">
        <header className="sticky top-0 py-3 bg-[#fff] dark:bg-[#000] flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 ">
          <div className="flex items-center gap-3 text-[11px] text-slate-500">
            <span className="font-bold text-slate-900">Ontrib Admin</span><span>/</span><span>Users</span>
          </div>
          <button type="button" className="rounded-md bg-slate-900 px-3 py-1.5 text-[10px] font-semibold text-white hover:bg-slate-700">Export report</button>
        </header>

        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div><h1 className="text-3xl font-bold tracking-tight">Users</h1><p className="mt-1 text-xs text-slate-500">Monitor engagement, account health, subscriptions, and net revenue across your user base.</p></div>
          <label className="flex items-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-2 text-xs text-slate-400"><Search className="h-3.5 w-3.5" /><span className="sr-only">Search users</span><input className="w-36 bg-transparent outline-none placeholder:text-slate-400" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search users" /></label>
        </div>

        <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
          {METRICS.map(({ label, value, detail, color, icon: Icon }) => (
            <article key={label} className="rounded-xl border border-slate-200 bg-white p-4 ">
              <div className="flex items-center justify-between"><p className="text-[9px] font-semibold tracking-wider text-slate-400">{label}</p><Icon className="h-3.5 w-3.5 text-slate-300" /></div>
              <strong className={`mt-2 block text-xl ${color}`}>{value}</strong>
              <p className="mt-1 text-[10px] text-amber-600">{detail}</p>
            </article>
          ))}
        </section>

        <section className="mt-3 grid gap-3 lg:grid-cols-[1.65fr_1fr]">
          <article className="rounded-xl border border-slate-200 bg-white p-4 ">
            <div className="flex items-center justify-between"><div><p className="text-[9px] font-semibold tracking-wider text-slate-400">DAILY ACTIVE USERS · LAST 14 DAYS</p><div className="mt-1 flex items-center gap-2 text-[10px] text-slate-500"><span className="inline-block h-1.5 w-1.5 rounded-full bg-slate-800" />peak 2,847 active users today</div></div><span className="text-xs font-semibold text-slate-700">DAILY</span></div>
            <div className="mt-5 flex h-44 gap-2">
              <div className="flex flex-col justify-between pb-5 pr-2 text-[9px] text-slate-400"><span>3,000</span><span>2,000</span><span>1,000</span><span>0</span></div>
              <div className="relative flex min-w-0 flex-1 items-end gap-1.5 border-b border-slate-100 px-1 pt-6">
                <div className="pointer-events-none absolute inset-x-0 top-0 flex h-[calc(100%-20px)] flex-col justify-between"><span className="border-t border-dashed border-slate-100" /><span className="border-t border-dashed border-slate-100" /><span className="border-t border-dashed border-slate-100" /><span /></div>
                {ACTIVE_USER_DATA.map(([day, count], index) => <div key={day} className="relative flex h-full min-w-0 flex-1 flex-col items-center justify-end"><span className="mb-1 text-[8px] font-semibold text-slate-500">{count.toLocaleString()}</span><span className={`daily-active-bar w-full rounded-t ${index === ACTIVE_USER_DATA.length - 1 ? "bg-slate-700" : "bg-slate-900"}`} style={{ height: `${(count / 3000) * 100}%`, animationDelay: `${index * 45}ms` }} /><span className="absolute -bottom-4 text-[8px] text-slate-400">{day}</span></div>)}
              </div>
            </div>
          </article>
          <article className="rounded-xl border border-slate-200 bg-white p-4 "><div className="flex justify-between"><p className="text-[9px] font-semibold tracking-wider text-slate-400">USER MIX</p><span className="text-[9px] text-slate-400">TOTAL</span></div><div className="mt-3 space-y-3">{[["Premium users", "1,204", "w-[76%]"], ["Free users", "4,982", "w-[100%]"], ["Reported users", "126", "w-[12%]"]].map(([label, amount, width]) => <div key={label}><div className="flex justify-between text-[10px]"><span>{label}</span><strong>{amount}</strong></div><div className="mt-1 h-1.5 rounded-full bg-slate-100"><span className={`block h-full rounded-full bg-slate-900 ${width}`} /></div></div>)}</div></article>
        </section>

        <section className="mt-3 overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3"><div><p className="text-[9px] font-semibold tracking-wider text-slate-400">USER DIRECTORY</p><p className="mt-0.5 text-xs text-slate-500">{filteredUsers.length} users shown</p></div><button type="button" className="text-slate-400" aria-label="More user directory options"><MoreHorizontal className="h-4 w-4" /></button></div>
          <div className="overflow-x-auto"><table className="w-full min-w-[700px] text-left text-[10px]"><thead className="bg-slate-50 text-[9px] uppercase tracking-wider text-slate-400"><tr><th className="px-4 py-2.5 font-semibold">User</th><th className="px-3 py-2.5 font-semibold">Plan</th><th className="px-3 py-2.5 font-semibold">Time spent</th><th className="px-3 py-2.5 font-semibold">Last active</th><th className="px-4 py-2.5 font-semibold">Status</th></tr></thead>
            <tbody>{filteredUsers.map((user) => <tr key={user.email} className="border-t border-slate-100 hover:bg-slate-50"><td className="px-4 py-3"><strong className="block font-semibold text-slate-800">{user.name}</strong><span className="text-[9px] text-slate-400">{user.email}</span></td><td className="px-3 py-3"><span className={`rounded-full px-2 py-1 text-[9px] ${user.plan === "Premium" ? "bg-amber-100 text-amber-700" : "bg-slate-100 text-slate-600"}`}>{user.plan}</span></td><td className="px-3 py-3 font-semibold text-slate-700">{user.time}</td><td className="px-3 py-3 text-slate-500">{user.lastActive}</td><td className="px-4 py-3"><span className={`rounded-full px-2 py-1 text-[9px] ${user.status === "Active" ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>{user.status}</span></td></tr>)}</tbody>
          </table></div>
        </section>
      </div>
    </main>
  );
};

export default AdminPage;
