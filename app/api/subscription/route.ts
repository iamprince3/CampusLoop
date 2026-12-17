import { NextResponse } from "next/server";
import { getSubscription, requireApiUser } from "@/lib/subscription-server";

export async function GET(request: Request) {
  try {
    const user = await requireApiUser(request);
    const subscription = await getSubscription(user.id);
    return NextResponse.json({ subscription, paymentsEnabled: process.env.PAYMENTS_ENABLED === "true" });
  } catch (error) {
    const status = error instanceof Error && error.message === "UNAUTHORIZED" ? 401 : 500;
    return NextResponse.json({ error: status === 401 ? "Unauthorized" : "Unable to load subscription." }, { status });
  }
}
