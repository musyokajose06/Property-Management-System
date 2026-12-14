import { useState } from "react";

export default function Inquiries({ inquiries, manager, onSubmit, onReply }) {
  const [replyingId, setReplyingId] = useState(null);

  const handleReply = (e, id) => {
    e.preventDefault();
    const text = new FormData(e.currentTarget).get("reply");
    onReply(id, text);
    setReplyingId(null);
  };

  return (
    <div className="px-4 pb-[70px] pt-4 md:px-[6%] md:pt-0">
      <div className="mb-[19px] flex items-end justify-between">
        <div>
          <p className="mb-[10px] font-mono text-[0.63rem] font-medium uppercase tracking-[0.15em] text-[#92a09a]">
            CONVERSATIONS
          </p>
          <h2 className="text-[1.45rem] font-bold tracking-[-0.04em]">
            {manager ? "Listen, then act." : "Speak with your manager."}
          </h2>
        </div>
      </div>

      <div className={`grid gap-4 ${manager ? "grid-cols-1" : "grid-cols-1 lg:grid-cols-[1.5fr_1fr]"}`}>
        {/* Inquiry list */}
        <section className="bg-white p-[23px]">
          {inquiries.length === 0 && (
            <p className="text-[0.75rem] text-[#74807b]">No inquiries yet.</p>
          )}
          {inquiries.map((item) => (
            <div
              key={item.id}
              className="mb-5 border-b border-[#e5ebe7] pb-5 last:mb-0 last:border-b-0 last:pb-0"
            >
              <div className="flex justify-between">
                <div>
                  <span
                    className={`rounded-full px-[9px] py-[5px] font-mono text-[0.62rem] font-medium capitalize ${
                      item.status === "open"
                        ? "bg-[#fff0de] text-[#af7635]"
                        : "bg-[#e6f1e9] text-[#4b765c]"
                    }`}
                  >
                    {item.status}
                  </span>
                  <h3 className="mb-[6px] mt-[11px] text-[1rem] font-bold">
                    {item.subject}
                  </h3>
                  <p className="text-[0.75rem] text-[#74807b]">{item.message}</p>
                </div>
                <small className="ml-4 flex-shrink-0 text-right text-[0.72rem] text-[#74807b]">
                  {item.tenantName}
                  <br />
                  {item.date}
                </small>
              </div>

              {/* Reply bubble */}
              {item.reply && (
                <div className="mt-3 rounded bg-[#f0f5f1] px-4 py-3">
                  <p className="mb-1 font-mono text-[0.6rem] font-medium uppercase tracking-[0.12em] text-[#4b765c]">
                    Manager reply · {item.repliedBy}
                  </p>
                  <p className="text-[0.78rem] text-[#202b27]">{item.reply}</p>
                </div>
              )}

              {/* Manager reply form */}
              {manager && item.status === "open" && (
                replyingId === item.id ? (
                  <form onSubmit={(e) => handleReply(e, item.id)} className="mt-3 flex gap-2">
                    <textarea
                      required
                      name="reply"
                      placeholder="Type your reply..."
                      className="flex-1 resize-none border border-[#dfe8e1] bg-[#fafcfa] p-[10px] text-[0.78rem] text-[#202b27] outline-[#4b765c]"
                      rows={2}
                    />
                    <div className="flex flex-col gap-2">
                      <button className="bg-[#4b765c] px-3 py-2 text-[0.72rem] font-bold text-white hover:bg-[#3d6050]">
                        Send
                      </button>
                      <button
                        type="button"
                        onClick={() => setReplyingId(null)}
                        className="bg-[#e5ebe7] px-3 py-2 text-[0.72rem] text-[#74807b] hover:bg-[#d5e0d8]"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <button
                    onClick={() => setReplyingId(item.id)}
                    className="mt-3 text-[0.72rem] font-semibold text-[#4b765c] hover:underline"
                  >
                    ↩ Reply
                  </button>
                )
              )}
            </div>
          ))}
        </section>

        {/* Submit form — tenants only */}
        {!manager && (
          <form
            onSubmit={onSubmit}
            className="flex h-fit flex-col gap-[14px] bg-white p-[23px]"
          >
            <p className="font-mono text-[0.63rem] font-medium uppercase tracking-[0.15em] text-[#92a09a]">
              NEW MESSAGE
            </p>
            <h3 className="mb-1 text-[1.1rem] font-bold">Send an inquiry</h3>
            <input
              required
              name="subject"
              placeholder="Subject"
              className="border border-[#dfe8e1] bg-[#fafcfa] p-[13px] text-[#202b27] outline-[#4b765c]"
            />
            <textarea
              required
              name="message"
              placeholder="Tell us what is happening..."
              className="min-h-[110px] resize-y border border-[#dfe8e1] bg-[#fafcfa] p-[13px] text-[#202b27] outline-[#4b765c]"
            />
            <button className="block bg-[#4b765c] px-[17px] py-[13px] text-center text-[0.75rem] font-bold text-white transition-colors hover:bg-[#3d6050]">
              Send inquiry ↗
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
