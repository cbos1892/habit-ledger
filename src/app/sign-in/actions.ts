"use server";

import { redirect } from "next/navigation";

import { createServerSupabaseClient } from "@/lib/supabase/server";

export type PasscodeFormState =
  | { status: "idle"; email?: string; message?: string }
  | {
      status: "email-error";
      email: string;
      message: string;
      emailError?: string;
    }
  | { status: "code"; email: string; message?: string; codeError?: string };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CODE_PATTERN = /^\d{6}$/;

export async function signInWithPasscode(
  previousState: PasscodeFormState,
  formData: FormData,
): Promise<PasscodeFormState> {
  const intent = formData.get("intent");
  if (intent === "change-email")
    return { status: "idle", email: previousState.email };

  const value = formData.get("email");
  const email = typeof value === "string" ? value.trim() : "";

  if (!email || email.length > 254 || !EMAIL_PATTERN.test(email)) {
    return {
      status: "email-error",
      email,
      message: "Check the email address and try again.",
      emailError: "Enter a valid email address.",
    };
  }

  if (intent === "verify") {
    const token = formData.get("code");
    if (typeof token !== "string" || !CODE_PATTERN.test(token.trim())) {
      return { status: "code", email, codeError: "Enter all six digits." };
    }

    try {
      const supabase = await createServerSupabaseClient();
      const { error } = await supabase.auth.verifyOtp({
        email,
        token: token.trim(),
        type: "email",
      });
      if (error) throw error;
    } catch {
      return {
        status: "code",
        email,
        codeError:
          "That code is invalid or has expired. Try again or request a new code.",
      };
    }

    redirect("/today");
  }

  try {
    const supabase = await createServerSupabaseClient();
    const { error } = await supabase.auth.signInWithOtp({ email });
    if (error) throw error;
  } catch {
    return {
      status: intent === "resend" ? "code" : "email-error",
      email,
      message:
        "We couldn't send a code right now. Wait a moment and try again.",
    };
  }

  return { status: "code", email };
}
