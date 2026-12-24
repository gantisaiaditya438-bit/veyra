/**
 * Live two-user Supabase RLS & authorization integration test.
 *
 * Requires:
 *   NEXT_PUBLIC_SUPABASE_URL
 *   NEXT_PUBLIC_SUPABASE_ANON_KEY
 *   SUPABASE_SERVICE_ROLE_KEY   (only for provisioning & cleaning up temp test users)
 *
 * Run with:
 *   npm run test:rls
 */
import assert from "node:assert/strict";
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !anonKey || !serviceKey || url.includes("your-project-ref")) {
  console.log(
    "SKIPPED: Live Supabase RLS integration test requires NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, and SUPABASE_SERVICE_ROLE_KEY."
  );
  process.exit(0);
}

const admin = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const suffix = `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
const emailA = `veyra-test-a-${suffix}@example.com`;
const emailB = `veyra-test-b-${suffix}@example.com`;
const emailC = `veyra-test-c-${suffix}@example.com`;
const password = `TestPass!${suffix}`;

let userAId;
let userBId;
let userCId;

async function signInAs(email) {
  const client = createClient(url, anonKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { error } = await client.auth.signInWithPassword({ email, password });
  assert.ifError(error);
  return client;
}

try {
  // 1. Provision 3 isolated test users
  const [uA, uB, uC] = await Promise.all([
    admin.auth.admin.createUser({ email: emailA, password, email_confirm: true, user_metadata: { full_name: "Test Alice" } }),
    admin.auth.admin.createUser({ email: emailB, password, email_confirm: true, user_metadata: { full_name: "Test Bob" } }),
    admin.auth.admin.createUser({ email: emailC, password, email_confirm: true, user_metadata: { full_name: "Test Eve" } }),
  ]);
  assert.ifError(uA.error);
  assert.ifError(uB.error);
  assert.ifError(uC.error);
  userAId = uA.data.user.id;
  userBId = uB.data.user.id;
  userCId = uC.data.user.id;

  const clientA = await signInAs(emailA);
  const clientB = await signInAs(emailB);
  const clientC = await signInAs(emailC);

  // 2. Prevent self-escalation of role or verification badge
  const escalateRole = await clientA.from("profiles").update({ role: "admin" }).eq("id", userAId);
  assert.ok(escalateRole.error, "Member must NOT be able to promote self to admin");

  const escalateVerify = await clientA.from("profiles").update({ is_verified: true }).eq("id", userAId);
  assert.ok(escalateVerify.error, "Member must NOT be able to verify self");

  // 3. Booking flow + privacy + overlap guard
  const start = new Date(Date.now() + 24 * 60 * 60 * 1000);
  const end = new Date(start.getTime() + 60 * 60 * 1000);

  const selfBook = await clientA.from("bookings").insert({
    requester_id: userAId,
    professional_id: userAId,
    scheduled_start: start.toISOString(),
    scheduled_end: end.toISOString(),
    duration_minutes: 60,
    topic: "Self booking",
    message: "Trying to book myself should fail.",
  });
  assert.ok(selfBook.error, "Self booking must be rejected");

  const created = await clientA
    .from("bookings")
    .insert({
      requester_id: userAId,
      professional_id: userBId,
      scheduled_start: start.toISOString(),
      scheduled_end: end.toISOString(),
      duration_minutes: 60,
      topic: "Architecture consultation",
      message: "Let us review our scaling plan.",
    })
    .select("id, status")
    .single();
  assert.ifError(created.error);
  assert.equal(created.data.status, "pending");

  // Unrelated user C cannot see A↔B booking
  const eveRead = await clientC.from("bookings").select("id").eq("id", created.data.id);
  assert.equal(eveRead.data?.length ?? 0, 0, "Third party must not see private booking");

  // Requester A cannot accept own booking
  const aliceAccept = await clientA.from("bookings").update({ status: "accepted" }).eq("id", created.data.id);
  assert.ok(aliceAccept.error, "Requester must NOT be able to accept booking");

  // Professional B accepts
  const bobAccept = await clientB.from("bookings").update({ status: "accepted" }).eq("id", created.data.id);
  assert.ifError(bobAccept.error);

  // Overlapping accepted booking rejected
  const overlap = await clientC
    .from("bookings")
    .insert({
      requester_id: userCId,
      professional_id: userBId,
      scheduled_start: start.toISOString(),
      scheduled_end: end.toISOString(),
      duration_minutes: 60,
      topic: "Overlap test",
      message: "Trying to double book Bob.",
    })
    .select("id")
    .single();
  assert.ifError(overlap.error);
  const bobOverlapAccept = await clientB.from("bookings").update({ status: "accepted" }).eq("id", overlap.data.id);
  assert.ok(bobOverlapAccept.error, "Overlapping accepted booking must be blocked");

  // 4. Opportunity & Application integrity
  const opp = await clientB
    .from("opportunities")
    .insert({
      owner_id: userBId,
      title: "RLS Test Opportunity",
      slug: `rls-test-${suffix}`,
      description: "Testing owner vs applicant authorization rules.",
      category: "Consulting",
      required_skills: ["Cloud Architecture"],
      location: "Remote",
      is_remote: true,
      engagement_type: "Advisory",
    })
    .select("id")
    .single();
  assert.ifError(opp.error);

  const app = await clientA
    .from("applications")
    .insert({
      opportunity_id: opp.data.id,
      applicant_id: userAId,
      cover_note: "Strong match for this advisory opportunity.",
    })
    .select("id")
    .single();
  assert.ifError(app.error);

  const aliceSelfApprove = await clientA.from("applications").update({ status: "accepted" }).eq("id", app.data.id);
  assert.ok(aliceSelfApprove.error, "Applicant must NOT approve own application");

  // 5. Private messaging RLS
  const conv = await clientA
    .from("conversations")
    .insert({ participant_one: userAId < userBId ? userAId : userBId, participant_two: userAId < userBId ? userBId : userAId })
    .select("id")
    .single();
  assert.ifError(conv.error);

  const msg = await clientA.from("messages").insert({
    conversation_id: conv.data.id,
    sender_id: userAId,
    body: "Confidential message between Alice and Bob",
  });
  assert.ifError(msg.error);

  const eveMsgs = await clientC.from("messages").select("id").eq("conversation_id", conv.data.id);
  assert.equal(eveMsgs.data?.length ?? 0, 0, "Third party must not read private messages");

  console.log("PASS: All live two-user Supabase RLS & authorization tests passed.");
} finally {
  // Always clean up temporary test users (cascades related rows)
  for (const id of [userAId, userBId, userCId].filter(Boolean)) {
    await admin.auth.admin.deleteUser(id);
  }
}
