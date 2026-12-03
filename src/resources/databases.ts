import type { VertraClient } from "../client.js";
import { deferredPathSegment } from "../client.js";
import type {
	APIDatabase,
	APIDatabaseCertificate,
	APIDatabaseCertificateReset,
	APIDatabaseMetrics,
	APIDatabaseOperationResponse,
	APIDatabasePasswordReset,
	APIDatabaseStatus,
	APIDatabaseStatusShort,
	APIDatabaseVersions,
	APIResourceMove,
	DatabaseCreated,
	DatabaseType,
	ListMovesOptions,
	RequestOptions,
} from "../types.js";

export interface CreateDatabaseBody {
	name: string;
	description?: string | null;
	type?: DatabaseType;
	ram: number;
	workspace_id?: string;
	snapshot_id?: string;
	/** Engine major line (see `databases.versions()`); omitted, the recommended one is used. With `snapshot_id` leave it out to keep the snapshot's line; an older one fails with `SNAPSHOT_VERSION_NEWER`. Invalid values fail with `INVALID_DATABASE_VERSION`. */
	version?: string;
}

/**
 * `databases.*` — one method per route under the `databases:*` scopes.
 * @see https://docs.vertracloud.app/api-reference
 */
export class DatabasesResource {
	constructor(private readonly client: VertraClient) {}

	/** `GET /v1/databases/status` — scope `databases:read`. @see https://docs.vertracloud.app/api-reference/endpoint/databases/allstatus */
	statusAll(options?: RequestOptions): Promise<APIDatabaseStatusShort[]> {
		return this.client.request({ method: "GET", path: "/v1/databases/status", query: { workspace_id: options?.workspaceId }, signal: options?.signal, timeoutMs: options?.timeoutMs });
	}

	/** `GET /v1/databases/versions` — scope `databases:read`. Catalog keyed by engine `type`: `recommended` and `available` lines for new databases. @see https://docs.vertracloud.app/api-reference/endpoint/databases/versions */
	versions(options?: RequestOptions): Promise<APIDatabaseVersions> {
		return this.client.request({ method: "GET", path: "/v1/databases/versions", signal: options?.signal, timeoutMs: options?.timeoutMs });
	}

	/** `GET /v1/databases/:id` — scope `databases:read`. @see https://docs.vertracloud.app/api-reference/endpoint/databases/get */
	get(id: string, options?: RequestOptions): Promise<APIDatabase> {
		return this.client.request({ method: "GET", path: `/v1/databases/${deferredPathSegment(id)}`, query: { workspace_id: options?.workspaceId }, signal: options?.signal, timeoutMs: options?.timeoutMs });
	}

	/** `GET /v1/databases/:id/status` — scope `databases:read`. @see https://docs.vertracloud.app/api-reference/endpoint/databases/status */
	status(id: string, options?: RequestOptions): Promise<APIDatabaseStatus> {
		return this.client.request({ method: "GET", path: `/v1/databases/${deferredPathSegment(id)}/status`, query: { workspace_id: options?.workspaceId }, signal: options?.signal, timeoutMs: options?.timeoutMs });
	}

	/** `GET /v1/databases/:id/metrics` — scope `databases:read`. @see https://docs.vertracloud.app/api-reference/endpoint/databases/metrics */
	metrics(id: string, options?: RequestOptions): Promise<APIDatabaseMetrics[]> {
		return this.client.request({ method: "GET", path: `/v1/databases/${deferredPathSegment(id)}/metrics`, query: { workspace_id: options?.workspaceId }, signal: options?.signal, timeoutMs: options?.timeoutMs });
	}

	/**
	 * `POST /v1/databases` — scope `databases:write`. With `snapshot_id` the answer is `202` and carries `restore_job_id`: the database exists and accepts
	 * connections, and the data comes back in the background; follow the job with `client.snapshotJobs.wait(db.id, db.restore_job_id)`.
	 * If the restore fails the database is **kept** (empty or with what was written meanwhile), so check the job's `status` and `reason`.
	 * Can fail with `400 SNAPSHOT_EXCEEDS_STORAGE` (`snapshotExceedsStorage(error)`, `requiredRamMb` says the size that fits).
	 * `password` comes only in this response; afterwards only `credentials.password.reset` gives a new one.
	 * @see https://docs.vertracloud.app/api-reference/endpoint/databases/create
	 */
	create(body: CreateDatabaseBody, options?: RequestOptions): Promise<DatabaseCreated> {
		return this.client.request({ method: "POST", path: "/v1/databases", body, signal: options?.signal, timeoutMs: options?.timeoutMs });
	}

	/** `PUT /v1/databases/:id` — scope `databases:write`. @see https://docs.vertracloud.app/api-reference/endpoint/databases/update */
	update(id: string, body: { name?: string; description?: string | null; ram?: number }, options?: RequestOptions): Promise<APIDatabase> {
		return this.client.request({ method: "PUT", path: `/v1/databases/${deferredPathSegment(id)}`, query: { workspace_id: options?.workspaceId }, body, signal: options?.signal, timeoutMs: options?.timeoutMs });
	}

