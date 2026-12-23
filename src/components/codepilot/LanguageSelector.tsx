import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LANGUAGES, type Language } from "@/hooks/use-threads";

type Props = { value: Language; onChange: (value: Language) => void; disabled?: boolean };

export function LanguageSelector({ value, onChange, disabled }: Props) {
  return (
    <Select value={value} onValueChange={v => onChange(v as Language)} disabled={disabled}>
      <SelectTrigger className="w-[150px]">
        <SelectValue placeholder="Dil seç" />
      </SelectTrigger>
      <SelectContent>
        {LANGUAGES.map(language => (
          <SelectItem key={language.value} value={language.value}>
            {language.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}