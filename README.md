# LangGraph Email Workflow Demo

## Topic

Building a Simple AI Email Workflow with LangGraph

## Overview

This project is a small TypeScript demo showing how LangGraph can be used to build an AI workflow.

The workflow processes an email in four steps:

1. Read the email
2. Classify it as important or low priority
3. Route the workflow based on that classification
4. Draft a reply only for important emails

This demo focuses on the core LangGraph ideas:

- State
- Nodes
- Edges
- Conditional routing

## Why LangGraph?

In a normal Node.js program, workflow logic is often implemented with nested `if` statements and manual orchestration.
LangGraph provides a graph-based approach where each step is a node and the transitions between steps are explicit.
This makes the workflow easier to understand, extend, and debug.

## Requirements

- Node.js 20+
- A [DashScope](https://help.aliyun.com/zh/model-studio/developer-reference/activate-dashscope-and-create-an-api-key) API key for Qwen (`DASHSCOPE_API_KEY`), or any OpenAI-compatible server (set `OPENAI_BASE_URL` and `DASHSCOPE_API_KEY` / key as required by that server)

## LLM API key

https://www.alibabacloud.com/en?_p_lc=1

## Setup

### Install Node.js and npm

Install [Node.js 20 or newer](https://nodejs.org/) (the Windows and macOS installers include **npm**). Verify the tools are on your `PATH`:

```bash
node -v
npm -v
```

### Install project dependencies

From the project folder, run either:

```bash
npm install
```

or, if you use pnpm:

```bash
pnpm install
```

### Environment variables

Copy `example.env` to `.env` and fill in your API keys. For Qwen via DashScope, set `DASHSCOPE_API_KEY` (and optional `MODEL` / `OPENAI_BASE_URL` as needed).

### LangSmith (tracing)

LangSmith runs in the cloud; you do not start a local LangSmith server for this demo.

1. Create an account and open **[LangSmith](https://smith.langchain.com/)**.
2. Create an API key under your account settings.

![LangSmith Home](./pictures/langSmith_1.png)
![LangSmith API Keys](./pictures/langSmith_2.png)

3. In `.env`, set `LANGSMITH_API_KEY`, and keep `LANGSMITH_TRACING=true` and `LANGSMITH_PROJECT` (or choose your own project name).
4. Run the demo (see below). Traces for each run appear under that project in the LangSmith UI.

### Run the demo

```bash
npm run dev
```

With pnpm:

```bash
pnpm dev
```

Or run the file directly with `tsx` (without using npm scripts):

```bash
npx tsx src/demo.ts
```
