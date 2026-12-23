import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { LANGUAGES, type Language } from "@/hooks/use-threads";
import { Code2 } from "lucide-react";

type Props = {
  value: Language;
  onChange: (v: Language) => void;
};

export function LanguageSelector({ value, onChange }: Props) {
  const current = LANGUAGES.find((l) => l.value === value);
  return (
    <div className="flex items-center gap-2 rounded-lg border border-border/60 bg-card/60 px-2.5 py-1.5 backdrop-blur">
      <Code2 className="h-3.5 w-3.5 text-accent" />
      <span className="text-xs text-muted-foreground">Dil</span>
      <Select value={value} onValueChange={(v) => onChange(v as Language)}>
        <SelectTrigger className="h-7 w-[160px] border-0 bg-transparent text-sm font-medium focus:ring-0">
          <SelectValue>
            {current && (
              <span className="flex items-center gap-2">
                <img
                  src={current.icon}
                  alt=""
                  className="h-4 w-4 rounded-sm bg-white/90 p-0.5"
                />
                <span>{current.label}</span>
              </span>
            )}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {LANGUAGES.map((l) => (
            <SelectItem key={l.value} value={l.value}>
              <span className="flex items-center gap-2">
                <img
                  src={l.icon}
                  alt=""
                  className="h-4 w-4 rounded-sm bg-white/90 p-0.5"
                />
                <span>{l.label}</span>
              </span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}