"use client";

import { useActionState } from "react";

import { Button, Feedback, TextField } from "@/components/ui";

import { signInWithPasscode, type PasscodeFormState } from "./actions";
import styles from "./sign-in.module.css";

const initialState: PasscodeFormState = { status: "idle" };

export function PasscodeForm() {
  const [state, formAction, pending] = useActionState(
    signInWithPasscode,
    initialState,
  );

  if (state.status === "code") {
    return (
      <div className={styles.form}>
        <Feedback title="Check your email" tone="success">
          <p>Enter the six-digit code sent to {state.email}.</p>
        </Feedback>
        {state.message ? (
          <Feedback title="Code not sent" tone="danger">
            <p>{state.message}</p>
          </Feedback>
        ) : null}
        <form action={formAction} className={styles.form} noValidate>
          <input name="intent" type="hidden" value="verify" />
          <input name="email" type="hidden" value={state.email} />
          <TextField
            autoComplete="one-time-code"
            disabled={pending}
            error={state.codeError}
            id="code"
            inputMode="numeric"
            label="Six-digit code"
            maxLength={6}
            name="code"
            pattern="[0-9]{6}"
            required
            type="text"
          />
          <Button className={styles.submit} disabled={pending} type="submit">
            {pending ? "Please wait…" : "Sign in"}
          </Button>
        </form>
        <form action={formAction} className={styles.form}>
          <input name="email" type="hidden" value={state.email} />
          <Button
            disabled={pending}
            name="intent"
            type="submit"
            value="resend"
            variant="secondary"
          >
            Send a new code
          </Button>
          <Button
            disabled={pending}
            name="intent"
            type="submit"
            value="change-email"
            variant="ghost"
          >
            Use a different email
          </Button>
        </form>
      </div>
    );
  }

  return (
    <form action={formAction} className={styles.form} noValidate>
      {state.status === "email-error" ? (
        <Feedback title="Code not sent" tone="danger">
          <p>{state.message}</p>
        </Feedback>
      ) : null}
      <TextField
        autoComplete="email"
        defaultValue={state.email}
        disabled={pending}
        error={state.status === "email-error" ? state.emailError : undefined}
        id="email"
        inputMode="email"
        label="Email address"
        name="email"
        placeholder="you@example.com"
        required
        type="email"
      />
      <Button className={styles.submit} disabled={pending} type="submit">
        {pending ? "Sending code…" : "Email me a sign-in code"}
      </Button>
    </form>
  );
}
