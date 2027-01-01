import { CloseButton, TextInput } from "@mantine/core";
import { Search } from "lucide-react";

type Props = {
  value: string;
  onChange: (value: string) => void;
  label: string;
  placeholder?: string;
};

export function SearchField({ value, onChange, label, placeholder = "Search" }: Props) {
  return (
    <TextInput
      size="sm"
      aria-label={label}
      placeholder={placeholder}
      value={value}
      leftSection={<Search size={15} />}
      rightSection={value ? <CloseButton size="sm" aria-label="Clear search" onClick={() => onChange("")} /> : undefined}
      onChange={(event) => onChange(event.currentTarget.value)}
    />
  );
}
