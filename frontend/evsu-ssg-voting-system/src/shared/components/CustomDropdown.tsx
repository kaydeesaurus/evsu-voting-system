import React from 'react';
import { Select } from '@mantine/core';

interface Option {
  value: string;
  label: string;
}

interface CustomDropdownProps {
  label?: string;
  placeholder?: string;
  data: Option[];
  value: string | null;
  onChange: (value: string | null) => void;
  disabled?: boolean;
  searchable?: boolean;
  clearable?: boolean;
}

const CustomDropdown: React.FC<CustomDropdownProps> = ({
  label = '',
  placeholder = 'Select an option',
  data,
  value,
  onChange,
  disabled = false,
  searchable = false,
  clearable = false,
}) => {
  return (
    <Select
      label={label}
      placeholder={placeholder}
      data={data}
      value={value}
      onChange={onChange}
      disabled={disabled}
      searchable={searchable}
      clearable={clearable}
      radius="xl" 
      styles={(theme) => ({
        input: {
          borderRadius: theme.radius.xl,
          paddingLeft: '1rem',
          paddingRight: '1rem',
        },
        dropdown: {
          borderRadius: theme.radius.md,
        },
      })}
    />
  );
};

export default CustomDropdown;