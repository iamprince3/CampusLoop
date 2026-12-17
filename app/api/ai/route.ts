import { NextResponse } from "next/server";
import { canUsePremiumAI } from "@/lib/entitlements";
import { getSubscription, requireApiUser } from "@/lib/subscription-server";

export async function POST(req: Request) {
  try {
    let user;
    try { user = await requireApiUser(req); } catch { return NextResponse.json({ error: "Unauthorized" }, { status: 401 }); }
    const { messages, mode, userFullName, profile, projects, recommendations } = await req.json();
    if (!Array.isArray(messages) || messages.length > 20) return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    if (mode === "Advanced" && !canUsePremiumAI(await getSubscription(user.id))) return NextResponse.json({ error: "Premium is required for Advanced AI." }, { status: 403 });
    const firstName = userFullName ? userFullName.trim().split(/\s+/)[0] : "Student";
    const modeGuides: Record<string, string> = { Study: "Provide study strategies and topic explanations.", Project: "Help build student projects with practical implementation steps.", Career: "Give career and interview preparation guidance.", Campus: "Give advice about campus life and networking.", Opportunity: "Help identify relevant internships and programs.", "Campus Navigator": "Help choose concrete next actions from the student context.", "Next Step": "Outline 2-3 immediate, actionable steps.", Advanced: "Create deeper structured guidance with project roadmaps and personalized recommendations." };
    const context = JSON.stringify({ profile, projects, recommendations }).slice(0, 12000);
    const systemPrompt = `You are CampusLoop AI, a practical student guide. You are speaking with ${firstName}. Focus on ${mode}: ${modeGuides[mode] || "Give general academic and project guidance."} Use only real context provided; do not invent details. Keep answers concise and inclusive of every discipline. Context: ${context}`;
    const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
    const token = process.env.CLOUDFLARE_API_TOKEN;
    if (!accountId || !token) return NextResponse.json({ error: "AI service is not configured." }, { status: 503 });
    const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/@cf/meta/llama-3-8b-instruct`, { method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify({ messages: [{ role: "system", content: systemPrompt }, ...messages] }) });
    const data = await response.json();
    if (!response.ok || !data.success) return NextResponse.json({ error: "Unable to generate a response." }, { status: 502 });
    return NextResponse.json({ reply: data.result.response });
  } catch (error) {
    console.error("AI route error", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
