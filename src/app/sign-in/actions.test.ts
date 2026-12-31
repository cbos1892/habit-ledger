import { redirect } from "next/navigation";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { createServerSupabaseClient } from "@/lib/supabase/server";

import { signInWithPasscode } from "./actions";

vi.mock("next/navigation", () => ({
  redirect: vi.fn(() => {
    throw new Error("NEXT_REDIRECT");
  }),
}));
vi.mock("@/lib/supabase/server", () => ({
  createServerSupabaseClient: vi.fn(),
}));

const signInWithOtp = vi.fn();
const verifyOtp = vi.fn();
const email = "user@example.com";
const codeState = { status: "code", email } as const;

function form(intent?: string, code?: string) {
  const data = new FormData();
  data.set("email", ` ${email} `);
  if (intent) data.set("intent", intent);
  if (code) data.set("code", code);
  return data;
}

describe("signInWithPasscode", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    signInWithOtp.mockResolvedValue({ error: null });
    verifyOtp.mockResolvedValue({ error: null });
    vi.mocked(createServerSupabaseClient).mockResolvedValue({
      auth: { signInWithOtp, verifyOtp },
    } as never);
  });

  it("requests a one-time code for the supplied address", async () => {
    await expect(
      signInWithPasscode({ status: "idle" }, form()),
    ).resolves.toEqual(codeState);
    expect(signInWithOtp).toHaveBeenCalledWith({ email });
  });

  it("returns recoverable feedback if sending fails", async () => {
    signInWithOtp.mockResolvedValue({ error: new Error("SMTP unavailable") });
    await expect(
      signInWithPasscode({ status: "idle" }, form()),
    ).resolves.toMatchObject({ status: "email-error", email });
    await expect(
      signInWithPasscode(codeState, form("resend")),
    ).resolves.toMatchObject({
      status: "code",
      email,
      message: expect.any(String),
    });
  });

  it("verifies six digits including leading zeros and redirects on success", async () => {
    await expect(
      signInWithPasscode(codeState, form("verify", "012345")),
    ).rejects.toThrow("NEXT_REDIRECT");
    expect(verifyOtp).toHaveBeenCalledWith({
      email,
      token: "012345",
      type: "email",
    });
    expect(redirect).toHaveBeenCalledWith("/today");
  });

  it("rejects malformed codes before contacting Supabase", async () => {
    await expect(
      signInWithPasscode(codeState, form("verify", "abc123")),
    ).resolves.toMatchObject({
      status: "code",
      codeError: "Enter all six digits.",
    });
    expect(verifyOtp).not.toHaveBeenCalled();
  });

  it("keeps the code entry available after an expired or invalid code", async () => {
    verifyOtp.mockResolvedValue({ error: new Error("expired") });
    await expect(
      signInWithPasscode(codeState, form("verify", "123456")),
    ).resolves.toMatchObject({
      status: "code",
      email,
      codeError: expect.any(String),
    });
    expect(redirect).not.toHaveBeenCalled();
  });

  it("resends the code or permits changing the address", async () => {
    await expect(
      signInWithPasscode(codeState, form("resend")),
    ).resolves.toEqual(codeState);
    expect(signInWithOtp).toHaveBeenCalledWith({ email });
    await expect(
      signInWithPasscode(codeState, form("change-email")),
    ).resolves.toEqual({ status: "idle", email });
  });
});
