import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { AuthForm } from "@/components/auth-form";

export default async function SignupPage() {
  const user = await getCurrentUser();
  if (user && !user.isGuest) redirect("/play");

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col justify-center">
      <AuthForm mode="signup" />
    </div>
  );
}
