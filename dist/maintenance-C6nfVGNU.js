import { s as e, t } from "./boundaries-Cu77OdsC.js";
import { R as n } from "./client-CV4M6f86.js";
// src/api/admin/maintenance.ts
var r = [
	"storage-snapshot",
	"reap-scan-jobs",
	"reap-transcode-jobs",
	"cleanup-orphaned-stats",
	"dedupe-paths"
], i = {
	sync: !0,
	queued: !0
}, a = {
	queued: !0,
	running: !0,
	completed: !0,
	failed: !0
}, o = {
	tasks: "/api/v1/admin/maintenance/tasks",
	jobs: "/api/v1/admin/maintenance/jobs",
	storageSnapshot: "/api/v1/admin/maintenance/storage-snapshot",
	reapScanJobs: "/api/v1/admin/maintenance/reap-scan-jobs",
	reapTranscodeJobs: "/api/v1/admin/maintenance/reap-transcode-jobs",
	cleanupOrphanedStats: "/api/v1/admin/maintenance/cleanup-orphaned-stats",
	dedupePaths: "/api/v1/admin/maintenance/dedupe-paths"
};
function s(t) {
	if (!e(t)) return null;
	let n = t.task, r = t.mode;
	return typeof n != "string" || n === "" || !(typeof r == "string" && Object.hasOwn(i, r)) ? null : {
		task: n,
		mode: r,
		label: typeof t.label == "string" ? t.label : n,
		description: typeof t.description == "string" ? t.description : "",
		destructive: t.destructive === !0
	};
}
function c(t) {
	if (!e(t)) return {};
	let n = {};
	for (let [e, r] of Object.entries(t)) {
		let t = typeof r == "number" ? r : Number(typeof r == "string" && r.trim() !== "" ? r : NaN);
		n[e] = Number.isFinite(t) ? t : 0;
	}
	return n;
}
function l(t) {
	if (!e(t)) return null;
	let n = t.id, r = t.task, i = t.status;
	return typeof n != "string" || n === "" || typeof r != "string" || typeof i != "string" || !function(e) {
		return Object.hasOwn(a, e);
	}(i) ? null : {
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
function u(t, n) {
	let r = e(t) ? t : {}, i = e(r.data) ? r.data : {};
	return {
		task: typeof r.task == "string" && r.task !== "" ? r.task : n,
		created: r.created === !0,
		job: l(i.job)
	};
}
var d = class {
	constructor(e) {
		n(this, "client", void 0), this.client = e;
	}
	async listTasks(e) {
		let n = await this.client.get(o.tasks, void 0, e);
		return t(n?.data).map(s).filter((e) => e !== null);
	}
	async listJobs(e = {}, n) {
		let r = {};
		typeof e.limit == "number" && (r.limit = String(e.limit)), e.task && (r.task = e.task);
		let i = await this.client.get(o.jobs, Object.keys(r).length > 0 ? r : void 0, n);
		return t(i?.data).map(l).filter((e) => e !== null);
	}
	async getJob(t, n) {
		let r = await this.client.get(`${o.jobs}/${encodeURIComponent(t)}`, void 0, n);
		return l(e(r) ? r.data : null);
	}
	async storageSnapshot() {
		return u(await this.client.post(o.storageSnapshot, {}), "storage-snapshot");
	}
	async dedupePaths(e = {}) {
		let t = { apply: e.apply === !0 };
		return typeof e.batch_size == "number" && (t.batch_size = e.batch_size), u(await this.client.post(o.dedupePaths, t), "dedupe-paths");
	}
	async reapScanJobs(e = {}) {
		let t = await this.client.post(o.reapScanJobs, e), n = t?.data;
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
		let t = await this.client.post(o.reapTranscodeJobs, e), n = t?.data;
		return {
			task: t?.task ?? "reap-transcode-jobs",
			data: {
				reaped: Number(n?.reaped ?? 0),
				older_than_seconds: Number(n?.older_than_seconds ?? 0)
			}
		};
	}
	async cleanupOrphanedStats(e = {}) {
		let t = await this.client.post(o.cleanupOrphanedStats, e), n = t?.data, r = n?.deleted;
		return {
			task: t?.task ?? "cleanup-orphaned-stats",
			data: {
				deleted: c(r),
				total: Number(n?.total ?? 0),
				limit: Number(n?.limit ?? 0),
				truncated: n?.truncated === !0
			}
		};
	}
};
export { o as n, r, d as t };

//# sourceMappingURL=maintenance-C6nfVGNU.js.map