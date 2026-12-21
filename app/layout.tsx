import "@fontsource-variable/dm-sans";
import "@fontsource-variable/fraunces";
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Weekend Atlas | Long weekends from London",
  description: "Teach Weekend Atlas which holidays you'd say yes to. Compare long weekends from London and rank real flight deals against your preferences.",
  alternates: { canonical: "https://holiday.njmurray.com" },
  icons: { icon: "/favicon.svg" }
};

export default function RootLayout({children}:{children:React.ReactNode}) {
  return <html lang="en-GB"><body>{children}</body></html>;
}
