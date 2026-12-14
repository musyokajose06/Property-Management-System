import { useState } from "react";
import { initials, leaseStatus, leaseStatusStyle } from "../utils/formatters.js";

function EditLeaseModal({ tenant, properties, onRequest, onClose }) {
  const [propertyId, setPropertyId] = useState(tenant.propertyId || "");
  const [unit, setUnit]             = useState(tenant.unit || "");
  const [leaseStart, setLeaseStart] = useState(tenant.leaseStart || "");
  const [leaseEnd, setLeaseEnd]     = useState(tenant.leaseEnd || "");

  function handleSubmit(e) {
    e.preventDefault();
    onRequest(tenant.id, { propertyId, unit, leaseStart, leaseEnd });
    onClose();
  }

  const inputCls = "rounded-xl border border-[#dfe8e1] bg-[#fafcfa] px-4 py-[11px] text-[0.85rem] text-[#202b27] outline-none focus:border-[#4b765c] focus:ring-2 focus:ring-[#4b765c]/20 w-full";
  const labelCls = "font-mono text-[0.63rem] font-medium uppercase tracking-[0.12em] text-[#74807b]";

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#24372e88]">
      <form
        onSubmit={handleSubmit}
        className="relative grid w-[90%] max-w-[460px] gap-4 rounded-2xl bg-white p-[30px] shadow-xl"
      >
        <button type="button" onClick={onClose} className="absolute right-[15px] top-[10px] bg-transparent text-xl text-[#74807b] hover:text-[#202b27]">×</button>

        <p className={labelCls}>REQUEST LEASE EDIT</p>
        <h2 className="text-[1.35rem] font-bold tracking-[-0.04em]">Submit for approval</h2>
        <p className="text-[0.75rem] text-[#74807b]">Your request will be sent to the manager for review before any changes take effect.</p>

        <div className="flex flex-col gap-1">
          <label className={labelCls}>Property</label>
          <select required value={propertyId} onChange={(e) => setPropertyId(e.target.value)} className={inputCls}>
            <option value="">— Select a property —</option>
            {properties.filter((p) => p.active !== false).map((p) => (
              <option key={p.id} value={p.id}>{p.name} — {p.address}</option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label className={labelCls}>Unit number</label>
          <input required value={unit} onChange={(e) => setUnit(e.target.value)} placeholder="e.g. A1" className={inputCls} />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1">
            <label className={labelCls}>Lease start</label>
            <input type="date" required value={leaseStart} onChange={(e) => setLeaseStart(e.target.value)} className={inputCls} />
          </div>
          <div className="flex flex-col gap-1">
            <label className={labelCls}>Lease end</label>
            <input type="date" required value={leaseEnd} onChange={(e) => setLeaseEnd(e.target.value)} className={inputCls} />
          </div>
        </div>

        <button type="submit" className="mt-1 w-full rounded-xl bg-[#4b765c] py-[13px] text-[0.75rem] font-bold text-white transition-colors hover:bg-[#3d6050]">
          Submit request →
        </button>
      </form>
    </div>
  );
}

export default function Leases({ tenants, manager, properties = [], leaseRequests = [], onRequestLease, onApproveLease, onRejectLease, onUpdateLease }) {
  const [editing, setEditing] = useState(null);

  const pendingRequests = leaseRequests.filter((r) => r.status === "pending");

  return (
    <div className="px-4 pb-[70px] pt-4 md:px-[6%] md:pt-0">
      <div className="mb-[19px]">
        <p className="mb-[10px] font-mono text-[0.63rem] font-medium uppercase tracking-[0.15em] text-[#92a09a]">
          LEASE MANAGEMENT
        </p>
        <h2 className="text-[1.45rem] font-bold tracking-[-0.04em]">Stay ahead of every renewal.</h2>
      </div>

      {/* Pending requests — manager only */}
      {manager && pendingRequests.length > 0 && (
        <section className="mb-5 bg-white p-[23px]">
          <p className="mb-3 font-mono text-[0.63rem] font-medium uppercase tracking-[0.15em] text-[#92a09a]">
            PENDING APPROVAL REQUESTS
          </p>
          {pendingRequests.map((req) => {
            const t = tenants.find((t) => t.id === req.tenantId);
            const prop = properties.find((p) => p.id === req.fields.propertyId);
            return (
              <div key={req.id} className="mb-4 rounded-xl border border-[#fff0de] bg-[#fffaf3] p-4 last:mb-0">
                <div className="mb-2 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-[#e3eee6] font-mono text-[0.65rem] font-medium text-[#4b765c]">
                      {initials(t?.name || "?")}
                    </span>
                    <div>
                      <b className="block text-[0.76rem] font-bold">{t?.name || "Unknown tenant"}</b>
                      <small className="text-[0.68rem] text-[#74807b]">Submitted {req.date}</small>
                    </div>
                  </div>
                  <span className="rounded-full bg-[#fff0de] px-[9px] py-[4px] font-mono text-[0.6rem] font-medium text-[#af7635]">
                    pending
                  </span>
                </div>
                <div className="mb-3 grid grid-cols-2 gap-2 rounded-xl bg-[#f8faf8] p-3 text-[0.72rem] sm:grid-cols-4">
                  <div><span className="block text-[#92a09a]">Property</span><b>{prop?.name || req.fields.propertyId}</b></div>
                  <div><span className="block text-[#92a09a]">Unit</span><b>{req.fields.unit}</b></div>
                  <div><span className="block text-[#92a09a]">Start</span><b>{req.fields.leaseStart}</b></div>
                  <div><span className="block text-[#92a09a]">End</span><b>{req.fields.leaseEnd}</b></div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => onApproveLease(req)}
                    className="bg-[#4b765c] px-4 py-[8px] text-[0.72rem] font-bold text-white hover:bg-[#3d6050]"
                  >
                    ✓ Approve
                  </button>
                  <button
                    onClick={() => onRejectLease(req.id)}
                    className="bg-[#fdecea] px-4 py-[8px] text-[0.72rem] font-bold text-[#c0392b] hover:bg-[#f5c6c2]"
                  >
                    ✕ Reject
                  </button>
                </div>
              </div>
            );
          })}
        </section>
      )}

      {/* Lease cards */}
      <div className="flex flex-col gap-3">
        {tenants.map((tenant) => {
          const property   = properties.find((p) => p.id === tenant.propertyId);
          const status     = leaseStatus(tenant);
          const statusColor = leaseStatusStyle(status);
          const myPending  = leaseRequests.find((r) => r.tenantId === tenant.id && r.status === "pending");

          return (
            <article key={tenant.id} className="rounded-2xl bg-white p-[23px] shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-[10px]">
                  <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-[#e3eee6] font-mono text-[0.68rem] font-medium text-[#4b765c]">
                    {initials(tenant.name)}
                  </span>
                  <span>
                    <b className="block text-[0.76rem] font-bold">{tenant.name}</b>
                    <small className="mt-[3px] block text-[0.72rem] text-[#74807b]">Unit {tenant.unit || "—"}</small>
                  </span>
                </div>

                <div className="hidden flex-col gap-[3px] sm:flex">
                  <small className="text-[0.68rem] text-[#92a09a]">Property</small>
                  <b className="text-[0.76rem] font-semibold text-[#202b27]">
                    {property ? property.name : <span className="text-[#c0392b]">Not assigned</span>}
                  </b>
                </div>

                <div className="hidden flex-col gap-[3px] md:flex">
                  <small className="text-[0.68rem] text-[#92a09a]">Lease period</small>
                  <b className="text-[0.76rem] font-semibold">
                    {tenant.leaseStart || "—"} → {tenant.leaseEnd || "—"}
                  </b>
                </div>

                <div className="flex items-center gap-3">
                  <span className={`rounded-full px-[9px] py-[5px] font-mono text-[0.62rem] font-medium capitalize ${statusColor}`}>
                    {status}
                  </span>
                  {!manager && (
                    myPending ? (
                      <span className="rounded-xl border border-[#fff0de] bg-[#fffaf3] px-3 py-[6px] font-mono text-[0.65rem] font-medium text-[#af7635]">
                        ⏳ Awaiting approval
                      </span>
                    ) : (
                      <button
                        onClick={() => setEditing(tenant)}
                        className="rounded-xl border border-[#4b765c] px-3 py-[6px] text-[0.72rem] font-bold text-[#4b765c] transition-colors hover:bg-[#4b765c] hover:text-white"
                      >
                        Edit lease
                      </button>
                    )
                  )}
                </div>
              </div>

              {property && (
                <div className="mt-4 flex items-center gap-2 rounded-xl bg-[#f4f8f5] px-4 py-3 text-[0.72rem] text-[#74807b]">
                  <span className="text-[#4b765c]">▦</span>
                  <span>{property.name}</span>
                  <span className="mx-1 text-[#c5d0c8]">·</span>
                  <span>{property.address}</span>
                  <span className="mx-1 text-[#c5d0c8]">·</span>
                  <span>{property.units} total units</span>
                </div>
              )}
            </article>
          );
        })}
      </div>

      {editing && (
        <EditLeaseModal
          tenant={editing}
          properties={properties}
          onRequest={onRequestLease}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}
