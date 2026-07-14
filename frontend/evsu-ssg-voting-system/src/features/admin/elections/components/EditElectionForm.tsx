import { useMemo, useState } from "react";
import PrimaryButton from "../../../../shared/components/PrimaryButton";
import CustomTextInput from "../../../../shared/components/CustomTextInput";
import { DateTimePicker } from "@mantine/dates";
import type { Election } from "../api/electionsApi";

interface Props {
  election: Election;
  onSubmit: (data: {
    id: number;
    title: string;
    startDate: Date | null;
    endDate: Date | null;
  }) => Promise<void> | void;
  onClose: () => void;
  loading?: boolean;
}

export default function EditElectionForm({
  election,
  onSubmit,
  onClose,
  loading = false,
}: Props) {
  // initialize once (no useEffect needed)
  const initialValues = useMemo(
    () => ({
      title: election.title,
      startDate: election.startDate
        ? new Date(election.startDate)
        : null,
      endDate: election.endDate ? new Date(election.endDate) : null,
    }),
    [election]
  );

  const [title, setTitle] = useState(initialValues.title);
  const [startDate, setStartDate] = useState<Date | null>(
    initialValues.startDate
  );
  const [endDate, setEndDate] = useState<Date | null>(
    initialValues.endDate
  );

  // safe date parser for Mantine flexibility
  const parseDate = (value: Date | string | null): Date | null => {
    if (!value) return null;
    return value instanceof Date ? value : new Date(value);
  };

  const handleSubmit = async () => {
    await onSubmit({
      id: election.id,
      title: title.trim(),
      startDate,
      endDate,
    });

    onClose();
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <CustomTextInput
        label="Election Title"
        value={title}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
            setTitle(e.target.value)
        }
        />

      <DateTimePicker
        label="Start Time"
        value={startDate}
        onChange={(value) => setStartDate(parseDate(value))}
      />

      <DateTimePicker
        label="End Time"
        value={endDate}
        onChange={(value) => setEndDate(parseDate(value))}
      />

      <PrimaryButton
        text={loading ? "Saving..." : "Save Changes"}
        color="maroon"
        onClick={handleSubmit}
      />
    </div>
  );
}