import Router from "./router/router";
import { MantineProvider } from "@mantine/core";
import { Notifications } from "@mantine/notifications";
import { ConfirmProvider } from "./shared/context/ConfirmProvider";
import "@mantine/core/styles.css";
import "@mantine/notifications/styles.css";
import "./App.css";

export default function App() {
  return (
    <MantineProvider>
      <Notifications position="top-right" zIndex={9999} />
      <ConfirmProvider>
        <Router />
      </ConfirmProvider>
    </MantineProvider>
  );
}
