import { TextInput } from "@mantine/core";
import type { TextInputProps } from "@mantine/core";
import '@mantine/core/styles.css';

export default function CustomTextInput(props: TextInputProps) {
  return (
    <TextInput
      {...props}
      styles={{
        input: {
          borderRadius: "999px",
          paddingLeft: "16px",
          paddingRight: "16px",
        },
      }}
    />
  );
}