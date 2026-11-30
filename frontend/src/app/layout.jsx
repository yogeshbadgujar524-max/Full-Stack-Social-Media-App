import { SocketProvider } from "@/context/SocketContext";
import "./globals.css";
import AppProviders from "@/components/providers/AppProviders";

export const metadata = {
  title: "Community Connect",
  description: "Connect, share and communicate with your community.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AppProviders>
          <SocketProvider>
          {children}
          </SocketProvider>
        </AppProviders>
      </body>
    </html>
  );
}