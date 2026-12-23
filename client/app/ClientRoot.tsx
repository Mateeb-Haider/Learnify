"use client";
import React, { useEffect } from "react";
import { Toaster } from "react-hot-toast";
import { SessionProvider } from "next-auth/react";
import socketIO from "socket.io-client";
import { Providers } from "./Provider";
import { ThemeProvider } from "./utils/theme-provider";
import { useLoadUserQuery } from "@/redux/features/api/apiSlice";

const ENDPOINT = process.env.NEXT_PUBLIC_SOCKET_SERVER_URI || "";
const socketId = socketIO(ENDPOINT, { transports: ["websocket"] });

/** Everything that needs the browser: Redux, auth session, theme, toasts, socket. */
export default function ClientRoot({ children }: { children: React.ReactNode }) {
  return (
    <Providers>
      <SessionProvider>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <Bootstrap>{children}</Bootstrap>
          <Toaster position="top-center" reverseOrder={false} />
        </ThemeProvider>
      </SessionProvider>
    </Providers>
  );
}

const Bootstrap: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Load the signed-in user in the background. Pages render right away so the
  // server HTML contains real content (it used to be a full-screen spinner,
  // which search engines indexed as an empty page). Protected pages still wait
  // for auth through their own guards.
  useLoadUserQuery({});

  useEffect(() => {
    socketId.on("connection", () => {});
  }, []);

  return <>{children}</>;
};
