import { RouterProvider } from "react-router";
import { router } from "./routes";
import { ThemeProvider } from "./lib/theme-context";
import { AuthProvider } from "./lib/auth-context";

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </ThemeProvider>
  );
}
