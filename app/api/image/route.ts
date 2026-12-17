import { NextResponse } from "next/server";
import { canUsePremiumImageGeneration } from "@/lib/entitlements";
import { getSubscription, requireApiUser } from "@/lib/subscription-server";

export async function POST(req: Request) {
  try {
    let user;
    try { user = await requireApiUser(req); } catch { return NextResponse.json({ error: "Unauthorized" }, { status: 401 }); }
    const { prompt } = await req.json();
    if (!prompt || typeof prompt !== "string" || prompt.length > 500) return NextResponse.json({ error: "Invalid prompt" }, { status: 400 });
    if (!canUsePremiumImageGeneration(await getSubscription(user.id))) return NextResponse.json({ error: "Premium is required for AI image generation." }, { status: 403 });
    const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
    const token = process.env.CLOUDFLARE_API_TOKEN;
    if (!accountId || !token) return NextResponse.json({ error: "Image service is not configured." }, { status: 503 });
    const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/@cf/bytedance/sdxl-lightning`, { method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify({ prompt }) });
    if (!response.ok) return NextResponse.json({ error: "Unable to generate an image." }, { status: 502 });
    const base64 = Buffer.from(await response.arrayBuffer()).toString("base64");
    return NextResponse.json({ imageUrl: `data:image/jpeg;base64,${base64}` });
  } catch (error) {
    console.error("Image route error", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
