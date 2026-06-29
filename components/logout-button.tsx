"use client";

import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

export function LogoutButton() {
  const router = useRouter();

  const logout = async () => {
    const supabase = createClient();
    const { error } = await supabase.auth.signOut();
    if (error) {
      // Local session is cleared by the SDK regardless; log and still redirect.
      console.error("Sign-out error:", error.message);
    }
    router.push("/login");
  };

  return <Button onClick={logout}>Logout</Button>;
}
