"use client";

import React, { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Link2, RefreshCw, AlertCircle, Wallet } from "lucide-react";
import { useUnity } from "@/components/UnityProvider";

export interface XVerificationState {
  configured: boolean;
  connected: boolean;
  username: string | null;
  bound: boolean;
  boundToOtherWallet: boolean;
}

interface XVerificationPanelProps {
  initialXStatus?: string | null;
  onStateChange?: (state: XVerificationState) => void;
}

function XLogoSvg({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export function XVerificationPanel({
  initialXStatus = null,
  onStateChange,
}: XVerificationPanelProps) {
  const { connectedAddress, connecting, connectWallet, signPersonalMessage } = useUnity();

  const [loadingMe, setLoadingMe] = useState(true);
  const [configured, setConfigured] = useState(true);
  const [connected, setConnected] = useState(false);
  const [username, setUsername] = useState<string | null>(null);

  const [checkingBinding, setCheckingBinding] = useState(false);
  const [bound, setBound] = useState(false);
  const [boundToOtherWallet, setBoundToOtherWallet] = useState(false);

  const [linking, setLinking] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ kind: "ok" | "err"; text: string } | null>(() => {
    if (initialXStatus === "connected") {
      return { kind: "ok", text: "X account connected." };
    }
    if (initialXStatus === "error") {
      return { kind: "err", text: "Could not connect X. Please try again." };
    }
    return null;
  });

  useEffect(() => {
    if (initialXStatus === "connected") {
      setNotice({ kind: "ok", text: "X account connected." });
    } else if (initialXStatus === "error") {
      setNotice({ kind: "err", text: "Could not connect X. Please try again." });
    }
  }, [initialXStatus]);

  useEffect(() => {
    onStateChange?.({
      configured,
      connected,
      username,
      bound,
      boundToOtherWallet,
    });
  }, [configured, connected, username, bound, boundToOtherWallet, onStateChange]);

  const fetchMe = useCallback(async () => {
    setLoadingMe(true);
    try {
      const res = await fetch("/api/x/me", { cache: "no-store" });
      const data = (await res.json()) as {
        configured?: boolean;
        connected?: boolean;
        username?: string;
      };
      setConfigured(Boolean(data.configured));
      setConnected(Boolean(data.connected));
      setUsername(data.connected && data.username ? data.username : null);
    } catch {
      setConnected(false);
      setUsername(null);
    } finally {
      setLoadingMe(false);
    }
  }, []);

  useEffect(() => {
    void fetchMe();
  }, [fetchMe]);

  const fetchBinding = useCallback(async () => {
    if (!connected || !connectedAddress) {
      setBound(false);
      setBoundToOtherWallet(false);
      return;
    }
    setCheckingBinding(true);
    setActionError(null);
    try {
      const res = await fetch(
        `/api/x/binding?address=${encodeURIComponent(connectedAddress)}`,
        { cache: "no-store" }
      );
      const data = (await res.json()) as {
        bound?: boolean;
        boundToOtherWallet?: boolean;
        error?: string;
      };
      setBound(Boolean(data.bound));
      setBoundToOtherWallet(Boolean(data.boundToOtherWallet));
      if (!res.ok && data.error) {
        setActionError(data.error);
      }
    } catch {
      setBound(false);
      setBoundToOtherWallet(false);
      setActionError("Could not check wallet link status.");
    } finally {
      setCheckingBinding(false);
    }
  }, [connected, connectedAddress]);

  useEffect(() => {
    void fetchBinding();
  }, [fetchBinding]);

  async function handleDisconnect() {
    setDisconnecting(true);
    setActionError(null);
    setNotice(null);
    try {
      await fetch("/api/x/logout", { method: "POST" });
      setConnected(false);
      setUsername(null);
      setBound(false);
      setBoundToOtherWallet(false);
    } catch {
      setActionError("Could not disconnect X right now.");
    } finally {
      setDisconnecting(false);
    }
  }

  async function handleLinkWallet() {
    if (!connectedAddress) {
      await connectWallet();
      return;
    }
    setLinking(true);
    setActionError(null);
    setNotice(null);
    try {
      const msgRes = await fetch(
        `/api/x/bind-message?address=${encodeURIComponent(connectedAddress)}`,
        { cache: "no-store" }
      );
      const msgData = (await msgRes.json()) as { message?: string; error?: string };
      if (!msgRes.ok || !msgData.message) {
        throw new Error(msgData.error || "Could not prepare link message.");
      }

      const signature = await signPersonalMessage(msgData.message);

      const bindRes = await fetch("/api/x/bind", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          address: connectedAddress,
          signature,
        }),
      });
      const bindData = (await bindRes.json()) as { bound?: boolean; error?: string };
      if (!bindRes.ok || !bindData.bound) {
        throw new Error(bindData.error || "Could not link wallet.");
      }

      setBound(true);
      setBoundToOtherWallet(false);
      setNotice({ kind: "ok", text: "Wallet linked. You can now mint your Stats NFT." });
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Signature cancelled or failed.");
    } finally {
      setLinking(false);
    }
  }

  return (
    <div className="mt-4 rounded-[6px] border border-[#2e2938] bg-[#0c0b10] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[12px] text-[#aaa1b7]">
          Connect X so you can only mint your own stats.
        </p>
        {connected && username && (
          <button
            type="button"
            onClick={handleDisconnect}
            disabled={disconnecting}
            className="font-mono text-[11px] text-[#aaa1b7] underline underline-offset-2 transition hover:text-[#fcfaff] disabled:opacity-50"
          >
            {disconnecting ? "Disconnecting..." : "Disconnect"}
          </button>
        )}
      </div>

      {notice && (
        <div
          className={`mt-2.5 flex items-center justify-between gap-2 rounded-[4px] border px-3 py-1.5 text-[12px] ${
            notice.kind === "ok"
              ? "border-[#234a38] bg-[#10221a] text-[#9ae6b4]"
              : "border-[#5c2633] bg-[#241117] text-[#ffb4be]"
          }`}
        >
          <span>{notice.text}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="font-mono text-[11px] opacity-80 hover:opacity-100"
            aria-label="Dismiss notice"
          >
            ×
          </button>
        </div>
      )}

      {loadingMe ? (
        <div className="mt-3 flex items-center gap-2 font-mono text-[12px] text-[#aaa1b7]">
          <RefreshCw className="h-3.5 w-3.5 animate-spin text-[#c9afff]" />
          <span>Checking X connection...</span>
        </div>
      ) : !configured ? (
        <p className="mt-3 rounded-[4px] border border-[#2e2938] bg-[#141219] px-3 py-2 text-[12px] text-[#aaa1b7]">
          X verification is not configured on this server yet.
        </p>
      ) : !connected || !username ? (
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <a
            href="/api/x/login?return=/stats"
            className="inline-flex items-center justify-center gap-2 rounded-[4px] border border-[#c9afff] bg-[#231b32] px-4 py-2 text-[13px] font-medium text-[#fcfaff] transition hover:bg-[#2f2443]"
          >
            <XLogoSvg className="h-3.5 w-3.5 text-[#fcfaff]" />
            <span>Connect X</span>
          </a>
          <span className="text-[12px] text-[#aaa1b7]">One X account per wallet.</span>
        </div>
      ) : (
        <div className="mt-3 space-y-3">
          <div className="flex flex-wrap items-center gap-2 text-[13px] text-[#fcfaff]">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-[4px] border border-[#2e2938] bg-[#141219] text-[#c9afff]">
              <XLogoSvg className="h-3.5 w-3.5" />
            </span>
            <span>
              Connected as <strong className="font-mono text-[#c9afff]">@{username}</strong>
            </span>
            {bound && (
              <span className="inline-flex items-center gap-1 rounded-[4px] border border-[#234a38] bg-[#10221a] px-2 py-0.5 font-mono text-[11px] text-[#9ae6b4]">
                <CheckCircle2 className="h-3 w-3" />
                Wallet linked
              </span>
            )}
          </div>

          {!connectedAddress ? (
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={connectWallet}
                disabled={connecting}
                className="inline-flex items-center gap-2 rounded-[4px] border border-[#c9afff] bg-[#1d1925] px-4 py-2 text-[13px] font-medium text-[#fcfaff] transition hover:bg-[#282135] disabled:opacity-60"
              >
                <Wallet className="h-3.5 w-3.5 text-[#c9afff]" />
                <span>{connecting ? "Connecting..." : "Connect wallet"}</span>
              </button>
              <span className="text-[12px] text-[#aaa1b7]">
                Next, link your wallet with a free signature.
              </span>
            </div>
          ) : checkingBinding ? (
            <div className="flex items-center gap-2 font-mono text-[12px] text-[#aaa1b7]">
              <RefreshCw className="h-3.5 w-3.5 animate-spin text-[#c9afff]" />
              <span>Checking wallet link...</span>
            </div>
          ) : boundToOtherWallet ? (
            <div className="flex items-start gap-2 rounded-[4px] border border-[#5c2633] bg-[#241117] px-3 py-2 text-[12px] text-[#ffb4be]">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>
                @{username} is already linked to a different wallet. Switch to that wallet to mint
                or update.
              </span>
            </div>
          ) : !bound ? (
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleLinkWallet}
                disabled={linking}
                className="inline-flex items-center gap-2 rounded-[4px] border border-[#c9afff] bg-[#231b32] px-4 py-2 text-[13px] font-medium text-[#fcfaff] transition hover:bg-[#2f2443] disabled:opacity-60"
              >
                {linking ? (
                  <RefreshCw className="h-3.5 w-3.5 animate-spin text-[#c9afff]" />
                ) : (
                  <Link2 className="h-3.5 w-3.5 text-[#c9afff]" />
                )}
                <span>{linking ? "Waiting for signature..." : "Link wallet"}</span>
              </button>
              <span className="text-[12px] text-[#aaa1b7]">
                Free signature, no transaction. One X account per wallet.
              </span>
            </div>
          ) : (
            <p className="text-[12px] text-[#aaa1b7]">
              Minting or updating will use your verified{" "}
              <span className="font-mono text-[#e2dce9]">@{username}</span> stats.
            </p>
          )}
        </div>
      )}

      {actionError && (
        <div className="mt-3 flex items-start gap-2 rounded-[4px] border border-[#5c2633] bg-[#241117] px-3 py-2 text-[12px] text-[#ffb4be]">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>{actionError}</span>
        </div>
      )}
    </div>
  );
}
