"use client";

import { useState, useTransition } from "react";
import { MessageSquare } from "lucide-react";
import { startConversationAction } from "@/lib/actions/messages";
import { Button } from "@/components/ui/button";

export function StartMessageButton({
  recipientId,
  disabled = false,
}: {
  recipientId: string;
  disabled?: boolean;
}) {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const handleClick = () => {
    setError(null);
    startTransition(async () => {
      const res = await startConversationAction(recipientId);
      if (res && !res.success && res.error) {
        setError(res.error);
      }
    });
  };

  return (
    <div className="space-y-2">
      <Button
        variant="secondary"
        size="md"
        disabled={disabled || pending}
        onClick={handleClick}
        className="w-full"
      >
        <MessageSquare className="h-4 w-4 text-[#54E5FF]" aria-hidden="true" />
        {pending ? "Opening thread..." : "Send Message"}
      </Button>
      {error && <p className="text-xs text-rose-300">{error}</p>}
    </div>
  );
}
