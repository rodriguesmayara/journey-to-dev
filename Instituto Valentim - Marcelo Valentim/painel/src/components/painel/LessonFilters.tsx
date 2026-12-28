import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { INSTRUMENTS } from "@/lib/plans";
import { ALL, type LessonFilter } from "@/lib/reports";
import type { Student } from "@/lib/data";

export function LessonFilters({
  students,
  value,
  onChange,
}: {
  students: Student[];
  value: LessonFilter;
  onChange: (f: LessonFilter) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      <Select
        value={value.studentId}
        onValueChange={(studentId) => onChange({ ...value, studentId })}
      >
        <SelectTrigger className="w-44" aria-label="Filtrar por aluno">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>Todos os alunos</SelectItem>
          {students.map((s) => (
            <SelectItem key={s.id} value={s.id}>
              {s.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select
        value={value.instrument}
        onValueChange={(instrument) => onChange({ ...value, instrument })}
      >
        <SelectTrigger className="w-44" aria-label="Filtrar por instrumento">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>Todos instrumentos</SelectItem>
          {INSTRUMENTS.map((i) => (
            <SelectItem key={i} value={i}>
              {i}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
