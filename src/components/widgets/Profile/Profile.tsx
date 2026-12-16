"use client";

import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/useAuthStore";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";
import { cn } from "@/lib/utils";

export type ProfileProps = {
  className?: string;
};

export function Profile({ className }: ProfileProps) {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const router = useRouter();

  if (!user)
    return (
      <div className="flex justify-center py-12">
        <Spinner />
      </div>
    );

  const handleLogout = async () => {
    logout?.();
    router.push("/login");
  };

  return (
    <div className={cn(className, "mx-auto w-full space-y-6 p-4 sm:p-6")}>
      <div className="space-y-2">
        <div>
          <span className="text-sm text-muted-text">Ник</span>
          <div className="text-lg break-words">{user.nickname}</div>
        </div>
        <div>
          <span className="text-sm text-muted-text">Email</span>
          <div className="text-lg break-all">{user.email}</div>
        </div>
      </div>

      <Button onClick={handleLogout} className="w-full sm:w-auto">
        Выйти
      </Button>
    </div>
  );
}
