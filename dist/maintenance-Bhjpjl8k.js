import { n as e } from "./boundaries-zt7MVFMe.js";
import { L as t } from "./client-QmEItb09.js";
// src/api/admin/maintenance.ts
var n = [
	"storage-snapshot",
	"reap-scan-jobs",
	"reap-transcode-jobs",
	"cleanup-orphaned-stats",
	"dedupe-paths"
], r = {
	queued: !0,
	running: !0,
	completed: !0,
	failed: !0
}, i = {
	tasks: "/api/v1/admin/maintenance/tasks",
	jobs: "/api/v1/admin/maintenance/jobs",
	storageSnapshot: "/api/v1/admin/maintenance/storage-snapshot",
	reapScanJobs: "/api/v1/admin/maintenance/reap-scan-jobs",
	reapTranscodeJobs: "/api/v1/admin/maintenance/reap-transcode-jobs",
	cleanupOrphanedStats: "/api/v1/admin/maintenance/cleanup-orphaned-stats",
	dedupePaths: "/api/v1/admin/maintenance/dedupe-paths"
};
function a(t) {
	if (!e(t)) return null;
	let n = t.id, i = t.task, a = t.status;
	return typeof n != "string" || n === "" || typeof i != "string" || typeof a != "string" || !function(e) {
		return Object.hasOwn(r, e);
	}(a) ? null : {
		id: n,
		task: i,
		status: a,
		params: e(t.params) ? t.params : {},
		result: e(t.result) ? t.result : null,
		error: typeof t.error == "string" ? t.error : null,
		requested_by: typeof t.requested_by == "string" ? t.requested_by : null,
		queued_at: typeof t.queued_at == "string" ? t.queued_at : null,
		started_at: typeof t.started_at == "string" ? t.started_at : null,
		completed_at: typeof t.completed_at == "string" ? t.completed_at : null
	};
}
function o(t, n) {
	let r = e(t) ? t : {}, i = e(r.data) ? r.data : {};
	return {
		task: typeof r.task == "string" && r.task !== "" ? r.task : n,
		created: r.created === !0,
		job: a(i.job)
	};
}
var s = class {
	constructor(e) {
		t(this, "client", void 0), this.client = e;
	}
	async listTasks(e) {
		let t = await this.client.get(i.tasks, void 0, e);
		return Array.isArray(t?.data) ? t.data : [];
	}
	async listJobs(e = {}, t) {
		let n = {};
		typeof e.limit == "number" && (n.limit = String(e.limit)), e.task && (n.task = e.task);
		let r = await this.client.get(i.jobs, Object.keys(n).length > 0 ? n : void 0, t);
		return (Array.isArray(r?.data) ? r.data : []).map(a).filter((e) => e !== null);
	}
	async getJob(t, n) {
		let r = await this.client.get(`${i.jobs}/${encodeURIComponent(t)}`, void 0, n);
		return a(e(r) ? r.data : null);
	}
	async storageSnapshot() {
		return o(await this.client.post(i.storageSnapshot, {}), "storage-snapshot");
	}
	async dedupePaths(e = {}) {
		let t = { apply: e.apply === !0 };
		return typeof e.batch_size == "number" && (t.batch_size = e.batch_size), o(await this.client.post(i.dedupePaths, t), "dedupe-paths");
	}
	async reapScanJobs(e = {}) {
		let t = await this.client.post(i.reapScanJobs, e), n = t?.data;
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
		let t = await this.client.post(i.reapTranscodeJobs, e), n = t?.data;
		return {
			task: t?.task ?? "reap-transcode-jobs",
			data: {
				reaped: Number(n?.reaped ?? 0),
				older_than_seconds: Number(n?.older_than_seconds ?? 0)
			}
		};
	}
	async cleanupOrphanedStats(t = {}) {
		let n = await this.client.post(i.cleanupOrphanedStats, t), r = n?.data, a = r?.deleted;
		return {
			task: n?.task ?? "cleanup-orphaned-stats",
			data: {
				deleted: e(a) ? a : {},
				total: Number(r?.total ?? 0),
				limit: Number(r?.limit ?? 0),
				truncated: r?.truncated === !0
			}
		};
	}
};
export { i as n, n as r, s as t };

//# sourceMappingURL=maintenance-Bhjpjl8k.js.map