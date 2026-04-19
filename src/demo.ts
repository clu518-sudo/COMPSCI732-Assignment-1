import path from "node:path";
import { fileURLToPath } from "node:url";

import { config as loadEnv } from "dotenv";
import { StateGraph, START, END, Command } from "@langchain/langgraph";
import { ChatOpenAI } from "@langchain/openai";
import z from "zod";

// Load `.env` from the project root so `npx tsx demo.ts` from `src/` still finds keys.
const __dirname = path.dirname(fileURLToPath(import.meta.url));
loadEnv({ path: path.resolve(__dirname, "..", ".env") });

// Uses ChatOpenAI against an OpenAI-compatible API (default: Alibaba DashScope for Qwen).
// Point OPENAI_BASE_URL, DASHSCOPE_API_KEY, and MODEL at any compatible provider if you switch hosts.
const apiKey = process.env.DASHSCOPE_API_KEY ?? process.env.OPENAI_API_KEY;

if (!apiKey) {
  throw new Error(
    "Missing API key. Set DASHSCOPE_API_KEY (recommended for DashScope) or OPENAI_API_KEY in .env.",
  );
}

const llm = new ChatOpenAI({
  model: process.env.MODEL ?? "qwen2.5-vl-72b-instruct",
  apiKey,
  configuration: {
    baseURL:
      process.env.OPENAI_BASE_URL ??
      "https://dashscope-intl.aliyuncs.com/compatible-mode/v1",
  },
});

const EmailClassificationSchema = z.object({
  category: z.enum(["important", "low_priority"]),
  reason: z.string(),
});

const EmailStateDefinition = z.object({
  sender: z.string(),
  subject: z.string(),
  body: z.string(),
  classification: EmailClassificationSchema.optional(),
  reply: z.string().optional(),
});

type EmailState = z.infer<typeof EmailStateDefinition>;

function readEmail(state: EmailState): Partial<EmailState> {
  console.log("\n=== Step 1: Read Email ===");
  console.log(`From: ${state.sender}`);
  console.log(`Subject: ${state.subject}`);
  console.log(`Body: ${state.body}`);
  return {};
}

async function classifyEmail(state: EmailState) {
  console.log("\n=== Step 2: Classify Email ===");

  const structuredLlm = llm.withStructuredOutput(EmailClassificationSchema);

  const prompt = `
You are classifying customer emails.

Rules:
- Return "important" if the email contains a bug report, urgent issue, billing problem, or a direct support request.
- Return "low_priority" if the email is casual feedback, a thank-you message, or a non-urgent idea.

Email subject: ${state.subject}
Email body: ${state.body}
`;

  const classification = await structuredLlm.invoke(prompt);
  console.log("Classification:", classification);

  return { classification };
}

function routeEmail(state: EmailState): Command {
  console.log("\n=== Step 3: Route Workflow ===");

  const category = state.classification?.category;
  console.log("Routing decision:", category);

  if (category === "important") {
    return new Command({ goto: "draftReply" });
  }

  return new Command({ goto: "endLowPriority" });
}

async function draftReply(state: EmailState): Promise<Partial<EmailState>> {
  console.log("\n=== Step 4: Draft Reply ===");

  const prompt = `
Write a short professional support reply to this email.

From: ${state.sender}
Subject: ${state.subject}
Body: ${state.body}

Requirements:
- Be polite
- Be brief
- Acknowledge the issue
- Tell the sender the team will follow up if needed
`;

  const result = await llm.invoke(prompt);
  const reply = String(result.content);

  console.log("Draft reply created.");
  return { reply };
}

function endLowPriority(state: EmailState): Partial<EmailState> {
  console.log("\n=== Step 4: End Low Priority Path ===");
  console.log("No reply generated because this email is low priority.");
  return {};
}

const graph = new StateGraph(EmailStateDefinition)
  // create nodes
  .addNode("readEmail", readEmail)
  .addNode("classifyEmail", classifyEmail)
  .addNode("routeEmail", routeEmail, {
    ends: ["draftReply", "endLowPriority"],
  })
  .addNode("draftReply", draftReply)
  .addNode("endLowPriority", endLowPriority)
  // conect nodes
  .addEdge(START, "readEmail")
  .addEdge("readEmail", "classifyEmail")
  .addEdge("classifyEmail", "routeEmail")
  .addEdge("draftReply", END)
  .addEdge("endLowPriority", END)
  .compile();

async function main() {
  const importantEmail: EmailState = {
    sender: "customer@example.com",
    subject: "Billing issue with my subscription",
    body: "Hi, I was charged twice this month. Can someone help me fix this?",
  };

  const lowPriorityEmail: EmailState = {
    sender: "reader@example.com",
    subject: "Nice product idea",
    body: "Hi team, I just wanted to say I like the product and maybe dark mode would be cool someday.",
  };

  console.log("\n================ IMPORTANT EMAIL RUN ================");
  const result1 = await graph.invoke(importantEmail);
  console.log("\nFinal state:", result1);

  console.log("\n================ LOW PRIORITY EMAIL RUN ================");
  const result2 = await graph.invoke(lowPriorityEmail);
  console.log("\nFinal state:", result2);
}

main().catch((error) => {
  console.error("Application error:", error);
});
