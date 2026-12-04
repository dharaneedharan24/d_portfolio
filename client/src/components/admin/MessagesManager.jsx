import { CheckCheck, Mail, Trash2 } from 'lucide-react';
import { apiRequest } from '../../api/client.js';

export function MessagesManager({ messages = [], token, onRefresh, onNotify }) {
  const handleStatusChange = async (msg, nextStatus) => {
    try {
      await apiRequest(`/api/admin/messages/${msg._id}`, {
        method: 'PATCH',
        token,
        body: { status: nextStatus },
      });
      onNotify('success', `Message marked as ${nextStatus}.`);
      await onRefresh();
    } catch (error) {
      onNotify('error', error.message);
    }
  };

  const handleDelete = async (msg) => {
    if (!window.confirm(`Delete message from ${msg.name}?`)) return;
    try {
      await apiRequest(`/api/admin/messages/${msg._id}`, {
        method: 'DELETE',
        token,
      });
      onNotify('success', 'Message deleted.');
      await onRefresh();
    } catch (error) {
      onNotify('error', error.message);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-display flex items-center gap-2 text-lg font-bold text-[#F7E7CE]">
          <Mail className="h-5 w-5 text-[#E30B5C]" />
          Contact Messages ({messages.length})
        </h2>
      </div>

      {messages.length === 0 ? (
        <div className="cyber-card rounded-2xl p-8 text-center text-sm text-[#F7E7CE]/70">
          No contact messages received yet.
        </div>
      ) : (
        <div className="space-y-3">
          {messages.map((msg) => (
            <div key={msg._id} className="cyber-card rounded-2xl p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="font-display font-bold text-[#F7E7CE]">{msg.subject}</h3>
                    <span
                      className={`font-mono-tech rounded-full px-2.5 py-0.5 text-[10px] uppercase ${
                        msg.status === 'unread'
                          ? 'border border-[#E30B5C]/45 bg-[#E30B5C]/15 text-[#E30B5C]'
                          : 'border border-[#F7E7CE]/25 bg-[#002816] text-[#F7E7CE]/75'
                      }`}
                    >
                      {msg.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#F7E7CE]/75">
                    {msg.name} &lt;{msg.email}&gt; •{' '}
                    {new Date(msg.createdAt).toLocaleString()}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {msg.status !== 'read' && (
                    <button
                      type="button"
                      onClick={() => handleStatusChange(msg, 'read')}
                      className="cyber-btn-outline inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold"
                    >
                      <CheckCheck className="h-3.5 w-3.5 text-[#E30B5C]" /> Mark Read
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDelete(msg)}
                    className="inline-flex items-center gap-1 rounded-xl border border-[#E30B5C]/45 bg-[#E30B5C]/15 px-3 py-1.5 text-xs font-semibold text-[#F7E7CE]"
                  >
                    <Trash2 className="h-3.5 w-3.5 text-[#E30B5C]" /> Delete
                  </button>
                </div>
              </div>

              <p className="mt-3 whitespace-pre-wrap rounded-xl border border-[#F7E7CE]/15 bg-[#002816] p-3.5 text-sm text-[#F7E7CE]/85">
                {msg.message}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
