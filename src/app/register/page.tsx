import { Suspense } from "react";
import { AuthForm } from "@/components/widgets/AuthForm/AuthForm";

export default function RegisterPage() {
  return (
    <main className="flex flex-1 self-center w-full max-w-md flex-col items-center justify-center px-4 py-8 sm:py-16 lg:justify-start">
      <Suspense fallback={null}>
        <AuthForm mode="register" />
      </Suspense>
    </main>
  );
}
