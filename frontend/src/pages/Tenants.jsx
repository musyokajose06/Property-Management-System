import { useState } from "react";
import { initials } from "../utils/formatters.js";

export default function Tenants({ tenants, managers, manager, admin, onAdd }) {
  const [form, setForm] = useState(null); // null | "tenant" | "manager"

  return (
    <div className="px-4 pb-[70px] pt-4 md:px-[6%] md:pt-0">
      <div className="mb-[19px] flex items-end justify-between">
        <div>
          <p className="mb-[10px] font-mono text-[0.63rem] font-medium uppercase tracking-[0.15em] text-[#92a09a]">
            PEOPLE & LEASES
          </p>
          <h2 className="text-[1.45rem] font-bold tracking-[-0.04em]">
            {manager ? "The people behind the doors." : "Your household profile."}
          </h2>
        </div>
        {admin && (
          <div className="flex gap-2">
            <button
              onClick={() => setForm(form === "tenant" ? null : "tenant")}
              className="block bg-[#4b765c] px-[17px] py-[13px] text-center text-[0.75rem] font-bold text-white transition-colors hover:bg-[#3d6050]"
            >
              ＋ Add tenant
            </button>
            <button
              onClick={() => setForm(form === "manager" ? null : "manager")}
              className="block bg-[#202b27] px-[17px] py-[13px] text-center text-[0.75rem] font-bold text-white transition-colors hover:bg-[#111a16]"
            >
              ＋ Add manager
            </button>
          </div>
        )}
      </div>

      {/* Add form */}
      {admin && form && (
        <form
          onSubmit={(e) => { onAdd(e, form); setForm(null); }}
          className="mb-4 grid gap-3 bg-white p-[23px] sm:grid-cols-2 lg:grid-cols-4"
        >
          <div className="col-span-full">
            <p className="font-mono text-[0.63rem] font-medium uppercase tracking-[0.15em] text-[#92a09a]">
              NEW {form.toUpperCase()}
            </p>
          </div>
          <input required name="name" placeholder="Full name" className="border border-[#dfe8e1] bg-[#fafcfa] p-[11px] text-[0.82rem] outline-[#4b765c]" />
          <input required name="email" type="email" placeholder="Email" className="border border-[#dfe8e1] bg-[#fafcfa] p-[11px] text-[0.82rem] outline-[#4b765c]" />
          <input required name="password" type="password" placeholder="Password" className="border border-[#dfe8e1] bg-[#fafcfa] p-[11px] text-[0.82rem] outline-[#4b765c]" />
          {form === "tenant" && (
            <input required name="unit" placeholder="Unit (e.g. A1)" className="border border-[#dfe8e1] bg-[#fafcfa] p-[11px] text-[0.82rem] outline-[#4b765c]" />
          )}
          <div className="col-span-full flex gap-2">
            <button className="bg-[#4b765c] px-[17px] py-[11px] text-[0.75rem] font-bold text-white hover:bg-[#3d6050]">
              Save {form}
            </button>
            <button type="button" onClick={() => setForm(null)} className="bg-[#e5ebe7] px-[17px] py-[11px] text-[0.75rem] text-[#74807b] hover:bg-[#d5e0d8]">
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Managers table — admin only */}
      {admin && managers.length > 0 && (
        <section className="mb-4 overflow-x-auto bg-white p-[23px]">
          <p className="mb-3 font-mono text-[0.63rem] font-medium uppercase tracking-[0.15em] text-[#92a09a]">Managers</p>
          {managers.map((m) => (
            <div key={m.id} className="flex items-center gap-3 border-t border-[#e5ebe7] py-[12px] first:border-t-0">
              <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-[#202b27] font-mono text-[0.68rem] font-medium text-white">
                {initials(m.name)}
              </span>
              <span>
                <b className="block text-[0.76rem] font-bold">{m.name}</b>
                <small className="text-[0.72rem] text-[#74807b]">{m.email}</small>
              </span>
            </div>
          ))}
        </section>
      )}

      {/* Tenants table */}
      <section className="overflow-x-auto bg-white p-[23px]">
        {admin && <p className="mb-3 font-mono text-[0.63rem] font-medium uppercase tracking-[0.15em] text-[#92a09a]">Tenants</p>}
        <div
          className="grid min-w-[650px] gap-[18px] border-b border-[#e5ebe7] pb-3 font-mono text-[0.62rem] uppercase tracking-[0.08em] text-[#a0aaa4]"
          style={{ gridTemplateColumns: "2fr 1fr 1.2fr 1fr" }}
        >
          <span>Resident</span>
          <span>Unit</span>
          <span>Lease End</span>
          <span>Status</span>
        </div>
        {tenants.map((tenant) => (
          <div
            key={tenant.id}
            className="grid min-w-[650px] items-center gap-[18px] border-t border-[#e5ebe7] py-[14px]"
            style={{ gridTemplateColumns: "2fr 1fr 1.2fr 1fr" }}
          >
            <div className="flex items-center gap-[10px]">
              <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-[#e3eee6] font-mono text-[0.68rem] font-medium text-[#4b765c]">
                {initials(tenant.name)}
              </span>
              <span className="min-w-0">
                <b className="block text-[0.76rem] font-bold">{tenant.name}</b>
                <small className="mt-[5px] block text-[0.72rem] text-[#74807b]">{tenant.email}</small>
              </span>
            </div>
            <span className="text-sm text-[#202b27]">{tenant.unit}</span>
            <span className="text-sm text-[#202b27]">{tenant.leaseEnd}</span>
            <span className="w-fit rounded-full bg-[#e6f1e9] px-[9px] py-[5px] font-mono text-[0.62rem] font-medium capitalize text-[#4b765c]">
              Active
            </span>
          </div>
        ))}
      </section>
    </div>
  );
}
