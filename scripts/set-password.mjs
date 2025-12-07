// Usage:
//   node scripts/set-password.mjs --email you@example.com --password 12345678
// Requirements:
//   - Environment variables: NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
//   - The 'users' table must contain a row for this email with a non-null account_id (verified via OTP)

import { createClient } from "@supabase/supabase-js";

function parseArgs() {
  const args = process.argv.slice(2);
  const out = {};
  for (let i = 0; i < args.length; i += 2) {
    const key = args[i];
    const val = args[i + 1];
    if (key?.startsWith("--") && val) out[key.slice(2)] = val;
  }
  return out;
}

async function main() {
  const { email, password } = parseArgs();
  if (!email || !password) {
    console.error("Missing --email or --password");
    process.exit(1);
  }
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    console.error("Missing env: NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
    process.exit(1);
  }

  const admin = createClient(url, serviceKey);

  const { data: userRow, error: fetchErr } = await admin
    .from("users")
    .select("account_id")
    .eq("email", email)
    .limit(1)
    .maybeSingle();
  if (fetchErr) {
    console.error("Failed to fetch users row:", fetchErr.message);
    process.exit(1);
  }
  if (!userRow?.account_id) {
    console.error(
      "No verified account_id found for this email. Verify OTP first, then retry."
    );
    process.exit(1);
  }

  const { error: updErr } = await admin.auth.admin.updateUserById(userRow.account_id, {
    password,
  });
  if (updErr) {
    console.error("Failed to set password:", updErr.message);
    process.exit(1);
  }
  console.log("Password set successfully for:", email);
}

main().catch((e) => {
  console.error("Unexpected error:", e?.message || e);
  process.exit(1);
});

