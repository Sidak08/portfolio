"use client";

import { Mail } from "lucide-react";
import { useState } from "react";

export default function EmailResume({
  email,
  resume,
}: {
  email: string;
  resume: string;
}) {
  const [busy, setBusy] = useState(false);
  async function sendResume() {
    setBusy(true);
    try {
      const response = await fetch(resume);
      const file = new File([await response.blob()], "Sidak-Singh-Resume.pdf", {
        type: "application/pdf",
      });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: "Sidak Singh résumé",
          text: "Sidak Singh résumé",
        });
      } else {
        const subject = encodeURIComponent("Sidak Singh résumé");
        const body = encodeURIComponent(
          "Hi Sidak,\n\nI’d like to connect with you. I viewed your résumé here: " +
            new URL(resume, location.origin).href,
        );
        location.href =
          "mailto:" + email + "?subject=" + subject + "&body=" + body;
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      location.href = "mailto:" + email;
    } finally {
      setBusy(false);
    }
  }
  return (
    <button
      className="emailResume"
      type="button"
      onClick={sendResume}
      disabled={busy}
    >
      <Mail aria-hidden />
      Email me
    </button>
  );
}
