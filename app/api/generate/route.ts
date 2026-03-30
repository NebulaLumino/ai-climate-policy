import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { inputs, appName } = await req.json();

    const prompts: Record<string, string> = {
      "ai-climate-policy": `Generate a comprehensive climate policy impact simulation and regulatory analysis report. Include: executive summary of the proposed policy and its expected environmental and economic impacts, policy mechanism analysis explaining how the policy works and its theoretical basis, environmental impact modeling including projected emissions reductions by sector and year, carbon price elasticity estimates for the affected sectors, macroeconomic impact analysis including GDP effects, employment impacts (job creation vs. displacement), and energy price effects, distributional analysis examining regressive/progressive impacts across income groups and regions, competitive implications for affected industries (carbon leakage risk, border adjustment mechanisms needed), comparison to the described comparable enacted policies using lessons learned from real-world implementation, emissions trajectory modeling under multiple scenarios (baseline, with policy, optimistic, pessimistic), fiscal impact analysis including government revenue/costs and how revenues are used, administrative feasibility and implementation challenges, political economy considerations and coalition-building strategies, equity and environmental justice implications for frontline communities, interaction effects with existing policies and regulations, international trade implications and compliance with WTO rules if applicable, regulatory impact analysis (RFA) framework summary, recommended policy design modifications based on comparable precedents, stakeholder engagement strategy across industry, environmental groups, labor, and community perspectives, monitoring and evaluation framework with KPIs to track policy success, sunset clauses and periodic review recommendations, and a media and communications strategy for the policy proposal. Format the output as clean, well-structured markdown with clear headings, tables where appropriate, and bullet points for action items.`,
    };

    const promptTemplate = prompts[appName];
    if (!promptTemplate) return NextResponse.json({ error: "Unknown app" }, { status: 400 });

    const inputText = Object.entries(inputs as Record<string, string>)
      .filter(([, v]) => v?.trim())
      .map(([k, v]) => `${k}: ${v}`)
      .join("\n");

    const systemPrompt = "You are an expert climate policy economist and regulatory analyst.";
    const userPrompt = `Inputs:\n${inputText || "(no inputs provided)"}\n\n${promptTemplate}`;

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) return NextResponse.json({ error: "API key not configured" }, { status: 500 });

    const response = await fetch("https://api.deepseek.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "deepseek-chat",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        max_tokens: 3000,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      return NextResponse.json({ error: `API error: ${errText}` }, { status: 500 });
    }

    const data = await response.json();
    const output = data.choices?.[0]?.message?.content || "No output generated.";
    return NextResponse.json({ output });
  } catch (err) {
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
