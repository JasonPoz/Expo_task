// app/_layout.tsx
import { Stack } from "expo-router";
import React from "react";
import { DatabaseProvider } from "../contexts/DatabaseContext";

export default function RootLayout() {
  return (
    <DatabaseProvider>
      <Stack>
        <Stack.Screen name="index" options={{ title: "Карта" }} />
        <Stack.Screen name="marker/[id]" options={{ title: "Описание маркера" }} />
      </Stack>
    </DatabaseProvider>
  );
}
