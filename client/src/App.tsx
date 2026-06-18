import { useEffect, useState } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { LoadingScreen } from "./components/LoadingScreen";
import { AppShell } from "./pages/AppShell";
import { AuthPage } from "./pages/AuthPage";

const themeKey = "fitness-tracker-theme";

function useThemeMode() {
  const [isDark, setIsDark] = useState(() => {
    const saved = localStorage.getItem(themeKey);
    if (saved) return saved === "dark";
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
    localStorage.setItem(themeKey, isDark ? "dark" : "light");
  }, [isDark]);

  return {
    isDark,
    toggle: () => setIsDark((value) => !value)
  };
}

function AuthenticatedApp() {
  const { loading, user } = useAuth();
  const theme = useThemeMode();

  if (loading) {
    return <LoadingScreen />;
  }

  if (!user) {
    return <AuthPage isDark={theme.isDark} onToggleTheme={theme.toggle} />;
  }

  return <AppShell isDark={theme.isDark} onToggleTheme={theme.toggle} />;
}

export default function App() {
  return (
    <AuthProvider>
      <AuthenticatedApp />
    </AuthProvider>
  );
}
