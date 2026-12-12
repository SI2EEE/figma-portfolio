import { McpServer } from "@modelcontextprotocol/server";
import { StdioServerTransport } from "@modelcontextprotocol/server/stdio";
import { google } from "googleapis";
import * as z from "zod/v4";

// ============================================================
// 1. Google 인증
// ============================================================

if (!process.env.GOOGLE_APPLICATION_CREDENTIALS) {
  console.error(
    "GOOGLE_APPLICATION_CREDENTIALS 환경변수가 설정되지 않았습니다.",
  );
}

const auth = new google.auth.GoogleAuth({
  scopes: [
    "https://www.googleapis.com/auth/tagmanager.readonly",
    "https://www.googleapis.com/auth/tagmanager.edit.containers",
  ],
});

// ============================================================
// 2. Google Tag Manager API v2
// ============================================================

const tagmanager = google.tagmanager({
  version: "v2",
  auth,
});

// ============================================================
// 3. MCP Server
// ============================================================

const server = new McpServer({
  name: "google-gtm-mcp",
  version: "2.0.0",
});

// ============================================================
// 공통 Helper
// ============================================================

function workspacePath(accountId, containerId, workspaceId) {
  return (
    `accounts/${accountId}` +
    `/containers/${containerId}` +
    `/workspaces/${workspaceId}`
  );
}

function success(data) {
  return {
    content: [
      {
        type: "text",
        text: JSON.stringify(data, null, 2),
      },
    ],
  };
}

function failure(error) {
  console.error(error);

  return {
    isError: true,
    content: [
      {
        type: "text",
        text:
          error?.response?.data?.error?.message ??
          error?.message ??
          String(error),
      },
    ],
  };
}

// ============================================================
// 공통 Schema
// ============================================================

const workspaceSchema = {
  accountId: z.string().describe("Google Tag Manager Account ID"),

  containerId: z.string().describe("Google Tag Manager Container ID"),

  workspaceId: z.string().describe("Google Tag Manager Workspace ID"),
};

// ============================================================
// TOOL 1
// GTM Account 목록 조회
// ============================================================

server.registerTool(
  "gtm_list_accounts",

  {
    description: "접근 가능한 Google Tag Manager 계정 목록을 조회합니다.",

    inputSchema: z.object({}),
  },

  async () => {
    try {
      const response = await tagmanager.accounts.list();

      return success(response.data.account ?? []);
    } catch (error) {
      return failure(error);
    }
  },
);

// ============================================================
// TOOL 2
// Container 목록 조회
// ============================================================

server.registerTool(
  "gtm_list_containers",

  {
    description: "특정 GTM Account에 존재하는 Container 목록을 조회합니다.",

    inputSchema: z.object({
      accountId: workspaceSchema.accountId,
    }),
  },

  async ({ accountId }) => {
    try {
      const response = await tagmanager.accounts.containers.list({
        parent: `accounts/${accountId}`,
      });

      return success(response.data.container ?? []);
    } catch (error) {
      return failure(error);
    }
  },
);

// ============================================================
// TOOL 3
// Workspace 목록 조회
// ============================================================

server.registerTool(
  "gtm_list_workspaces",

  {
    description: "특정 GTM Container의 Workspace 목록을 조회합니다.",

    inputSchema: z.object({
      accountId: workspaceSchema.accountId,

      containerId: workspaceSchema.containerId,
    }),
  },

  async ({ accountId, containerId }) => {
    try {
      const response = await tagmanager.accounts.containers.workspaces.list({
        parent: `accounts/${accountId}` + `/containers/${containerId}`,
      });

      return success(response.data.workspace ?? []);
    } catch (error) {
      return failure(error);
    }
  },
);

// ============================================================
// TOOL 4
// Tag 목록 조회
// ============================================================

