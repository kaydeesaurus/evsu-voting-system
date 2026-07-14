import styles from "./FaceScanConstraints.module.css";

type Mode = "enroll" | "verify";

interface FaceScanConstraintsProps {
  mode: Mode;
}

const ENROLL_ITEMS = [
  {
    title: "Camera blocked",
    text: "Allow camera permission for this site in browser settings (Chrome → lock icon → Camera).",
  },
  {
    title: "Poor lighting",
    text: "Face a window or lamp; avoid strong backlight (bright window behind you).",
  },
  {
    title: "Face not visible",
    text: "Remove mask, pull down cap/hood; sunglasses can lower match accuracy.",
  },
  {
    title: "Wrong distance",
    text: "Keep your whole face inside the oval, not too close or too far.",
  },
  {
    title: "Blur or movement",
    text: "Hold still while the 3 photos are taken (~2 seconds apart).",
  },
  {
    title: "Another person in frame",
    text: "Only you should be visible; background faces can confuse detection.",
  },
  {
    title: "Server slow (first time)",
    text: "First registration may take up to 1–2 minutes while the model loads on the server.",
  },
];

const VERIFY_ITEMS = [
  {
    title: "Not the registered person",
    text: "You must match the face saved during registration, no swapping accounts.",
  },
  {
    title: "Registration missing",
    text: "Complete Register face scan on the dashboard before voting.",
  },
  {
    title: "Look different than registration",
    text: "Major appearance change (new glasses, haircut) may fail. Register again if needed.",
  },
  {
    title: "Session expired",
    text: "Verification lasts ~15 minutes; scan again if you waited too long.",
  },
  ...ENROLL_ITEMS.slice(0, 5),
];

export default function FaceScanConstraints({ mode }: FaceScanConstraintsProps) {
  const items = mode === "enroll" ? ENROLL_ITEMS : VERIFY_ITEMS;

  return (
    <aside className={styles.box}>
      <h3 className={styles.heading}>
        Common issues identified. Please check before scanning
      </h3>
      <ul className={styles.list}>
        {items.map((item) => (
          <li key={item.title} className={styles.item}>
            <strong>{item.title}</strong>
            <span>{item.text}</span>
          </li>
        ))}
      </ul>
    </aside>
  );
}
