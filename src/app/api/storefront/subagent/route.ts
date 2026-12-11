import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { handleRouteError, apiError } from "@/lib/api-helpers";
import { requireStorefront } from "@/lib/storefront";
import { ensureUserAffiliateCode } from "@/lib/affiliate";

const toggleSchema = z.object({
  enabled: z.boolean(),
});

/**
 * Toggles the "Become a subagent" recruitment button on the owner's public storefront.
 * Automatically ensures the owner has an affiliate code when enabled.
 */
export async function POST(request: NextRequest) {
  try {
    const user = await requireUser();
    const storefront = await requireStorefront(user.id);
    if (storefront.status !== "ENABLED") {
      return apiError(403, "Storefront must be approved and enabled first.");
    }

    const { enabled } = toggleSchema.parse(await request.json());
    const affiliateCode = enabled
      ? await ensureUserAffiliateCode(user.id, user.name)
      : null;

    const updated = await prisma.storefront.update({
      where: { id: storefront.id },
      data: { subagentEnabled: enabled },
      select: { id: true, subagentEnabled: true },
    });

    return NextResponse.json({
      subagentEnabled: updated.subagentEnabled,
      affiliateCode,
    });
  } catch (err) {
    return handleRouteError(err);
  }
}