server.registerTool(
  "gtm_list_tags",

  {
    description: "특정 GTM Workspace의 모든 Tag를 조회합니다.",

    inputSchema: z.object(workspaceSchema),
  },

  async ({ accountId, containerId, workspaceId }) => {
    try {
      const parent = workspacePath(accountId, containerId, workspaceId);

      const response =
        await tagmanager.accounts.containers.workspaces.tags.list({
          parent,
        });

      return success(response.data.tag ?? []);
    } catch (error) {
      return failure(error);
    }
  },
);

// ============================================================
// TOOL 5
// Trigger 목록 조회
// ============================================================

server.registerTool(
  "gtm_list_triggers",

  {
    description: "특정 GTM Workspace의 모든 Trigger를 조회합니다.",

    inputSchema: z.object(workspaceSchema),
  },

  async ({ accountId, containerId, workspaceId }) => {
    try {
      const parent = workspacePath(accountId, containerId, workspaceId);

      const response =
        await tagmanager.accounts.containers.workspaces.triggers.list({
          parent,
        });

      return success(response.data.trigger ?? []);
    } catch (error) {
      return failure(error);
    }
  },
);

// ============================================================
// TOOL 6
// Variable 목록 조회
// ============================================================

server.registerTool(
  "gtm_list_variables",

  {
    description: "특정 GTM Workspace의 모든 Variable을 조회합니다.",

    inputSchema: z.object(workspaceSchema),
  },

  async ({ accountId, containerId, workspaceId }) => {
    try {
      const parent = workspacePath(accountId, containerId, workspaceId);

      const response =
        await tagmanager.accounts.containers.workspaces.variables.list({
          parent,
        });

      return success(response.data.variable ?? []);
    } catch (error) {
      return failure(error);
    }
  },
);

// ============================================================
// TOOL 7
// Tag 생성
// ============================================================

server.registerTool(
  "gtm_create_tag",

  {
    description:
      "GTM Workspace에 새로운 Tag를 생성합니다. " +
      "tagBody에는 GTM Tag API 형식의 JSON 객체를 전달합니다.",

    inputSchema: z.object({
      ...workspaceSchema,

      tagBody: z
        .record(z.string(), z.any())
        .describe("생성할 GTM Tag JSON 객체"),
    }),
  },

  async ({ accountId, containerId, workspaceId, tagBody }) => {
    try {
      const parent = workspacePath(accountId, containerId, workspaceId);

      const response =
        await tagmanager.accounts.containers.workspaces.tags.create({
          parent,

          requestBody: tagBody,
        });

      return success({
        message: "Tag가 생성되었습니다.",

        tag: response.data,
      });
    } catch (error) {
      return failure(error);
    }
  },
);

// ============================================================
// TOOL 8
// Tag 수정
// ============================================================

server.registerTool(
  "gtm_update_tag",

  {
    description: "기존 GTM Tag를 수정합니다.",

    inputSchema: z.object({
      ...workspaceSchema,

      tagId: z.string().describe("수정할 GTM Tag ID"),

      tagBody: z
        .record(z.string(), z.any())
        .describe("수정할 Tag 전체 JSON 객체"),

      fingerprint: z
        .string()
        .optional()
        .describe("동시 수정 충돌 방지를 위한 기존 Tag fingerprint"),
    }),
  },

  async ({
    accountId,
    containerId,
    workspaceId,
    tagId,
    tagBody,
    fingerprint,
  }) => {
    try {
      const path =
        workspacePath(accountId, containerId, workspaceId) + `/tags/${tagId}`;

      const response =
        await tagmanager.accounts.containers.workspaces.tags.update({
          path,

          fingerprint,

          requestBody: tagBody,
        });

      return success({
        message: "Tag가 수정되었습니다.",

        tag: response.data,
      });
    } catch (error) {
      return failure(error);
    }
  },
);

// ============================================================
// TOOL 9
// Trigger 생성
// ============================================================

