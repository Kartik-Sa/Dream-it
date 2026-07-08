import "@/styles/globals.css";
import { AuthProvider } from "@/context/authcontext";
import Navigation from "@/components/navigation/nav";

export const metadata = {
  title: "My App",
  description: "My Next.js App",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <Navigation/>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}