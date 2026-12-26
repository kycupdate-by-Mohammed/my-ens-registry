"use client";

import React, { useState } from "react";
import { createPublicClient, http } from "viem";
import { sepolia, mainnet } from "viem/chains";
import { normalize } from "viem/ens";

const PARENT_DOMAIN = "yourname.eth";

export default function HomePage() {
  const [network, setNetwork] = useState<"sepolia" | "mainnet">("sepolia");
  const [subname, setSubname] = useState("");
  const [checkingEns, setCheckingEns] = useState(false);
  const [ensResult, setEnsResult] = useState<string | null>(null);

  const [domain, setDomain] = useState("");
  const [wallet, setWallet] = useState("");
  const [checkingDns, setCheckingDns] = useState(false);
  const [dnsResult, setDnsResult] = useState<string | null>(null);

  const handleCheckName = async (e: React.FormEvent) => {
    e.preventDefault();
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

  const handleCheckDns = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanDomain = domain.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, "");
    if (!cleanDomain || !wallet.trim()) return;

    setCheckingDns(true);
    setDnsResult(null);

    try {
      const dnsUrl = "https://cloudflare-dns.com." + encodeURIComponent(cleanDomain) + "&type=TXT";
      const res = await fetch(dnsUrl, { headers: { Accept: "application/dns-json" } });
      const data = await res.json();
      const records: string[] = (data.Answer || []).map((item: { data?: string }) =>
        String(item.data || "").replace(/"/g, "")
      );
      const expected = `a=${wallet.trim().toLowerCase()}`;
      const found = records.some((r) => r.toLowerCase().includes(expected));

      if (found && data.AD) {
        setDnsResult(`VERIFIED (DNSSEC Signed): _ens.${cleanDomain} matches ${wallet}`);
      } else if (found) {
        setDnsResult(`TXT Found, but DNSSEC is not enabled yet on ${cleanDomain}.`);
      } else {
        setDnsResult(`Not found yet. Add TXT record _ens.${cleanDomain} with value: a=${wallet}`);
      }
    } catch {
      setDnsResult("Could not check domain right now. Please check spelling.");
    } finally {
      setCheckingDns(false);
    }
  };

  return (
    <div style={{ maxWidth: "860px", margin: "0 auto", padding: "40px 20px" }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "40px", borderBottom: "1px solid #1E293B", paddingBottom: "20px" }}>
        <strong style={{ fontSize: "20px", color: "#34D399" }}>{PARENT_DOMAIN} Trust Registry</strong>
        <div>
          <button
            type="button"
            onClick={() => setNetwork("sepolia")}
            style={{ padding: "8px 14px", marginRight: "8px", borderRadius: "8px", border: "none", cursor: "pointer", backgroundColor: network === "sepolia" ? "#10B981" : "#1E293B", color: "#fff" }}
          >
            Sepolia Testnet
          </button>
          <button
            type="button"
            onClick={() => setNetwork("mainnet")}
            style={{ padding: "8px 14px", borderRadius: "8px", border: "none", cursor: "pointer", backgroundColor: network === "mainnet" ? "#10B981" : "#1E293B", color: "#fff" }}
          >
            Mainnet
          </button>
        </div>
      </header>

      <section style={{ marginBottom: "40px" }}>
        <h1 style={{ fontSize: "32px", marginBottom: "12px" }}>
          Verified Identity, Proof of Control &amp; Know Your Agent (KYA)
        </h1>
        <p style={{ color: "#94A3B8", fontSize: "16px", lineHeight: "1.6" }}>
          Lease a non-transferable ENSv2 sub-registry and issue disposable child aliases for AI agents and corporate wallets.
        </p>
      </section>

      <section style={{ backgroundColor: "#111827", padding: "24px", borderRadius: "12px", border: "1px solid #1E293B", marginBottom: "32px" }}>
        <h2 style={{ fontSize: "20px", marginTop: 0 }}>1. Check Subname Availability</h2>
        <form onSubmit={handleCheckName} style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <input
            type="text"
            placeholder="Enter company or agent name (e.g. acme)"
            value={subname}
            onChange={(e) => setSubname(e.target.value)}
            style={{ flex: 1, minWidth: "220px", padding: "12px", borderRadius: "8px", border: "1px solid #334155", backgroundColor: "#0B0F17", color: "#fff" }}
          />
          <button
            type="submit"
            style={{ padding: "12px 20px", borderRadius: "8px", border: "none", backgroundColor: "#10B981", color: "#000", fontWeight: "bold", cursor: "pointer" }}
          >
            {checkingEns ? "Checking..." : `Check .${PARENT_DOMAIN}`}
          </button>
        </form>
        {ensResult && (
          <p style={{ marginTop: "16px", padding: "12px", backgroundColor: "#0B0F17", borderRadius: "8px", color: "#34D399" }}>
            {ensResult}
          </p>
        )}
      </section>

      <section style={{ backgroundColor: "#111827", padding: "24px", borderRadius: "12px", border: "1px solid #1E293B" }}>
        <h2 style={{ fontSize: "20px", marginTop: 0 }}>2. Instant DNSSEC Business Verification</h2>
        <p style={{ color: "#94A3B8", fontSize: "14px" }}>
          Add a DNS TXT record <code>_https://yourdomain.com</code> with value <code>a=0xYourWallet</code> and verify below.
        </p>
        <form onSubmit={handleCheckDns} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <input
            type="text"
            placeholder="Official domain (e.g. acme.com)"
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            style={{ padding: "12px", borderRadius: "8px", border: "1px solid #334155", backgroundColor: "#0B0F17", color: "#fff" }}
          />
          <input
            type="text"
            placeholder="Public wallet address (0x...)"
            value={wallet}
            onChange={(e) => setWallet(e.target.value)}
            style={{ padding: "12px", borderRadius: "8px", border: "1px solid #334155", backgroundColor: "#0B0F17", color: "#fff" }}
          />
          <button
            type="submit"
            style={{ padding: "12px 20px", borderRadius: "8px", border: "none", backgroundColor: "#3B82F6", color: "#fff", fontWeight: 700, cursor: "pointer" }}
          >
            {checkingDns ? "Verifying DNSSEC..." : "Verify DNSSEC TXT"}
          </button>
        </form>
        {dnsResult && (
          <p style={{ marginTop: "16px", padding: "12px", backgroundColor: "#0B0F17", borderRadius: "8px", color: "#60A5FA" }}>
            {dnsResult}
          </p>
        )}
      </section>
    </div>
  );
}
