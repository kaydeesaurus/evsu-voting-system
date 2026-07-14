import { Autocomplete, Loader } from "@mantine/core";

interface Option {
  value: string;
  label: string;
}

interface Props {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  onSelect: (value: string) => void;
  data: Option[];
  loading?: boolean;
  placeholder?: string;
  clearable?: boolean;
}

export default function CustomAutocomplete({
  label,
  value,
  onChange,
  onSelect,
  data,
  loading,
  placeholder,
  clearable = false,
}: Props) {
  const options = data.map((item) => ({
    value: item.value,
    label: item.label,
  }));

  return (
    <Autocomplete
      label={label}
      value={value}
      data={options}
      onChange={onChange}
      onOptionSubmit={(selectedValue) => {
        const found = data.find(
          (item) =>
            item.value === selectedValue || item.label === selectedValue
        );
        if (found) {
          onSelect(found.value);
          onChange(found.label);
        }
      }}
      placeholder={placeholder}
      clearable={clearable}
      rightSection={loading ? <Loader size="xs" /> : null}
    />
  );
}
