import { useState } from "react";
import { Trash2, Plus } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { WEEKDAYS, useSave, type Availability } from "@/lib/data";

export function AvailabilityTab({ availability }: { availability: Availability[] }) {
  const [weekday, setWeekday] = useState("1");
  const [start, setStart] = useState("09:00");
  const [end, setEnd] = useState("18:00");
  const add = useSave<void>("availability", () =>
    supabase
      .from("availability")
      .insert({ weekday: Number(weekday), start_time: start, end_time: end }),
  );
  const del = useSave<string>("availability", (id) =>
    supabase.from("availability").delete().eq("id", id),
  );

  return (
    <div className="grid gap-6 md:grid-cols-[1fr_320px]">
      <div className="space-y-3">
        <h2 className="font-display text-xl font-bold">Horários de atendimento</h2>
        {WEEKDAYS.map((name, i) => {
          const slots = availability.filter((a) => a.weekday === i);
          return (
            <div key={name} className="flex items-center gap-3 rounded-xl border bg-card p-3">
              <span className="w-24 font-semibold">{name}</span>
              <div className="flex flex-wrap gap-2">
                {slots.length === 0 && (
                  <span className="text-sm text-muted-foreground">Sem atendimento</span>
                )}
                {slots.map((s) => (
                  <span
                    key={s.id}
                    className="flex items-center gap-1 rounded-full bg-secondary px-3 py-1 text-sm"
                  >
                    {s.start_time.slice(0, 5)}–{s.end_time.slice(0, 5)}
                    <button
                      aria-label="Remover horário"
                      onClick={() => del.mutate(s.id)}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      <form
        className="h-fit space-y-3 rounded-xl border bg-card p-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (end <= start) {
            toast.error("O fim deve ser depois do início");
            return;
          }
          add.mutate(undefined, { onSuccess: () => toast.success("Horário adicionado") });
        }}
      >
        <h3 className="font-semibold">Adicionar horário</h3>
        <Select value={weekday} onValueChange={setWeekday}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {WEEKDAYS.map((n, i) => (
              <SelectItem key={n} value={String(i)}>
                {n}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="grid grid-cols-2 gap-2">
          <Input type="time" value={start} onChange={(e) => setStart(e.target.value)} />
          <Input type="time" value={end} onChange={(e) => setEnd(e.target.value)} />
        </div>
        <Button className="w-full">
          <Plus className="size-4" />
          Adicionar
        </Button>
      </form>
    </div>
  );
}