	/** `POST /v1/databases/:id/start` — scope `databases:write`. @see https://docs.vertracloud.app/api-reference/endpoint/databases/start */
	start(id: string, options?: RequestOptions): Promise<APIDatabaseOperationResponse> {
		return this.client.request({ method: "POST", path: `/v1/databases/${deferredPathSegment(id)}/start`, query: { workspace_id: options?.workspaceId }, signal: options?.signal, timeoutMs: options?.timeoutMs });
	}

	/** `POST /v1/databases/:id/stop` — scope `databases:write`. @see https://docs.vertracloud.app/api-reference/endpoint/databases/stop */
	stop(id: string, options?: RequestOptions): Promise<APIDatabaseOperationResponse> {
		return this.client.request({ method: "POST", path: `/v1/databases/${deferredPathSegment(id)}/stop`, query: { workspace_id: options?.workspaceId }, signal: options?.signal, timeoutMs: options?.timeoutMs });
	}

	/**
	 * `POST /v1/databases/:id/reset` — scope `databases:delete`. Resets the database right away. It is permanent: take a snapshot first
	 * (`snapshots.create`) if you may need the data again. Resolves with `{ status: "success" }`.
	 * @see https://docs.vertracloud.app/api-reference/endpoint/databases/reset
	 */
	reset(id: string, options?: RequestOptions): Promise<APIDatabaseOperationResponse> {
		return this.client.request({ method: "POST", path: `/v1/databases/${deferredPathSegment(id)}/reset`, query: { workspace_id: options?.workspaceId }, signal: options?.signal, timeoutMs: options?.timeoutMs });
	}

	/**
	 * `DELETE /v1/databases/:id` — scope `databases:delete`. Deletes the database right away. It is permanent: take a snapshot first
	 * (`snapshots.create`) if you may need the data again. Resolves with the id of the database.
	 * @see https://docs.vertracloud.app/api-reference/endpoint/databases/delete
	 */
	delete(id: string, options?: RequestOptions): Promise<string> {
		return this.client.request({ method: "DELETE", path: `/v1/databases/${deferredPathSegment(id)}`, query: { workspace_id: options?.workspaceId }, signal: options?.signal, timeoutMs: options?.timeoutMs });
	}

	/** Region moves of the database: read-only. Starting or canceling a move is done from the dashboard only. */
	readonly moves = {
		/** `GET /v1/databases/:id/moves` — scope `databases:read`. Most recent first; `limit` from 1 to 20, default 5 (outside that range `400 VALIDATION_ERROR`). */
		list: (id: string, options?: ListMovesOptions): Promise<APIResourceMove[]> => this.client.request({ method: "GET", path: `/v1/databases/${deferredPathSegment(id)}/moves`, query: { limit: options?.limit, workspace_id: options?.workspaceId }, signal: options?.signal, timeoutMs: options?.timeoutMs }),

		/** `GET /v1/databases/:id/moves/:move_id` — scope `databases:read`. `progress` is set while `running`; a move of another resource is `404 MOVE_NOT_FOUND`. */
		get: (id: string, moveId: string, options?: RequestOptions): Promise<APIResourceMove> =>
			this.client.request({ method: "GET", path: `/v1/databases/${deferredPathSegment(id)}/moves/${deferredPathSegment(moveId)}`, query: { workspace_id: options?.workspaceId }, signal: options?.signal, timeoutMs: options?.timeoutMs }),
	};

	readonly credentials = {
		certificate: {
			/**
			 * `GET /v1/databases/:id/credentials/certificate` — scope `databases:credentials`.
			 * @see https://docs.vertracloud.app/api-reference/endpoint/databases/credentials/get
			 */
			get: (id: string, options?: RequestOptions): Promise<APIDatabaseCertificate> => this.client.request({ method: "GET", path: `/v1/databases/${deferredPathSegment(id)}/credentials/certificate`, query: { workspace_id: options?.workspaceId }, signal: options?.signal, timeoutMs: options?.timeoutMs }),

			/** `POST /v1/databases/:id/credentials/certificate/reset` — scope `databases:credentials`. Returns the new certificate and which applications of connected stacks must restart to read it (`restart_required`, `apps_to_restart`). `host` is the address the new certificate is issued for, and `client_variables_with_old_host` lists the app variables that still hold the old one (empty when the address does not change). On a database with `legacy_host: true` the new certificate moves the database to the current address, which is done only from the dashboard: with an API key this call rejects with 403 `WEBSITE_ONLY`. @see https://docs.vertracloud.app/api-reference/endpoint/databases/credentials/reset */
			reset: (id: string, options?: RequestOptions): Promise<APIDatabaseCertificateReset> => this.client.request({ method: "POST", path: `/v1/databases/${deferredPathSegment(id)}/credentials/certificate/reset`, query: { workspace_id: options?.workspaceId }, signal: options?.signal, timeoutMs: options?.timeoutMs }),
		},

		password: {
			/** `POST /v1/databases/:id/credentials/reset` — scope `databases:credentials`. Also says which applications of connected stacks must restart to read the new password (`restart_required`, `apps_to_restart`). @see https://docs.vertracloud.app/api-reference/endpoint/databases/credentials/resetpassword */
			reset: (id: string, options?: RequestOptions): Promise<APIDatabasePasswordReset> => this.client.request({ method: "POST", path: `/v1/databases/${deferredPathSegment(id)}/credentials/reset`, query: { workspace_id: options?.workspaceId }, signal: options?.signal, timeoutMs: options?.timeoutMs }),
		},
	};
}
