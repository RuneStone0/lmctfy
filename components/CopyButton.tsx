"use client";

import { useCallback, useEffect, useState } from "react";

export function CopyButton({
  value,
  label = "Copy link",
  copiedLabel = "Copied",
  className = "btn btn-quiet",
}: {
  value: string;
  label?: string;
  copiedLabel?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1800);
    return () => clearTimeout(t);
  }, [copied]);

  const copy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
    } catch {
      // Clipboard needs a secure context; fall back to a selectable prompt.
      window.prompt("Copy this link", value);
    }
  }, [value]);

  return (
    <button type="button" onClick={copy} className={`${className} focusable`} data-copied={copied}>
      <span aria-live="polite">{copied ? copiedLabel : label}</span>
    </button>
  );
}
