# MCP snapshot `261212_01`

- Date: 2026-12-12
- Source: local Cursor MCP setup (`.cursor/mcp.json`)
- Secrets: redacted — copy `mcp.example.json` → `.cursor/mcp.json` and fill tokens / credential paths

## Servers included

| Name | Type |
|------|------|
| Notion | npx `@suekou/mcp-notion-server` |
| Youtube | npx `youtube-data-mcp-server` |
| GoogleForms | local `google-mcp/forms` |
| Slack | remote URL |
| Firecrawl | npx `firecrawl-mcp@3` |
| TalkToFigma | bunx `cursor-talk-to-figma-mcp` |
| Playwright | npx `@playwright/mcp` |
| GoogleSheets | local `google-mcp/sheets` |
| figma | remote URL |
| Notion_FIGMA_SIE WORKSPACE | remote URL |
| Excalidraw | npx `excalidraw-mcp` |
| mcp-mermaid | npx `mcp-mermaid` |
| Ga4 | uvx `google-analytics-mcp` |
| GoogleTagManager | local `google-mcp/tagManager` |

## Local Google MCP packages

- `google-mcp/forms`
- `google-mcp/sheets`
- `google-mcp/tagManager`
- `google-mcp/analytics` (credentials only locally; not in git)
