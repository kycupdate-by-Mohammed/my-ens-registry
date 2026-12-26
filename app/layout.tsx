import React from "react";

export const metadata = {
  title: "Institutional Trust Registry",
  description: "Verified Identity, Proof of Control, and Know Your Agent (KYA)",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body style={{ margin: 0, backgroundColor: "#0B0F17", color: "#F8FAFC", fontFamily: "system-ui, sans-serif" }}>
        {children}
      </body>
    </html>
  );
}
