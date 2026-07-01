import { NextRequest, NextResponse } from "next/server";
import { resolveSession, sessionJson } from "@/lib/api";
import { setTheme } from "@/lib/game";
import { THEME_LIBRARY } from "@/lib/seed";

export const dynamic = "force-dynamic";

// Optional live theme generation. The judge can paste an OpenAI key in Settings;
// the frontend forwards it in the x-user-openai-key header. We never store or log
// the key. With no key we fall back to the built-in rotating theme library so the
// button always works in demo mode.
export async function POST(req: NextRequest) {
  const { id, isNew } = resolveSession();
  const key = req.headers.get("x-user-openai-key")?.trim();

  if (!key) {
    const t = THEME_LIBRARY[Math.floor(Math.random() * THEME_LIBRARY.length)];
    const puzzle = setTheme(id, t.theme, t.themeSubtitle);
    return sessionJson(id, isNew, { source: "demo", puzzle });
  }

  try {
    const resp = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        temperature: 1,
        messages: [
          {
            role: "system",
            content:
              "You invent punchy, safe-for-work daily prompts for a social word game. Respond as strict JSON with keys theme and subtitle. The theme is a short relatable category like 'things you regret buying'. The subtitle is one playful sentence.",
          },
          {
            role: "user",
            content: "Give me one fresh theme that would spark funny community submissions.",
          },
        ],
        response_format: { type: "json_object" },
      }),
    });

    if (!resp.ok) {
      const t = THEME_LIBRARY[Math.floor(Math.random() * THEME_LIBRARY.length)];
      const puzzle = setTheme(id, t.theme, t.themeSubtitle);
      return sessionJson(id, isNew, {
        source: "demo",
        error: "Live key rejected, showing a demo theme instead.",
        puzzle,
      });
    }

    const data = await resp.json();
    const raw = data?.choices?.[0]?.message?.content ?? "{}";
    const parsed = JSON.parse(raw);
    const theme = String(parsed.theme ?? "Community mystery");
    const subtitle = String(parsed.subtitle ?? "A fresh prompt from your community.");
    const puzzle = setTheme(id, theme, subtitle);
    return sessionJson(id, isNew, { source: "live", puzzle });
  } catch {
    const t = THEME_LIBRARY[Math.floor(Math.random() * THEME_LIBRARY.length)];
    const puzzle = setTheme(id, t.theme, t.themeSubtitle);
    return NextResponse.json(
      { source: "demo", error: "Could not reach the live model, showing a demo theme.", puzzle },
      { status: 200 },
    );
  }
}
