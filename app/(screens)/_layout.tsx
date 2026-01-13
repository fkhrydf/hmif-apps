import { Stack } from "expo-router";

export default function ScreensLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: true,
        headerStyle: {
          backgroundColor: "#fff",
        },
        headerTintColor: "#000",
        headerTitleStyle: {
          fontWeight: "600",
        },
      }}
    >
      {/* Existing Screens */}
      <Stack.Screen name="history" options={{ title: "Riwayat" }} />
      <Stack.Screen name="members" options={{ title: "Organisasi",
        headerShown: false
      }} />
      <Stack.Screen name="finance" options={{ title: "Keuangan" }} />
      <Stack.Screen name="nim-finder" options={{ title: "Cari NIM",
        headerShown: false
      }} />

      {/* Kegiatan Screens */}
      <Stack.Screen
        name="list-kegiatan"
        options={{ title: "Daftar Kegiatan",
          headerShown: false
        }}
      />
      <Stack.Screen
        name="kegiatan-form"
        options={{
          presentation: "modal",
          headerShown: false,
        }}
      />
      <Stack.Screen name="kegiatan-detail" options={{ headerShown: false }} />

      {/* News Screens */}
      <Stack.Screen name="news-detail" options={{ headerShown: false }} />
      <Stack.Screen
        name="news-form"
        options={{
          presentation: "modal",
          headerShown: false,
        }}
      />

      {/* Profile Screens */}
      <Stack.Screen name="edit-profile" options={{ title: "Edit Profil" }} />
      <Stack.Screen
        name="change-password"
        options={{ title: "Ubah Password" }}
      />
      <Stack.Screen name="notifications" options={{ title: "Notifikasi" }} />
      <Stack.Screen name="privacy" options={{ title: "Privasi" }} />
      <Stack.Screen name="language" options={{ title: "Bahasa" }} />
      <Stack.Screen name="about" options={{ title: "Tentang" }} />

      {/* Calendar Screen */}
      <Stack.Screen name="calendar" options={{ headerShown: false }} />

      {/* Admin Screens */}
      <Stack.Screen name="admin-dashboard" options={{ headerShown: false }} />
      <Stack.Screen name="user-management" options={{ headerShown: false }} />
    </Stack>
  );
}
