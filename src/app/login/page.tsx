import type { Metadata } from "next";
import { siteContent } from "@content/site";
import { LoginForm } from "@/components/LoginForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Log In",
  description: `Sign in to your ${siteContent.brand.name} account with a 6-digit verification code.`,
  alternates: { canonical: "/login" },
  robots: { index: false, follow: false },
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const params = await searchParams;

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6 sm:py-20">
      <p className="font-ui text-xs uppercase tracking-[0.18em] text-[var(--green-muted)]">
        Member &amp; Student Access
      </p>
      <h1 className="mt-3 text-4xl font-medium">Log In or Create Account</h1>
      <p className="mt-3 text-sm text-[var(--green-muted)]">
        Enter your email address to receive a 6-digit verification code. Your session stays active
        across visits until you choose to log out.
      </p>

      <div className="mt-8">
        <LoginForm nextPath={params.next} initialError={params.error} />
      </div>
    </div>
  );
}
