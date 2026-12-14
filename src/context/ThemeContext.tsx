import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useColorScheme } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { lightColors, darkColors, type Colors } from "@/lib/colors";

// what every screen can read from the theme
type ThemeContextValue = {
  isDark: boolean;
  colors: Colors;
  toggleTheme: () => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

// key used to remember the choice on the phone
const THEME_KEY = "theme";

// gives the colors of the current theme to the whole app
export function ThemeProvider({ children }: { children: ReactNode }) {
  // theme of the phone (light or dark), used when the user never chose
  const systemScheme = useColorScheme();
  const [savedTheme, setSavedTheme] = useState<"light" | "dark" | null>(null);
  const [ready, setReady] = useState(false);

  // read the saved choice once, when the app starts
  useEffect(() => {
    async function load() {
      try {
        const value = await AsyncStorage.getItem(THEME_KEY);
        // outside data: keep it only if it is a value we know
        if (value === "light" || value === "dark") {
          setSavedTheme(value);
        }
      } catch {
        // cannot read: we simply use the phone's theme
      }
      setReady(true);
    }
    load();
  }, []);

  // the user's choice wins, otherwise follow the phone
  const isDark = savedTheme ? savedTheme === "dark" : systemScheme === "dark";
  const colors = isDark ? darkColors : lightColors;

  // switch theme and remember it for the next launch
  function toggleTheme() {
    const next = isDark ? "light" : "dark";
    setSavedTheme(next);
    AsyncStorage.setItem(THEME_KEY, next).catch(() => {});
  }

  // wait for the saved choice, so the app does not flash the wrong theme
  if (!ready) {
    return null;
  }

  return (
    <ThemeContext.Provider value={{ isDark, colors, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

// custom hook to read the theme in any screen
export function useTheme() {
  const value = useContext(ThemeContext);
  if (!value) {
    throw new Error("useTheme must be used inside ThemeProvider");
  }
  return value;
}