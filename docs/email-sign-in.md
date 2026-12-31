# Email sign-in setup

1. In Resend, add `beans.curtisbos.com` as the sending domain. Publish the SPF and DKIM records shown by Resend in the DNS zone for `curtisbos.com`, then verify the domain. Leave click tracking disabled so the button URL goes directly to Habit Ledger.
2. Create a Resend sending API key scoped to `beans.curtisbos.com`. In the Habit Ledger Supabase project, enable custom SMTP in [Authentication settings](https://supabase.com/dashboard/project/jlxfxysadkbzcfpdjttq/auth/smtp). Use the values below and enter the key directly into the SMTP password field.

   | Setting      | Value                         |
   | ------------ | ----------------------------- |
   | Sender email | `noreply@beans.curtisbos.com` |
   | Sender name  | `Habit Ledger`                |
   | Host         | `smtp.resend.com`             |
   | Port         | `465`                         |
   | Username     | `resend`                      |

3. In Authentication → Rate Limits, set the email limit to **30 emails per hour**. Keep the SMTP resend interval at **60 seconds**. The built-in mail service defaults to only two emails per hour, which is too low for production email sign-in.
4. In Authentication → Sign In / Providers → Email, set the email OTP length to **6 digits** and expiration to **600 seconds**. In Authentication → Emails, set both **Magic Link** and **Confirm Signup** to the subject `Sign in to Habit Ledger` and the [checked-in email body](../supabase/templates/sign-in.html).
5. Request a code from the live app. Check the From address and that the email contains six digits. Enter the code on the sign-in page and check that Today opens with the existing account’s habits. Repeat for a test signup if signups are enabled. Confirm that invalid, expired, or used codes cannot sign in, and that a fresh code can be requested.
6. Disable Google under Authentication → Sign In / Providers after verifying email sign-in for an existing Google user using their Google email address.

For local testing with a local Supabase stack, set the Auth Site URL to your local Next.js origin in your local configuration before starting Supabase. The templates in `supabase/config.toml` use that URL and the local inbox.
