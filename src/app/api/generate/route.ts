import { NextRequest, NextResponse } from "next/server";
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { version, changes, format } = body;
    const prompt = `You are an API documentation expert. Generate a developer-friendly API changelog.

Version: ${version || "N/A"}
Output Format: ${format || "Keep a Changelog"}
API Changes:
${changes || "N/A"}

Parse the changes (ADDED, MODIFIED, DEPRECATED, REMOVED, FIXED) and generate a properly formatted changelog.

For ${format || "Keep a Changelog"} format:
${format === "Keep a Changelog" ? `
Follow the Keep a Changelog standard (https://keepachangelog.com/):
## [Version] - YYYY-MM-DD
### Added
### Changed  
### Deprecated
### Removed
### Fixed
### Security
` : ""}
${format === "GitHub Release Notes" ? `
Generate GitHub Release notes with:
- Release title and tag
- Highlighted major changes
- List of changes by type
- Migration notes for breaking changes
- Links to relevant PRs/issues (placeholder links)
` : ""}
${format === "OpenAPI Summary" ? `
Generate an OpenAPI 3.x compatible summary showing:
- New/changed endpoints with OpenAPI operation objects
- Breaking change annotations
- Migration guidance
` : ""}

Include semantic versioning suggestions (patch/minor/major) for each change. For breaking changes, note them clearly and provide migration guidance.`;
    const response = await fetch("https://api.deepseek.com/v1/chat/completions", {
      method: "POST", headers: { "Content-Type": "application/json", "Authorization": `Bearer ${process.env.DEEPSEEK_API_KEY || "sk-48987c1a1dc246ecb1b52a01647e8b16"}` },
      body: JSON.stringify({ model: "deepseek-chat", messages: [{ role: "user", content: prompt }], temperature: 0.3, max_tokens: 2000 }),
    });
    if (!response.ok) return NextResponse.json({ error: `API error: ${response.status}` }, { status: response.status });
    const data = await response.json();
    return NextResponse.json({ result: data.choices?.[0]?.message?.content || "No result generated." });
  } catch (error: unknown) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unknown error" }, { status: 500 });
  }
}
