import assert from "node:assert/strict";
import { describe, it } from "vitest";
import { NotFoundError, VertraClient } from "../src/index.js";
import type { APIApplicationStatus, APIResourceMove } from "../src/index.js";
import { type CapturedCall, FAKE_KEY } from "./helpers.js";

function fake(status: number, json: unknown): { client: VertraClient; calls: CapturedCall[] } {
	const calls: CapturedCall[] = [];
	const fetchImpl = async (input: string | URL | Request, init: RequestInit = {}): Promise<Response> => {
		calls.push({ method: init.method ?? "GET", url: new URL(String(input)), init });
		return new Response(JSON.stringify(json), { status, headers: { "content-type": "application/json" } });
	};
	return { client: new VertraClient({ apiKey: FAKE_KEY, fetch: fetchImpl as typeof fetch }), calls };
}

const move = { id: "m-1", resource_id: "r-1", resource_type: "app", origin: "user", from_region: "ny", to_region: "sp", status: "running" };

describe("moves", () => {
	for (const [name, pick] of [
		["apps", (c: VertraClient) => c.apps.moves],
		["databases", (c: VertraClient) => c.databases.moves],
	] as const) {
		it(`${name}.moves.list sends limit and workspace_id`, async () => {
			const { client, calls } = fake(200, { response: [move] });
			const moves = await pick(client).list("r-1", { limit: 3, workspaceId: "ws-1" });
			assert.equal(moves.length, 1);
			assert.equal(calls[0]?.method, "GET");
			assert.equal(calls[0]?.url.pathname, `/v1/${name}/r-1/moves`);
			assert.equal(calls[0]?.url.searchParams.get("limit"), "3");
			assert.equal(calls[0]?.url.searchParams.get("workspace_id"), "ws-1");
		});

		it(`${name}.moves.list without options sends no query`, async () => {
			const { client, calls } = fake(200, { response: [] });
			assert.deepEqual(await pick(client).list("r-1"), []);
			assert.equal(calls[0]?.url.search, "");
		});

		it(`${name}.moves.get reads one move by id`, async () => {
			const { client, calls } = fake(200, { response: move });
			const result: APIResourceMove = await pick(client).get("r-1", "m-1");
			assert.equal(result.id, "m-1");
			assert.equal(calls[0]?.url.pathname, `/v1/${name}/r-1/moves/m-1`);
		});

		it(`${name}.moves.get turns MOVE_NOT_FOUND into NotFoundError`, async () => {
			const { client } = fake(404, { code: "MOVE_NOT_FOUND" });
			await assert.rejects(pick(client).get("r-1", "m-9"), (error: unknown) => error instanceof NotFoundError && error.code === "MOVE_NOT_FOUND");
		});
	}

	it("status carries move_job_id next to restore_job_id", async () => {
		const { client } = fake(200, { response: { id: "app-1", move_job_id: "m-1", restore_job_id: null } });
		const status: APIApplicationStatus = await client.apps.status("app-1");
		assert.equal(status.move_job_id, "m-1");
		assert.equal(status.restore_job_id, null);
	});
});
