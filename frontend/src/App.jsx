import { useState } from "react";
import "./App.css";
import { useAuth } from "./context/AuthContext.jsx";
import { db, seedData } from "./store/data.js";
import toast, { Toaster } from "react-hot-toast";
import Login from "./components/Login.jsx";
import { initials } from "./utils/formatters.js";
import Overview from "./pages/Overview.jsx";
import Properties from "./pages/Properties.jsx";
import Tenants from "./pages/Tenants.jsx";
import Payments from "./pages/Payments.jsx";
import Leases from "./pages/Leases.jsx";
import Inquiries from "./pages/Inquiries.jsx";
import Notices from "./pages/Notices.jsx";

const ICONS = {
  overview: "⌂",
  properties: "▦",
  tenants: "♙",
  inquiries: "◌",
  payments: "◈",
  leases: "▤",
  notices: "📋",
};

const navItems = [
  ["overview", "Overview"],
  ["properties", "Properties"],
  ["tenants", "Tenants"],
  ["inquiries", "Inquiries"],
  ["payments", "Payments"],
  ["leases", "Leases"],
  ["notices", "Notices"],
];

function App() {
  const { session, logout } = useAuth();
  const [active, setActive] = useState("overview");
  const [, setVersion] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  seedData();

  const data = {
    properties: db.properties.getAll(),
    tenants: db.tenants.getAll(),
    inquiries: db.inquiries.getAll(),
    warnings: db.warnings.getAll(),
    payments: db.payments.getAll(),
    plans: db.plans.getAll(),
    notices: db.notices.getAll(),
    leaseRequests: db.leaseRequests.getAll(),
  };

  const admin = session?.role === "admin";
  const manager = session?.role === "manager" || admin;
  const tenants = manager
    ? data.tenants
    : data.tenants.filter((t) => t.id === session?.tenantId);
  const managers = admin
    ? (db.users?.getAll?.() || []).filter((u) => u.role === "manager")
    : [];
  const payments = manager
    ? data.payments
    : data.payments.filter((p) => p.tenantId === session?.tenantId);
  const inquiries = manager
    ? data.inquiries
    : data.inquiries.filter((i) => i.tenantId === session?.tenantId);
  const refresh = () => setVersion((v) => v + 1);

  const updatePayment = (payment) => {
    db.payments.save(
      data.payments.map((item) =>
        item.id === payment.id
          ? { ...item, status: item.status === "paid" ? "pending" : "paid" }
          : item,
      ),
    );
    refresh();
    toast.success("Payment status updated");
  };

  const addProperty = (e) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const newProp = {
      id: `p${Date.now()}`,
      name: form.get("name"),
      address: form.get("address"),
      units: Number(form.get("units")),
      active: form.get("active") === "true",
      managerId: session.id,
    };
    db.properties.save([...data.properties, newProp]);
    e.currentTarget.reset();
    refresh();
    toast.success("Property added");
    return true;
  };

  const addNotice = ({ title, body, recipients }) => {
    db.notices.save([
      {
        id: `n${Date.now()}`,
        title,
        body,
        recipients,
        date: new Date().toISOString().slice(0, 10),
        author: session.name,
      },
      ...data.notices,
    ]);
    refresh();
    toast.success("Notice published");
  };

  const updateLease = (tenantId, fields) => {
    db.tenants.save(
      data.tenants.map((t) => t.id === tenantId ? { ...t, ...fields } : t)
    );
    refresh();
    toast.success("Lease updated");
  };

  const requestLease = (tenantId, fields) => {
    db.leaseRequests.save([
      ...data.leaseRequests,
      { id: `lr${Date.now()}`, tenantId, fields, status: "pending", date: new Date().toISOString().slice(0, 10) },
    ]);
    refresh();
    toast.success("Lease edit request sent for approval");
  };

  const approveLease = (req) => {
    updateLease(req.tenantId, req.fields);
    db.leaseRequests.save(data.leaseRequests.map((r) => r.id === req.id ? { ...r, status: "approved" } : r));
    refresh();
    toast.success("Lease request approved");
  };

  const rejectLease = (reqId) => {
    db.leaseRequests.save(data.leaseRequests.map((r) => r.id === reqId ? { ...r, status: "rejected" } : r));
    refresh();
    toast.success("Lease request rejected");
  };

  const addTenant = (e, role) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const name = form.get("name");
    const email = form.get("email").toLowerCase();
    const password = form.get("password");
    const unit = form.get("unit") || "";
    const uid = `${role[0]}${name.replace(/\s+/g, "").toLowerCase()}${Date.now()}`;
    // Save user
    const users = db.users?.getAll?.() || [];
    db.users?.save?.([...users, { id: uid, name, email, password, role }]);
    if (role === "tenant") {
      db.tenants.save([
        ...data.tenants,
        { id: uid, name, email, unit, propertyId: "", leaseStart: "", leaseEnd: "", leaseStatus: "active", leaseApproval: "pending" },
      ]);
    }
    e.currentTarget.reset();
    refresh();
    toast.success(`${role.charAt(0).toUpperCase() + role.slice(1)} added`);
  };

  const replyInquiry = (id, reply) => {
    db.inquiries.save(
      data.inquiries.map((i) =>
        i.id === id ? { ...i, reply, repliedBy: session.name, status: "resolved" } : i
      )
    );
    refresh();
    toast.success("Reply sent");
  };

  const addInquiry = (e) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    db.inquiries.save([
      {
        id: `i${Date.now()}`,
        tenantId: session.tenantId,
        tenantName: session.name,
        subject: form.get("subject"),
        message: form.get("message"),
        date: new Date().toISOString().slice(0, 10),
        status: "open",
      },
      ...data.inquiries,
    ]);
    e.currentTarget.reset();
    refresh();
    toast.success("Inquiry sent to your manager");
  };

  const visibleNav = navItems.filter(
    ([id]) =>
      manager ||
      ["overview", "inquiries", "payments", "leases", "notices"].includes(id),
  );

  const navigate = (id) => {
    setActive(id);
    setSidebarOpen(false);
  };

  if (!session) return <Login />;

  return (
    <div className="flex h-screen overflow-hidden bg-[#f8faf8]">
      <Toaster position="top-right" />

      {/* ── Desktop/tablet sidebar ── */}
      <aside className="no-scrollbar hidden h-screen w-[238px] flex-shrink-0 flex-col overflow-y-auto border-r border-[#e5ebe7] bg-[#f0f5f1] px-[22px] py-8 md:flex">
        <div className="mb-2 flex items-center gap-[10px] text-[1.05rem] tracking-[-0.05em]">
          <b className="flex h-[33px] w-[33px] flex-shrink-0 items-center justify-center bg-[#4b765c] text-[1.2rem] font-bold text-white">R</b>
          <strong className="font-extrabold">R3NT<span className="text-[#4b765c]">LEDGER</span></strong>
        </div>
        <p className="mb-4 mt-12 px-[11px] font-mono text-[0.63rem] font-medium uppercase tracking-[0.15em] text-[#92a09a]">
          PROPERTY OPERATIONS
        </p>
        <nav className="flex flex-col gap-[5px]">
          {visibleNav.map(([id, label]) => (
            <button
              key={id}
              onClick={() => navigate(id)}
              className={
                active === id
                  ? "flex items-center gap-[13px] rounded bg-white px-3 py-3 text-left text-[0.82rem] font-bold text-[#4b765c] transition-colors"
                  : "flex items-center gap-[13px] rounded px-3 py-3 text-left text-[0.82rem] text-[#718079] transition-colors hover:bg-white hover:text-[#4b765c]"
              }
            >
              <span className="w-[18px] text-center text-[1.15rem]">{ICONS[id]}</span>
              {label}
            </button>
          ))}
        </nav>
        <button
          onClick={logout}
          className="mt-auto bg-transparent px-3 py-[10px] text-left text-[0.8rem] text-[#74807b] transition-colors hover:text-[#202b27]"
        >
          ↪ Sign out
        </button>
      </aside>

      {/* ── Mobile drawer overlay ── */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="absolute inset-0 bg-[#24372e88]" onClick={() => setSidebarOpen(false)} />
          <aside className="no-scrollbar absolute left-0 top-0 flex h-full w-[260px] flex-col overflow-y-auto bg-[#f0f5f1] px-[22px] py-8 shadow-2xl">
            <div className="mb-2 flex items-center justify-between">
              <div className="flex items-center gap-[10px] text-[1.05rem] tracking-[-0.05em]">
                <b className="flex h-[33px] w-[33px] flex-shrink-0 items-center justify-center bg-[#4b765c] text-[1.2rem] font-bold text-white">R</b>
                <strong className="font-extrabold">R3NT<span className="text-[#4b765c]">LEDGER</span></strong>
              </div>
              <button onClick={() => setSidebarOpen(false)} className="bg-transparent text-xl text-[#74807b]">×</button>
            </div>
            <p className="mb-4 mt-10 px-[11px] font-mono text-[0.63rem] font-medium uppercase tracking-[0.15em] text-[#92a09a]">
              PROPERTY OPERATIONS
            </p>
            <nav className="flex flex-col gap-[5px]">
              {visibleNav.map(([id, label]) => (
                <button
                  key={id}
                  onClick={() => navigate(id)}
                  className={
                    active === id
                      ? "flex items-center gap-[13px] rounded bg-white px-3 py-3 text-left text-[0.82rem] font-bold text-[#4b765c]"
                      : "flex items-center gap-[13px] rounded px-3 py-3 text-left text-[0.82rem] text-[#718079] hover:bg-white hover:text-[#4b765c]"
                  }
                >
                  <span className="w-[18px] text-center text-[1.15rem]">{ICONS[id]}</span>
                  {label}
                </button>
              ))}
            </nav>
            <button onClick={logout} className="mt-auto bg-transparent px-3 py-[10px] text-left text-[0.8rem] text-[#74807b]">
              ↪ Sign out
            </button>
          </aside>
        </div>
      )}

      {/* ── Main area ── */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Header */}
        <header className="flex flex-shrink-0 items-center justify-between border-b border-[#e5ebe7] bg-[#f8faf8] px-4 py-5 md:px-[6%] md:py-9">
          <div className="flex items-center gap-3">
            {/* Hamburger — mobile only */}
            <button
              onClick={() => setSidebarOpen(true)}
              className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-[#e9f1eb] text-[#4b765c] md:hidden"
            >
              ☰
            </button>
            <div>
              <p className="font-mono text-[0.6rem] font-medium uppercase tracking-[0.15em] text-[#92a09a]">
                {session.role.toUpperCase()} CONSOLE
              </p>
              <h1 className="text-[clamp(1.3rem,3vw,3.1rem)] font-extrabold leading-[1.05] tracking-[-0.06em] text-[#202b27]">
                {active === "overview"
                  ? `Good morning, ${session.name.split(" ")[0]}`
                  : navItems.find(([id]) => id === active)?.[1]}
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-[10px] text-[0.78rem]">
            <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-[#e3eee6] font-mono text-[0.68rem] font-medium text-[#4b765c]">
              {initials(session.name)}
            </span>
            <strong className="hidden font-bold sm:block">
              {session.name}
              <small className="mt-[5px] block text-[0.72rem] text-[#74807b]">{session.role}</small>
            </strong>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto pb-16 md:pb-0">
          {active === "overview" && (
            <Overview
              admin={admin}
              manager={manager}
              payments={payments}
              inquiries={inquiries}
              plans={data.plans}
              tenants={data.tenants}
              properties={data.properties}
              notices={data.notices}
              onNavigate={navigate}
              onPayment={updatePayment}
              tenant={!manager ? data.tenants.find((t) => t.id === session?.tenantId) : null}
              onLogout={logout}
            />
          )}
          {active === "properties" && (
            <Properties properties={data.properties} tenants={data.tenants} onAdd={addProperty} />
          )}
          {active === "tenants" && <Tenants tenants={tenants} managers={managers} manager={manager} admin={admin} onAdd={addTenant} />}
          {active === "payments" && (
            <Payments payments={payments} manager={manager} onPayment={updatePayment} />
          )}
          {active === "leases" && (
            <Leases
              tenants={tenants}
              manager={manager}
              properties={data.properties}
              leaseRequests={data.leaseRequests}
              onRequestLease={requestLease}
              onApproveLease={approveLease}
              onRejectLease={rejectLease}
              onUpdateLease={updateLease}
            />
          )}
          {active === "inquiries" && (
            <Inquiries inquiries={inquiries} manager={manager} onSubmit={addInquiry} onReply={replyInquiry} />
          )}
          {active === "notices" && (
            <Notices
              notices={
                manager
                  ? data.notices
                  : data.notices.filter(
                      (n) =>
                        n.recipients === "all" ||
                        (Array.isArray(n.recipients) && n.recipients.includes(session.tenantId))
                    )
              }
              manager={manager}
              tenants={data.tenants}
              onPost={addNotice}
            />
          )}
        </main>
      </div>

      {/* ── Mobile bottom nav ── */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 flex border-t border-[#e5ebe7] bg-white md:hidden">
        {visibleNav.slice(0, 5).map(([id, label]) => (
          <button
            key={id}
            onClick={() => navigate(id)}
            className={`flex flex-1 flex-col items-center gap-[3px] py-2 text-[0.55rem] font-semibold uppercase tracking-[0.06em] transition-colors ${
              active === id ? "text-[#4b765c]" : "text-[#92a09a]"
            }`}
          >
            <span className={`text-[1.2rem] ${active === id ? "opacity-100" : "opacity-50"}`}>{ICONS[id]}</span>
            {label}
          </button>
        ))}
        {/* More button for remaining nav items */}
        <button
          onClick={() => setSidebarOpen(true)}
          className="flex flex-1 flex-col items-center gap-[3px] py-2 text-[0.55rem] font-semibold uppercase tracking-[0.06em] text-[#92a09a]"
        >
          <span className="text-[1.2rem] opacity-50">⋯</span>
          More
        </button>
      </nav>
    </div>
  );
}

export default App;
