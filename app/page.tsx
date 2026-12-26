"use client";

import React, { useState } from "react";
import { createPublicClient, http } from "viem";
import { sepolia, mainnet } from "viem/chains";
import { normalize } from "viem/ens";

const PARENT_DOMAIN = "yourname.eth";
const e = React.createElement;

export default function HomePage() {
  const [network, setNetwork] = useState<"sepolia" | "mainnet">("sepolia");
  const [subname, setSubname] = useState("");
  const [checkingEns, setCheckingEns] = useState(false);
  const [ensResult, setEnsResult] = useState<string | null>(null);

  const [domain, setDomain] = useState("");
  const [wallet, setWallet] = useState("");
  const [checkingDns, setCheckingDns] = useState(false);
  const [dnsResult, setDnsResult] = useState<string | null>(null);

  const handleCheckName = async (ev: React.FormEvent) => {
    ev.preventDefault();
    const clean = subname.trim().toLowerCase().replace(/[^a-z0-9-]/g, "");
    if (!clean) return;

    setCheckingEns(true);
    setEnsResult(null);
    const fullName = `${clean}.${PARENT_DOMAIN}`;

    try {
      const client = createPublicClient({
        chain: network === "sepolia" ? sepolia : mainnet,
        transport: http(),
      });
      const addr = await client.getEnsAddress({ name: normalize(fullName) });
      if (addr) {
        setEnsResult(`Already Registered: ${fullName} -> ${addr}`);
      } else {
        setEnsResult(`Available to Lease: ${fullName}`);
      }
    } catch {
      setEnsResult(`Available to Lease: ${fullName}`);
    } finally {
      setCheckingEns(false);
    }
  };

  const handleCheckDns = async (ev: React.FormEvent) => {
    ev.preventDefault();
    const cleanDomain = domain
      .trim()
      .toLowerCase()
      .replace(/^https?:\/\//, "")
      .replace(/\/.*$/, "");
    if (!cleanDomain || !wallet.trim()) return;

    setCheckingDns(true);
    setDnsResult(null);

    try {
      const dnsUrl = `https://cloudflare-dns.com{encodeURIComponent(cleanDomain)}&type=TXT`;
      const res = await fetch(dnsUrl, {
        headers: { Accept: "application/dns-json" },
      });
      const data = await res.json();
      const records: string[] = (data.Answer || []).map(
        (item: { data?: string }) => String(item.data || "").replace(/"/g, "")
      );
      const expected = `a=${wallet.trim().toLowerCase()}`;
      const found = records.some((r) => r.toLowerCase().includes(expected));

      if (found && data.AD) {
        setDnsResult(
          `VERIFIED (DNSSEC Signed): _ens.${cleanDomain} matches ${wallet}`
        );
      } else if (found) {
        setDnsResult(
          `TXT Found, but DNSSEC is not enabled yet on ${cleanDomain}.`
        );
      } else {
        setDnsResult(
          `Not found yet. Add TXT record _ens.${cleanDomain} with value: a=${wallet}`
        );
      }
    } catch {
      setDnsResult("Could not check domain right now. Please check spelling.");
    } finally {
      setCheckingDns(false);
    }
  };

  return e(
    "div",
    { style: { maxWidth: "860px", margin: "0 auto", padding: "40px 20px" } },
    e(
      "header",
      {
        style: {
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "36px",
          borderBottom: "1px solid #1E293B",
          paddingBottom: "20px",
        },
      },
      e(
        "strong",
        { style: { fontSize: "20px", color: "#34D399" } },
        `${PARENT_DOMAIN} Trust Registry`
      ),
      e(
        "div",
        null,
        e(
          "button",
          {
            type: "button",
            onClick: () => setNetwork("sepolia"),
            style: {
              padding: "8px 14px",
              marginRight: "8px",
              borderRadius: "8px",
              border: "none",
              cursor: "pointer",
              backgroundColor: network === "sepolia" ? "#10B981" : "#1E293B",
              color: network === "sepolia" ? "#022C22" : "#F8FAFC",
              fontWeight: 600,
            },
          },
          "Sepolia Testnet"
        ),
        e(
          "button",
          {
            type: "button",
            onClick: () => setNetwork("mainnet"),
            style: {
              padding: "8px 14px",
              borderRadius: "8px",
              border: "none",
              cursor: "pointer",
              backgroundColor: network === "mainnet" ? "#10B981" : "#1E293B",
              color: network === "mainnet" ? "#022C22" : "#F8FAFC",
              fontWeight: 600,
            },
          },
          "Mainnet"
        )
      )
    ),
    e(
      "section",
      { style: { marginBottom: "36px" } },
      e(
        "h1",
        { style: { fontSize: "30px", marginBottom: "10px" } },
        "Verified Identity, Proof of Control & Know Your Agent (KYA)"
      ),
      e(
        "p",
        { style: { color: "#94A3B8", fontSize: "16px", lineHeight: "1.6" } },
        "Lease a non-transferable ENSv2 sub-registry and issue disposable child aliases for AI agents and corporate wallets."
      )
    ),
    e(
      "section",
      {
        style: {
          backgroundColor: "#111827",
          padding: "24px",
          borderRadius: "12px",
          border: "1px solid #1E293B",
          marginBottom: "28px",
        },
      },
      e(
        "h2",
        { style: { fontSize: "20px", marginTop: 0 } },
        "1. Check Subname Availability"
      ),
      e(
        "form",
        {
          onSubmit: handleCheckName,
          style: { display: "flex", gap: "10px", flexWrap: "wrap" },
        },
        e("input", {
          type: "text",
          placeholder: "Enter company or agent name (e.g. acme)",
          value: subname,
          onChange: (ev: React.ChangeEvent<HTMLInputElement>) =>
            setSubname(ev.target.value),
          style: {
            flex: 1,
            minWidth: "220px",
            padding: "12px",
            borderRadius: "8px",
            border: "1px solid #334155",
            backgroundColor: "#0B0F17",
            color: "#F8FAFC",
          },
        }),
        e(
          "button",
          {
            type: "submit",
            style: {
              padding: "12px 20px",
              borderRadius: "8px",
              border: "none",
              backgroundColor: "#10B981",
              color: "#022C22",
              fontWeight: "bold",
              cursor: "pointer",
            },
          },
          checkingEns ? "Checking..." : `Check .${PARENT_DOMAIN}`
        )
      ),
      ensResult
        ? e(
            "p",
            {
              style: {
                marginTop: "16px",
                padding: "12px",
                backgroundColor: "#0B0F17",
                borderRadius: "8px",
                color: "#34D399",
                fontFamily: "monospace",
              },
            },
            ensResult
          )
        : null
    ),
    e(
      "section",
      {
        style: {
          backgroundColor: "#111827",
          padding: "24px",
          borderRadius: "12px",
          border: "1px solid #1E293B",
        },
      },
      e(
        "h2",
        { style: { fontSize: "20px", marginTop: 0 } },
        "2. Instant DNSSEC Business Verification"
      ),
      e(
        "p",
        { style: { color: "#94A3B8", fontSize: "14px" } },
        "Add a DNS TXT record _https://yourdomain.com with value a=0xYourWallet and verify below."
      ),
      e(
        "form",
        {
          onSubmit: handleCheckDns,
          style: { display: "flex", flexDirection: "column", gap: "12px" },
        },
        e("input", {
          type: "text",
          placeholder: "Official domain (e.g. acme.com)",
          value: domain,
          onChange: (ev: React.ChangeEvent<HTMLInputElement>) =>
            setDomain(ev.target.value),
          style: {
            padding: "12px",
            borderRadius: "8px",
            border: "1px solid #334155",
            backgroundColor: "#0B0F17",
            color: "#F8FAFC",
          },
        }),
        e("input", {
          type: "text",
          placeholder: "Public wallet address (0x...)",
          value: wallet,
          onChange: (ev: React.ChangeEvent<HTMLInputElement>) =>
            setWallet(ev.target.value),
          style: {
            padding: "12px",
            borderRadius: "8px",
            border: "1px solid #334155",
            backgroundColor: "#0B0F17",
            color: "#F8FAFC",
          },
        }),
        e(
          "button",
          {
            type: "submit",
            style: {
              padding: "12px 20px",
              borderRadius: "8px",
              border: "none",
              backgroundColor: "#3B82F6",
              color: "#FFFFFF",
              fontWeight: "bold",
              cursor: "pointer",
            },
          },
          checkingDns ? "Verifying DNSSEC..." : "Verify DNSSEC TXT"
        )
      ),
      dnsResult
        ? e(
            "p",
            {
              style: {
                marginTop: "16px",
                padding: "12px",
                backgroundColor: "#0B0F17",
                borderRadius: "8px",
                color: "#60A5FA",
                fontFamily: "monospace",
              },
            },
            dnsResult
          )
        : null
    )
  );
}
