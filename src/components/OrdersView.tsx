import { Bell, CheckCircle2, Clock, RotateCcw } from 'lucide-react';
import type { AppNotification, GalleryPhoto, OrderRecord, OrderStage } from '../domain/types';

interface OrdersViewProps {
  orders: OrderRecord[];
  notifications: AppNotification[];
  gallery: GalleryPhoto[];
  onAdvanceStage: (orderId: string) => void;
  onReorder: (orderId: string) => void;
  onMarkNotificationRead: (id: string) => void;
}

const STAGES: { key: OrderStage; label: string }[] = [
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'preparing', label: 'Preparing' },
  { key: 'ready', label: 'Ready' },
  { key: 'completed', label: 'Picked Up' },
];

export function OrdersView({
  orders,
  notifications,
  gallery,
  onAdvanceStage,
  onReorder,
  onMarkNotificationRead,
}: OrdersViewProps) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      <div className="border-b border-[#E4E7E4] pb-6">
        <p className="text-xs font-medium text-[#555D57]">Order Lifecycle &amp; Live Alerts</p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-[#141715]">
          Orders &amp; Notifications
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#555D57]">
          Advance kitchen stages to dispatch state-driven in-app alerts and native Web
          Notifications when enabled.
        </p>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Order History & Active Trackers */}
        <section className="space-y-4 lg:col-span-8" aria-label="Order list">
          {orders.map((order) => {
            const currentIdx = STAGES.findIndex((s) => s.key === order.stage);
            const attachedPhotos = gallery.filter((p) => order.attachedPhotoIds.includes(p.id));

            return (
              <article
                key={order.id}
                className="rounded-3xl border border-[#E4E7E4] bg-white p-6"
              >
                <div className="flex flex-col gap-3 border-b border-[#EFF2EF] pb-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-[#555D57]">
                      <span className="font-mono font-semibold text-[#141715]">#{order.id}</span>
                      <span aria-hidden="true">·</span>
                      <span className="capitalize">{order.fulfillment}</span>
                      <span aria-hidden="true">·</span>
                      <span>{order.storeName}</span>
                    </div>
                    <h2 className="mt-1 font-display text-xl font-semibold text-[#141715]">
                      {order.customerName}
                    </h2>
                  </div>

                  <div className="flex items-center gap-2">
                    {order.stage !== 'completed' && (
                      <button
                        type="button"
                        onClick={() => onAdvanceStage(order.id)}
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#1B4D3E] px-4 py-2 text-xs font-medium text-white hover:bg-[#143B2F]"
                      >
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Advance Stage</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onReorder(order.id)}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#E4E7E4] bg-[#F7F8F7] px-3.5 py-2 text-xs font-medium text-[#141715] hover:bg-[#EFF2EF]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Reorder</span>
                    </button>
                  </div>
                </div>

                {/* 4-Step Progress Bar */}
                <div className="mt-4 grid grid-cols-4 gap-2" aria-label={`Order ${order.id} progress`}>
                  {STAGES.map((stage, idx) => {
                    const reached = idx <= currentIdx;
                    return (
                      <div key={stage.key}>
                        <div
                          className={`h-1.5 rounded-full ${
                            reached ? 'bg-[#1B4D3E]' : 'bg-[#E4E7E4]'
                          }`}
                        />
                        <p
                          className={`mt-1.5 text-xs ${
                            reached ? 'font-semibold text-[#141715]' : 'text-[#555D57]'
                          }`}
                        >
                          {stage.label}
                        </p>
                      </div>
                    );
                  })}
                </div>

                {/* Line Items */}
                <ul className="mt-5 space-y-2 border-t border-[#EFF2EF] pt-4 text-sm">
                  {order.items.map((line) => (
                    <li key={line.lineId} className="flex items-center justify-between gap-4">
                      <span className="text-[#141715]">
                        <span className="font-mono text-xs text-[#555D57]">{line.quantity}×</span>{' '}
                        {line.name}{' '}
                        <span className="text-xs text-[#555D57]">({line.variantLabel})</span>
                      </span>
                      <span className="font-mono text-xs font-medium text-[#141715] tabular-nums">
                        ${(line.unitPrice * line.quantity).toFixed(2)}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-4 flex items-center justify-between border-t border-[#EFF2EF] pt-3 text-sm font-semibold text-[#141715]">
                  <span>Total Paid</span>
                  <span className="font-mono tabular-nums">${order.total.toFixed(2)}</span>
                </div>

                {attachedPhotos.length > 0 && (
                  <div className="mt-4 border-t border-[#EFF2EF] pt-4">
                    <p className="text-xs font-medium text-[#555D57]">Attached Pickup Photos</p>
                    <div className="mt-2 flex gap-2 overflow-x-auto">
                      {attachedPhotos.map((p) => (
                        <img
                          key={p.id}
                          src={p.dataUrl}
                          alt={p.caption}
                          className="h-16 w-28 rounded-xl border border-[#E4E7E4] object-cover"
                        />
                      ))}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </section>

        {/* Notification Inbox */}
        <section className="rounded-3xl border border-[#E4E7E4] bg-white p-6 lg:col-span-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold text-[#141715]">
              Notification Log
            </h2>
            <Bell className="h-5 w-5 text-[#1B4D3E]" aria-hidden="true" />
          </div>

          <ul className="mt-4 divide-y divide-[#EFF2EF]">
            {notifications.map((notif) => (
              <li key={notif.id} className="py-3.5">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-semibold text-[#141715]">{notif.title}</p>
                  {notif.read ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#555D57]" aria-hidden="true" />
                  ) : (
                    <span className="text-[11px] font-semibold text-[#1B4D3E]">New</span>
                  )}
                </div>
                <p className="mt-1 text-xs text-[#555D57]">{notif.body}</p>
                {!notif.read && (
                  <button
                    type="button"
                    onClick={() => onMarkNotificationRead(notif.id)}
                    className="mt-2 text-xs font-medium text-[#1B4D3E] hover:underline"
                  >
                    Mark as read
                  </button>
                )}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
