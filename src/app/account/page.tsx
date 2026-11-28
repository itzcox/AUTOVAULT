import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Button, buttonVariants } from "@/components/ui/button";
import { authenticate, signOut } from "@/features/auth/actions";
import { canViewStaff } from "@/features/auth/permissions";
import { accountSession } from "@/features/auth/session";

export const metadata: Metadata = { title: "Account" };

const statusMessages = {
  invalid:
    "Enter a valid email and a password of 12 to 72 characters (up to 72 bytes).",
  unavailable: "Account access requires the local Supabase stack.",
  confirm: "Check the local email inbox for your confirmation link.",
  "register-error":
    "Registration could not be completed. Check the details and try again.",
  "confirm-error": "The confirmation link is invalid or expired.",
  "sign-in-error":
    "Sign-in failed. Check your credentials and email confirmation.",
  "sign-out-error": "Sign-out failed. Try again.",
};

export default async function Account({ searchParams }: PageProps<"/account">) {
  const [session, { status }] = await Promise.all([
    accountSession(),
    searchParams,
  ]);
  const message =
    typeof status === "string" && Object.hasOwn(statusMessages, status)
      ? statusMessages[status as keyof typeof statusMessages]
      : null;
  return (
    <section className="shell account-section account-entry">
      <div className="account-card account-panel">
        <h1>Your account</h1>
        {message && (
          <p role="status" className="notice">
            {message}
          </p>
        )}
        {!session.configured ? (
          <>
            <p>
              Sign-in is unavailable in this local preview. You can browse the
              catalogue, build a cart and preview a part request.
            </p>
            <div className="account-actions">
              <Link className={buttonVariants()} href="/#catalogue">
                Browse parts
              </Link>
              <Link
                className={buttonVariants({ variant: "outline" })}
                href="/requests"
              >
                Request a part
              </Link>
            </div>
          </>
        ) : session.user ? (
          <>
            <p>
              Signed in as <strong>{session.user.email}</strong>.
            </p>
            {canViewStaff(session.role) && (
              <Link href="/staff" className={buttonVariants()}>
                Open staff area
              </Link>
            )}
            <Link
              href="/orders"
              className={buttonVariants({ variant: "outline" })}
            >
              Your pickup orders
            </Link>
            <form action={signOut}>
              <Button variant="outline" type="submit">
                Sign out
              </Button>
            </form>
          </>
        ) : (
          <form action={authenticate} className="account-form">
            <label htmlFor="email">Email</label>
            <input
              required
              id="email"
              name="email"
              type="email"
              maxLength={254}
              autoComplete="email"
            />
            <label htmlFor="password">Password</label>
            <input
              required
              id="password"
              name="password"
              type="password"
              minLength={12}
              maxLength={72}
              autoComplete="current-password"
            />
            <p className="muted">
              Use at least 12 characters when creating an account.
            </p>
            <div className="account-actions">
              <Button type="submit" name="intent" value="sign-in">
                Sign in
              </Button>
              <Button
                type="submit"
                variant="outline"
                name="intent"
                value="register"
              >
                Create account
              </Button>
            </div>
          </form>
        )}
      </div>
      <div className="account-photo">
        <Image
          src="/parts-counter.webp"
          fill
          unoptimized
          sizes="(max-width: 680px) 100vw, 50vw"
          alt="Wheel bearings being compared at a parts counter"
        />
      </div>
    </section>
  );
}
