"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/components/AuthProvider";

interface BuyNowButtonProps {
  targetType: "course" | "product";
  targetId: string;
  label?: string;
  className?: string;
}

export function BuyNowButton({
  targetType,
  targetId,
  label = "Buy Now",
  className = "btn-primary w-full",
}: BuyNowButtonProps) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [navigating, setNavigating] = useState(false);

  function handleClick() {
    setNavigating(true);
    const checkoutPath = `/checkout?type=${encodeURIComponent(targetType)}&id=${encodeURIComponent(targetId)}`;
    if (!user && !loading) {
      router.push(`/login?next=${encodeURIComponent(checkoutPath)}`);
      return;
    }
    router.push(checkoutPath);
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={navigating}
      className={className}
    >
      {navigating ? "Opening Checkout..." : label}
    </button>
  );
}
