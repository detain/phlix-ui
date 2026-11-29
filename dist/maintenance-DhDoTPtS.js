import { n as e } from "./boundaries-CZBvgENa.js";
import { O as t } from "./client-CYiLOVY3.js";
// src/api/admin/maintenance.ts
var n = [
	"storage-snapshot",
	"reap-scan-jobs",
	"reap-transcode-jobs",
	"cleanup-orphaned-stats",
	"dedupe-paths"
], r = {
	tasks: "/api/v1/admin/maintenance/tasks",
	jobs: "/api/v1/admin/maintenance/jobs",
	storageSnapshot: "/api/v1/admin/maintenance/storage-snapshot",
	reapScanJobs: "/api/v1/admin/maintenance/reap-scan-jobs",
	reapTranscodeJobs: "/api/v1/admin/maintenance/reap-transcode-jobs",
	cleanupOrphanedStats: "/api/v1/admin/maintenance/cleanup-orphaned-stats",
	dedupePaths: "/api/v1/admin/maintenance/dedupe-paths"
};
function i(t) {
	if (!e(t)) return null;
	let n = t.id, r = t.task, i = t.status;
	return typeof n != "string" || n === "" || typeof r != "string" || typeof i != "string" ? null : {
		id: n,
		task: r,
		status: i,
		params: e(t.params) ? t.params : {},
		result: e(t.result) ? t.result : null,
		error: typeof t.error == "string" ? t.error : null,
		requested_by: typeof t.requested_by == "string" ? t.requested_by : null,
		queued_at: typeof t.queued_at == "string" ? t.queued_at : null,
		started_at: typeof t.started_at == "string" ? t.started_at : null,
		completed_at: typeof t.completed_at == "string" ? t.completed_at : null
	};
}
function a(t, n) {
	let r = e(t) ? t : {}, a = e(r.data) ? r.data : {};
	return {
		task: typeof r.task == "string" && r.task !== "" ? r.task : n,
		created: r.created === !0,
		job: i(a.job)
	};
}
var o = class {
	constructor(e) {
		t(this, "client", void 0), this.client = e;
	}
	async listTasks(e) {
		let t = await this.client.get(r.tasks, void 0, e);
		return Array.isArray(t?.data) ? t.data : [];
	}
	async listJobs(e = {}, t) {
		let n = {};
		typeof e.limit == "number" && (n.limit = String(e.limit)), e.task && (n.task = e.task);
		let a = await this.client.get(r.jobs, Object.keys(n).length > 0 ? n : void 0, t);
		return (Array.isArray(a?.data) ? a.data : []).map(i).filter((e) => e !== null);
	}
	async getJob(t, n) {
		let a = await this.client.get(`${r.jobs}/${encodeURIComponent(t)}`, void 0, n);
		return i(e(a) ? a.data : null);
	}
	async storageSnapshot() {
		return a(await this.client.post(r.storageSnapshot, {}), "storage-snapshot");
	}
	async dedupePaths(e = {}) {
		let t = { apply: e.apply === !0 };
		return typeof e.batch_size == "number" && (t.batch_size = e.batch_size), a(await this.client.post(r.dedupePaths, t), "dedupe-paths");
	}
	async reapScanJobs(e = {}) {
		let t = await this.client.post(r.reapScanJobs, e), n = t?.data;
		return {
			task: t?.task ?? "reap-scan-jobs",
			data: {
				reaped: Number(n?.reaped ?? 0),
				older_than_seconds: Number(n?.older_than_seconds ?? 0),
				requested_older_than_seconds: Number(n?.requested_older_than_seconds ?? 0),
				floor_applied: n?.floor_applied === !0
			}
		};
	}
	async reapTranscodeJobs(e = {}) {
		let t = await this.client.post(r.reapTranscodeJobs, e), n = t?.data;
		return {
			task: t?.task ?? "reap-transcode-jobs",
			data: {
				reaped: Number(n?.reaped ?? 0),
				older_than_seconds: Number(n?.older_than_seconds ?? 0)
			}
		};
	}
	async cleanupOrphanedStats(t = {}) {
		let n = await this.client.post(r.cleanupOrphanedStats, t), i = n?.data, a = i?.deleted;
		return {
			task: n?.task ?? "cleanup-orphaned-stats",
			data: {
				deleted: e(a) ? a : {},
				total: Number(i?.total ?? 0),
				limit: Number(i?.limit ?? 0),
				truncated: i?.truncated === !0
			}
		};
	}
};
export { r as n, n as r, o as t };

//# sourceMappingURL=maintenance-DhDoTPtS.js.map