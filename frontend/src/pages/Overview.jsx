import { Metric, PanelTitle, PaymentRow } from "../components/shared.jsx";
import { money, leaseStatus, leaseStatusStyle } from "../utils/formatters.js";
import { db } from "../store/data.js";

export default function Overview({
  admin,
  manager,
  payments,
  inquiries,
  plans,
  onNavigate,
  onPayment,
  tenant,
  tenants,
  properties,
  notices,
  onLogout,
}) {
  // ── Expired lease gate — tenant only ──────────────────────────────────────
  if (!manager && tenant && leaseStatus(tenant) === "expired") {
    const handleDelete = () => {
      db.tenants.save(db.tenants.getAll().filter((t) => t.id !== tenant.id));
      onLogout();
    };
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center">
        <span className="mb-4 text-[3rem]">🏠</span>
        <h2 className="text-[1.6rem] font-extrabold tracking-[-0.05em] text-[#202b27]">
          Your lease has expired
        </h2>
        <p className="mt-3 max-w-[380px] text-[0.85rem] leading-[1.7] text-[#74807b]">
          Your lease ended on <strong>{tenant.leaseEnd}</strong>. Contact your
          manager to renew, or delete your account if you've moved out.
        </p>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <button
            onClick={() => onNavigate("leases")}
            className="bg-[#4b765c] px-6 py-[13px] text-[0.78rem] font-bold text-white transition-colors hover:bg-[#3d6050]"
          >
            Request renewal →
          </button>
          <button
            onClick={handleDelete}
            className="border border-[#e5ebe7] bg-white px-6 py-[13px] text-[0.78rem] font-bold text-[#c0392b] transition-colors hover:border-[#c0392b]"
          >
            Delete my account
          </button>
        </div>
      </div>
    );
  }

  // ── Derived values ─────────────────────────────────────────────────────────
  const paid      = payments.filter((p) => p.status === "paid").length;
  const paidPct   = Math.round((paid / Math.max(payments.length, 1)) * 100);
  const collected = payments.filter((p) => p.status === "paid").reduce((s, p) => s + p.amount, 0);
  const outstanding = payments.filter((p) => p.status !== "paid").reduce((s, p) => s + p.amount, 0);
  const openInquiries = inquiries.filter((i) => i.status === "open").length;

  // Admin-specific
  const managers   = (db.users?.getAll?.() || []).filter((u) => u.role === "manager");
  const totalUnits = properties.reduce((s, p) => s + (p.units || 0), 0);

  // Tenant-specific
  const nextPlan      = plans[0];
  const myLease       = tenant ? leaseStatus(tenant) : "—";
  const myLeaseStyle  = tenant ? leaseStatusStyle(myLease) : "";
  const answeredInqs  = inquiries.filter((i) => i.reply);

  // ── Metrics per role ───────────────────────────────────────────────────────
  let metrics;
  if (admin) {
    metrics = [
      { label: "Properties",     value: properties.length,  trend: `${totalUnits} total units`,          index: 0 },
      { label: "Tenants",        value: tenants.length,     trend: `${managers.length} manager(s)`,      index: 1 },
      { label: "Open inquiries", value: openInquiries,      trend: openInquiries > 0 ? "Needs attention" : "All clear", index: 2 },
      { label: "Outstanding",    value: money(outstanding), trend: `${paid} of ${payments.length} paid`, index: 3 },
    ];
  } else if (manager) {
    const occupancy = totalUnits > 0 ? Math.round((tenants.length / totalUnits) * 100) : 0;
    metrics = [
      { label: "Collected",      value: money(collected),   trend: `${paid} payments`,                   index: 0 },
      { label: "Outstanding",    value: money(outstanding), trend: `${payments.length - paid} due`,       index: 1 },
      { label: "Occupancy",      value: `${occupancy}%`,    trend: `${tenants.length} / ${totalUnits} units`, index: 2 },
      { label: "Open inquiries", value: openInquiries,      trend: openInquiries > 0 ? "Needs attention" : "All clear", index: 3 },
    ];
  } else {
    metrics = [
      { label: "Paid this cycle", value: money(collected),          trend: `${paid} of ${payments.length} payments`, index: 0 },
      { label: "Next payment",    value: money(nextPlan?.amount || 0), trend: nextPlan ? `Due ${nextPlan.nextDue}` : "No plan set", index: 1 },
      { label: "Lease status",    value: myLease,                   trend: tenant ? `Until ${tenant.leaseEnd}` : "—", index: 2 },
      { label: "My inquiries",    value: inquiries.length,          trend: `${openInquiries} open`,                  index: 3 },
    ];
  }

  return (
    <div className="px-4 pb-[70px] pt-4 md:px-[6%] md:pt-0">
      {/* Welcome band */}
      <div className="mb-[23px] flex flex-col gap-2 bg-[#dcebe0] px-[22px] py-[19px] sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="mr-[7px] text-[0.75rem] text-[#4b765c]">●</span>
          Portfolio snapshot
          <p className="mt-[6px] text-[0.71rem] text-[#708178]">
            {new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
          </p>
        </div>
        <span className="text-[0.72rem] text-[#4b765c]">
          {admin
            ? "Admin console — full access"
            : manager
            ? "All properties reporting normally"
            : "Your home, at a glance"}{" "}
          ↗
        </span>
      </div>

      {/* Metrics */}
      <div className="mb-[54px] grid grid-cols-2 gap-3 lg:grid-cols-4">
        {metrics.map((m) => (
          <Metric key={m.label} index={m.index} label={m.label} value={m.value} trend={m.trend} />
        ))}
      </div>

      {/* Section heading */}
      <div className="mb-[19px] flex items-end justify-between">
        <div>
          <p className="mb-[10px] font-mono text-[0.63rem] font-medium uppercase tracking-[0.15em] text-[#92a09a]">
            RECENT ACTIVITY
          </p>
          <h2 className="text-[1.45rem] font-bold tracking-[-0.04em]">
            {admin ? "System at a glance." : manager ? "Keep the building moving." : "Your account, in focus."}
          </h2>
        </div>
        <button
          onClick={() => onNavigate(manager ? "inquiries" : "payments")}
          className="bg-transparent py-[6px] text-[0.72rem] font-bold text-[#4b765c] hover:underline"
        >
          {manager ? "View inquiries ↗" : "View payments ↗"}
        </button>
      </div>

      {/* Dashboard grid */}
      <div className="grid grid-cols-1 gap-[14px] lg:grid-cols-[1.3fr_1fr]">

        {/* Left panel */}
        <section className="bg-white p-[23px]">
          <PanelTitle
            title={manager ? "Payment pulse" : "Payment history"}
            action="See all"
            onClick={() => onNavigate("payments")}
          />
          <div className="flex items-center gap-[18px] py-[18px]">
            <svg width="80" height="80" viewBox="0 0 80 80" className="flex-shrink-0 -rotate-90">
              <circle cx="40" cy="40" r="32" fill="none" stroke="#deede2" strokeWidth="8" />
              <circle
                cx="40" cy="40" r="32" fill="none"
                stroke="#4b765c" strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 32}`}
                strokeDashoffset={`${2 * Math.PI * 32 * (1 - paidPct / 100)}`}
                style={{ transition: "stroke-dashoffset 0.6s ease" }}
              />
              <text
                x="40" y="40"
                textAnchor="middle" dominantBaseline="central"
                style={{ transform: "rotate(90deg)", transformOrigin: "40px 40px", fontSize: "14px", fontWeight: "700", fill: "#202b27" }}
              >
                {paidPct}%
              </text>
            </svg>
            <div className="flex-1">
              <b className="text-[0.76rem] font-bold">
                {paid} of {payments.length} payments received
              </b>
              <p className="mb-3 mt-1 text-[0.69rem] text-[#74807b]">
                {manager ? "Keep collections on track with timely updates." : "Your payment record so far this cycle."}
              </p>
              <div className="h-[5px] w-full overflow-hidden bg-[#edf1ee]">
                <span className="block h-full bg-[#4b765c]" style={{ width: `${paidPct}%` }} />
              </div>
            </div>
          </div>
          {payments.slice(0, 3).map((payment) => (
            <PaymentRow key={payment.id} payment={payment} manager={manager} onPayment={onPayment} />
          ))}
        </section>

        {/* Right panel */}
        <section className="flex flex-col gap-[14px]">

          {/* Inquiries snapshot */}
          <div className="bg-white p-[23px]">
            <PanelTitle
              title={manager ? "Recent inquiries" : "My inquiries"}
              action="See all"
              onClick={() => onNavigate("inquiries")}
            />
            {inquiries.length === 0 ? (
              <p className="mt-3 text-[0.75rem] text-[#74807b]">No inquiries yet.</p>
            ) : (
              inquiries.slice(0, 3).map((inq) => (
                <div key={inq.id} className="flex items-start justify-between border-t border-[#e5ebe7] py-[11px]">
                  <div className="min-w-0 flex-1 pr-3">
                    <b className="block truncate text-[0.76rem] font-bold">{inq.subject}</b>
                    {inq.reply ? (
                      <small className="mt-[3px] block text-[0.69rem] text-[#4b765c]">↩ {inq.reply}</small>
                    ) : (
                      <small className="mt-[3px] block text-[0.69rem] text-[#74807b]">{inq.message}</small>
                    )}
                  </div>
                  <span className={`flex-shrink-0 rounded-full px-[9px] py-[4px] font-mono text-[0.6rem] font-medium capitalize ${
                    inq.status === "open" ? "bg-[#fff0de] text-[#af7635]" : "bg-[#e6f1e9] text-[#4b765c]"
                  }`}>
                    {inq.status}
                  </span>
                </div>
              ))
            )}
          </div>

          {/* Notices / lease snapshot */}
          <div className="bg-white p-[23px]">
            <PanelTitle
              title={manager ? "Latest notice" : "Lease & notices"}
              action={manager ? "Post notice" : "View notices"}
              onClick={() => onNavigate("notices")}
            />
            {!manager && tenant && (
              <div className="mb-3 flex items-center justify-between border-b border-[#e5ebe7] pb-3">
                <span className="text-[0.75rem] text-[#74807b]">Lease status</span>
                <span className={`rounded-full px-[9px] py-[4px] font-mono text-[0.6rem] font-medium capitalize ${myLeaseStyle}`}>
                  {myLease}
                </span>
              </div>
            )}
            {notices.length === 0 ? (
              <p className="mt-3 text-[0.75rem] text-[#74807b]">No notices yet.</p>
            ) : (
              notices.slice(0, 2).map((n) => (
                <div key={n.id} className="border-t border-[#e5ebe7] py-[11px]">
                  <b className="block text-[0.76rem] font-bold">{n.title}</b>
                  <small className="mt-[3px] block text-[0.69rem] text-[#74807b]">{n.date} · {n.author}</small>
                </div>
              ))
            )}
          </div>

        </section>
      </div>
    </div>
  );
}
