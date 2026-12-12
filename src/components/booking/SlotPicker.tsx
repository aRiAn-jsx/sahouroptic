"use client";

import { useEffect,useMemo, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { BOOKING } from "@/lib/content";
import { bookableDays, fmtTime, isPast, isTaken, useBookings } from "@/lib/bookings";
import { useHydrated } from "@/lib/store";

export function SlotPicker({
  date,
  time,
  onChange,
  exceptCode,
}: {
  date: string | null;
  time: string | null;
  onChange: (date: string, time: string | null) => void;
  exceptCode?: string;
}) {
  const [reserved,setReserved]=useState<string[]>([]);
  useEffect(()=>{fetch("/api/requests").then(r=>r.json()).then(setReserved).catch(()=>{})},[]);
  const hydrated = useHydrated();
  // "today" only exists on the client
  const days = useMemo(() => (hydrated ? bookableDays() : []), [hydrated]);
  const bookings = useBookings((s) => s.bookings);
  const [shift, setShift] = useState<"morning" | "evening">("morning");
  const active = date ?? days[0]?.iso ?? null;

  return (
    <div className="space-y-6">
      <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-2">
        {days.map((d) => {
          const free = [...BOOKING.slots.morning, ...BOOKING.slots.evening].filter(
            (t) => !reserved.includes(d.iso+" "+t) && !isTaken(bookings, d.iso, t, exceptCode) && !isPast(d.iso, t),
          ).length;
          const sel = active === d.iso;
          return (
            <button
              type="button"
              key={d.iso}
              disabled={free === 0}
              onClick={() => onChange(d.iso, null)}
              className={`w-20 shrink-0 rounded-2xl border p-3 text-center transition disabled:opacity-35 ${
                sel ? "border-olive bg-olive text-canvas shadow-md shadow-olive/25" : "border-line bg-canvas hover:border-olive/40"
              }`}
            >
              <span className="block text-[11px] opacity-75">{d.weekday}</span>
              <span className="block text-2xl font-black">{d.day}</span>
              <span className="block text-[11px] opacity-75">{d.month}</span>
              <span className={`mt-1 block text-[10px] ${sel ? "text-canvas/80" : "text-mute"}`}>
                {free ? `${free.toLocaleString("fa-IR")} خالی` : "تکمیل"}
              </span>
            </button>
          );
        })}
        {days.length === 0 && <div className="h-28 w-full animate-pulse rounded-2xl bg-panel-2" />}
      </div>

      <div>
        <div className="mb-4 inline-flex rounded-full border border-line p-1">
          {(["morning", "evening"] as const).map((s) => (
            <button
              type="button"
              key={s}
              onClick={() => setShift(s)}
              className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm transition ${shift === s ? "bg-fg font-bold text-canvas" : "text-mute"}`}
            >
              {s === "morning" ? <Sun className="size-3.5" /> : <Moon className="size-3.5" />}
              {s === "morning" ? "نوبت صبح" : "نوبت عصر"}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
          {active &&
            BOOKING.slots[shift].map((t) => {
              const taken = reserved.includes(active+" "+t)||isTaken(bookings, active, t, exceptCode) || isPast(active, t);
              const sel = date === active && time === t;
              return (
                <button
                  type="button"
                  key={t}
                  disabled={taken}
                  onClick={() => onChange(active, t)}
                  className={`rounded-xl border py-2.5 text-sm font-bold transition disabled:cursor-not-allowed disabled:line-through disabled:opacity-35 ${
                    sel ? "border-olive bg-olive/15 text-iris" : "border-line bg-canvas hover:border-olive/40"
                  }`}
                >
                  {fmtTime(t)}
                </button>
              );
            })}
        </div>
      </div>
    </div>
  );
}
