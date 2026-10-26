"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn, getInitials } from "@/lib/utils";

type PersonLike = {
  first_name?: string | null;
  last_name?: string | null;
  photo_url?: string | null;
};

export function UserAvatar({
  user,
  className,
  fallbackClassName,
}: {
  user?: PersonLike | null;
  className?: string;
  fallbackClassName?: string;
}) {
  const src = user?.photo_url?.trim() || "";
  const label = [user?.first_name, user?.last_name].filter(Boolean).join(" ").trim();

  return (
    <Avatar className={className}>
      {src ? <AvatarImage src={src} alt={label || ""} className="object-cover" /> : null}
      <AvatarFallback className={cn(fallbackClassName)}>
        {getInitials(user?.first_name, user?.last_name)}
      </AvatarFallback>
    </Avatar>
  );
}
