import test from "node:test";
import assert from "node:assert/strict";
import {
  bookingRequestSchema,
  opportunitySchema,
  profileSchema,
  reviewSchema,
  signUpSchema,
  verificationRequestSchema,
} from "../lib/validation/schemas.ts";
import {
  explainOpportunityMatch,
  explainProfessionalMatch,
  recommendProfessionalsForUser,
} from "../lib/matching/engine.ts";
import { computeProfileCompletion, safeExternalUrl, slugify } from "../lib/utils.ts";
import { SAMPLE_OPPORTUNITIES, SAMPLE_PROFESSIONALS } from "../lib/demo/data.ts";

test("signUpSchema rejects weak passwords and invalid emails", () => {
  const bad = signUpSchema.safeParse({
    fullName: "A",
    email: "not-an-email",
    password: "short",
  });
  assert.equal(bad.success, false);

  const ok = signUpSchema.safeParse({
    fullName: "Elena Vance",
    email: "elena@veyra.example",
    password: "StrongPassword123!",
  });
  assert.equal(ok.success, true);
});

test("bookingRequestSchema rejects past dates and invalid durations", () => {
  const past = bookingRequestSchema.safeParse({
    professional_id: "550e8400-e29b-41d4-a716-446655440000",
    scheduled_start: new Date(Date.now() - 60_000).toISOString(),
    duration_minutes: 25,
    topic: "Hi",
    message: "Too short",
    idempotency_key: "key-12345678",
  });
  assert.equal(past.success, false);

  const future = bookingRequestSchema.safeParse({
    professional_id: "550e8400-e29b-41d4-a716-446655440000",
    scheduled_start: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
    duration_minutes: 45,
    topic: "Distributed systems review",
    message: "Would love to review our multi-region failover plan together.",
    idempotency_key: "idem-key-1234567890",
  });
  assert.equal(future.success, true);
});

test("profileSchema rejects javascript: URLs", () => {
  const bad = profileSchema.safeParse({
    full_name: "Test User",
    headline: "Principal Architect",
    bio: "Over twenty years building reliable distributed systems globally.",
    location: "Austin, TX",
    is_remote_available: true,
    years_experience: 20,
    expertise_categories: ["Consulting"],
    services_offered: ["Advisory"],
    skills: ["Cloud Architecture"],
    availability_status: "available",
    linkedin_url: "javascript:alert(1)",
    website_url: "",
    github_url: "",
  });
  assert.equal(bad.success, false);
});

test("opportunitySchema and reviewSchema enforce bounds", () => {
  const opp = opportunitySchema.safeParse({
    title: "Advisory Board Seat",
    description: "Join our quarterly product and engineering strategy sessions.",
    category: "Consulting",
    required_skills: ["AI Strategy", "Board Governance"],
    location: "Remote",
    is_remote: true,
    compensation_range: "Equity",
    engagement_type: "Advisory",
  });
  assert.equal(opp.success, true);

  const badReview = reviewSchema.safeParse({
    booking_id: "550e8400-e29b-41d4-a716-446655440000",
    reviewee_id: "550e8400-e29b-41d4-a716-446655440001",
    rating: 6,
    comment: "Invalid star count",
  });
  assert.equal(badReview.success, false);

  const badVerif = verificationRequestSchema.safeParse({
    evidence_url: "https://linkedin.com/in/example",
    notes: "short",
  });
  assert.equal(badVerif.success, false);
});

test("explainProfessionalMatch returns high score and transparent reasons", () => {
  const elena = SAMPLE_PROFESSIONALS[0];
  const explanation = explainProfessionalMatch(elena, {
    skills: ["Distributed Systems", "Cloud Architecture"],
    categories: ["Consulting"],
    preferRemote: true,
    query: "resilience",
  });

  assert.ok(explanation.score >= 85, `Expected score >= 85, got ${explanation.score}`);
  assert.deepEqual(explanation.matchedSkills, ["Distributed Systems", "Cloud Architecture"]);
  assert.deepEqual(explanation.matchedCategories, ["Consulting"]);
  assert.ok(explanation.reasons.length >= 2);
});

test("recommendProfessionalsForUser excludes the viewer", () => {
  const viewer = SAMPLE_PROFESSIONALS[0];
  const recs = recommendProfessionalsForUser(viewer, SAMPLE_PROFESSIONALS, 3);
  assert.equal(recs.length, 3);
  assert.equal(recs.some((r) => r.profile.id === viewer.id), false);
});

test("explainOpportunityMatch highlights matching skills", () => {
  const match = explainOpportunityMatch(
    SAMPLE_OPPORTUNITIES[1],
    ["Distributed Systems", "Cybersecurity"],
    ["Consulting"]
  );
  assert.ok(match.score > 70);
  assert.ok(match.reason.includes("Distributed Systems"));
});

test("utility helpers sanitize URLs and calculate completion accurately", () => {
  assert.equal(safeExternalUrl("javascript:alert(1)"), null);
  assert.equal(safeExternalUrl("https://veyra.example"), "https://veyra.example/");
  assert.equal(slugify("M&A Advisory / CFO!"), "ma-advisory-cfo");

  const empty = computeProfileCompletion({});
  assert.equal(empty.percentage, 0);
  assert.ok(empty.missing.length > 0);

  const full = computeProfileCompletion(SAMPLE_PROFESSIONALS[0]);
  assert.equal(full.percentage, 100);
});