server.registerTool(
  "gtm_create_trigger",

  {
    description: "GTM Workspace에 새로운 Trigger를 생성합니다.",

    inputSchema: z.object({
      ...workspaceSchema,

      triggerBody: z
        .record(z.string(), z.any())
        .describe("생성할 GTM Trigger JSON 객체"),
    }),
  },

  async ({ accountId, containerId, workspaceId, triggerBody }) => {
    try {
      const parent = workspacePath(accountId, containerId, workspaceId);

      const response =
        await tagmanager.accounts.containers.workspaces.triggers.create({
          parent,

          requestBody: triggerBody,
        });

      return success({
        message: "Trigger가 생성되었습니다.",

        trigger: response.data,
      });
    } catch (error) {
      return failure(error);
    }
  },
);

// ============================================================
// TOOL 10
// Trigger 수정
// ============================================================

server.registerTool(
  "gtm_update_trigger",

  {
    description: "기존 GTM Trigger를 수정합니다.",

    inputSchema: z.object({
      ...workspaceSchema,

      triggerId: z.string().describe("수정할 GTM Trigger ID"),

      triggerBody: z
        .record(z.string(), z.any())
        .describe("수정할 Trigger 전체 JSON 객체"),

      fingerprint: z.string().optional().describe("기존 Trigger fingerprint"),
    }),
  },

  async ({
    accountId,
    containerId,
    workspaceId,
    triggerId,
    triggerBody,
    fingerprint,
  }) => {
    try {
      const path =
        workspacePath(accountId, containerId, workspaceId) +
        `/triggers/${triggerId}`;

      const response =
        await tagmanager.accounts.containers.workspaces.triggers.update({
          path,

          fingerprint,

          requestBody: triggerBody,
        });

      return success({
        message: "Trigger가 수정되었습니다.",

        trigger: response.data,
      });
    } catch (error) {
      return failure(error);
    }
  },
);

// ============================================================
// TOOL 11
// Variable 생성
// ============================================================

server.registerTool(
  "gtm_create_variable",

  {
    description: "GTM Workspace에 새로운 User Defined Variable을 생성합니다.",

    inputSchema: z.object({
      ...workspaceSchema,

      variableBody: z
        .record(z.string(), z.any())
        .describe("생성할 GTM Variable JSON 객체"),
    }),
  },

  async ({ accountId, containerId, workspaceId, variableBody }) => {
    try {
      const parent = workspacePath(accountId, containerId, workspaceId);

      const response =
        await tagmanager.accounts.containers.workspaces.variables.create({
          parent,

          requestBody: variableBody,
        });

      return success({
        message: "Variable이 생성되었습니다.",

        variable: response.data,
      });
    } catch (error) {
      return failure(error);
    }
  },
);

// ============================================================
// TOOL 12
// Variable 수정
// ============================================================

server.registerTool(
  "gtm_update_variable",

  {
    description: "기존 GTM User Defined Variable을 수정합니다.",

    inputSchema: z.object({
      ...workspaceSchema,

      variableId: z.string().describe("수정할 GTM Variable ID"),

      variableBody: z
        .record(z.string(), z.any())
        .describe("수정할 Variable 전체 JSON 객체"),

      fingerprint: z.string().optional().describe("기존 Variable fingerprint"),
    }),
  },

  async ({
    accountId,
    containerId,
    workspaceId,
    variableId,
    variableBody,
    fingerprint,
  }) => {
    try {
      const path =
        workspacePath(accountId, containerId, workspaceId) +
        `/variables/${variableId}`;

      const response =
        await tagmanager.accounts.containers.workspaces.variables.update({
          path,

          fingerprint,

          requestBody: variableBody,
        });

      return success({
        message: "Variable이 수정되었습니다.",

        variable: response.data,
      });
    } catch (error) {
      return failure(error);
    }
  },
);

// ============================================================
// MCP Server 실행
// ============================================================

async function main() {
  const transport = new StdioServerTransport();

  await server.connect(transport);

  console.error("Google GTM MCP Server v2 started");

  console.error("12 tools enabled");
}

main().catch((error) => {
  console.error("MCP Server 시작 실패:", error);

  process.exit(1);
});
