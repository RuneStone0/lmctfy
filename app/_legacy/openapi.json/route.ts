import { NextResponse } from "next/server";
import { z } from "zod";
import { ApiErrorSchema, CreateShareInput, CreateShareResponse, ShareSchema, ProviderIdSchema } from "@/src/lib/schemas";
import { ProviderSchema } from "@/src/lib/providers";

export const dynamic = "force-dynamic";

function json(schema: z.ZodType) {
  return z.toJSONSchema(schema, { io: "output", unrepresentable: "any" });
}

const doc = {
  openapi: "3.1.0",
  info: {
    title: "LMCTFY API",
    version: "1.0.0",
    description:
      "Create and read LMCTFY links. A link is a stored question plus the provider it should be typed into, and optionally the answer that provider gave.",
  },
  servers: [{ url: "/" }],
  paths: {
    "/api/v1/providers": {
      get: {
        operationId: "listProviders",
        summary: "List the AI providers a link can target",
        responses: {
          "200": {
            description: "Providers",
            content: {
              "application/json": {
                schema: json(
                  z.object({ providers: z.array(ProviderSchema), live: z.object({ available: z.boolean(), vendors: z.array(z.string()) }) }),
                ),
              },
            },
          },
        },
      },
    },
    "/api/v1/shares": {
      post: {
        operationId: "createShare",
        summary: "Create a link",
        description:
          "mode=demo stores the question only. mode=live asks the selected provider once and stores the answer, so viewers cost nothing. If no key is configured or the model fails, the link is created in demo mode and a notice is returned.",
        requestBody: { required: true, content: { "application/json": { schema: json(CreateShareInput) } } },
        responses: {
          "201": {
            description: "Created",
            content: { "application/json": { schema: json(CreateShareResponse) } },
          },
          "422": { description: "Invalid input", content: { "application/json": { schema: json(ApiErrorSchema) } } },
          "429": { description: "Rate limited", content: { "application/json": { schema: json(ApiErrorSchema) } } },
        },
      },
    },
    "/api/v1/shares/{slug}": {
      get: {
        operationId: "getShare",
        summary: "Read a link",
        parameters: [{ name: "slug", in: "path", required: true, schema: { type: "string", pattern: "^[23456789abcdefghjkmnpqrstuvwxyz]{4,16}$" } }],
        responses: {
          "200": { description: "The share", content: { "application/json": { schema: json(z.object({ share: ShareSchema })) } } },
          "404": { description: "Not found", content: { "application/json": { schema: json(ApiErrorSchema) } } },
        },
      },
    },
  },
  components: {
    schemas: {
      ProviderId: json(ProviderIdSchema),
      Share: json(ShareSchema),
    },
  },
};

export function GET() {
  return NextResponse.json(doc, { headers: { "cache-control": "public, max-age=300" } });
}
