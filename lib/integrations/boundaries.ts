/**
 * Clean integration boundaries for planned VEYRA platform capabilities.
 * No endpoints are invented and no simulated production charges or AI calls occur.
 */

export interface IntegrationStatus {
  id: "silvi_ai" | "payments" | "messaging" | "reviews" | "verification";
  name: string;
  configured: boolean;
  description: string;
}

export function getIntegrationStatuses(): IntegrationStatus[] {
  return [
    {
      id: "silvi_ai",
      name: "Silvi AI Assistant",
      configured: Boolean(process.env.SILVI_AI_API_URL && process.env.SILVI_AI_API_KEY),
      description:
        "Future semantic matching and profile guidance layer. Integration boundary ready; credentials not configured.",
    },
    {
      id: "payments",
      name: "Payments & Escrow",
      configured: Boolean(process.env.PAYMENTS_PROVIDER),
      description:
        "Database schema prepared (`payments` table). Provider integration awaits commercial configuration.",
    },
    {
      id: "messaging",
      name: "Direct Messaging",
      configured: false,
      description:
        "Database schema prepared (`conversations`, `messages`) with participant RLS policies.",
    },
    {
      id: "reviews",
      name: "Verified Reviews",
      configured: false,
      description:
        "Post-booking review table prepared (`reviews`) linked uniquely to completed bookings.",
    },
    {
      id: "verification",
      name: "Admin Verification",
      configured: true,
      description:
        "Profile badges strictly require `is_verified = true` set by an administrator via RLS-protected triggers.",
    },
  ];
}
