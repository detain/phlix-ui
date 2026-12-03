import { t as e } from "./boundaries-CZBvgENa.js";
import { O as t } from "./client-B9-TpTBU.js";
// src/api/admin/dashboard.ts
function n(e, t = "") {
	return typeof e == "string" ? e : e == null ? t : typeof e == "number" || typeof e == "boolean" ? String(e) : t;
}
function r(e, t = 0) {
	return typeof e == "number" && Number.isFinite(e) ? e : typeof e == "string" && e.trim() !== "" && Number.isFinite(Number(e)) ? Number(e) : t;
}
function i(e) {
	return {
		session_id: n(e.session_id ?? e.stream_id),
		user_id: n(e.user_id),
		user_name: n(e.user_name ?? e.username),
		media_item_id: n(e.media_item_id),
		media_title: n(e.media_title),
		media_type: n(e.media_type),
		progress_percent: r(e.progress_percent),
		started_at: n(e.started_at)
	};
}
function a(e) {
	return {
		user_id: n(e.user_id),
		user_name: n(e.user_name ?? e.username),
		total_watch_time_seconds: r(e.total_watch_time_seconds ?? e.total_watch_time),
		play_count: r(e.play_count),
		last_seen: n(e.last_seen)
	};
}
function o(e) {
	return {
		media_item_id: n(e.media_item_id),
		media_title: n(e.media_title ?? e.title),
		media_type: n(e.media_type ?? e.type),
		play_count: r(e.play_count),
		total_duration_seconds: r(e.total_duration_seconds ?? e.total_duration),
		last_played_at: n(e.last_played_at)
	};
}
function s(e) {
	let t = typeof e.details == "object" && e.details !== null ? e.details : {};
	return {
		id: n(e.id),
		event_type: n(e.event_type),
		user_id: n(e.user_id),
		user_name: n(e.user_name ?? e.username),
		media_item_id: n(e.media_item_id ?? t.media_item_id),
		media_title: n(e.media_title ?? t.media_title),
		created_at: n(e.created_at ?? e.occurred_at),
		details: typeof e.details == "string" ? e.details : ""
	};
}
function c(e) {
	return Math.min(Math.max(1, Number.isFinite(e) ? Math.trunc(e) : 1), 100);
}
var l = class {
	constructor(e) {
		t(this, "client", void 0), this.client = e;
	}
	async getNowPlaying() {
		let { data: t } = await this.client.get("/api/v1/admin/dashboard/now-playing");
		return e(t).map(i);
	}
	async getTopUsers(t, n) {
		let r = {};
		t !== void 0 && (r.limit = String(t)), n !== void 0 && (r.days = String(n));
		let { data: i } = await this.client.get("/api/v1/admin/dashboard/top-users", Object.keys(r).length ? r : void 0);
		return e(i).map(a);
	}
	async getTopMedia(t, n) {
		let r = {};
		t !== void 0 && (r.limit = String(t)), n !== void 0 && (r.days = String(n));
		let { data: i } = await this.client.get("/api/v1/admin/dashboard/top-media", Object.keys(r).length ? r : void 0);
		return e(i).map(o);
	}
	async getStorage() {
		let { data: e } = await this.client.get("/api/v1/admin/dashboard/storage");
		return Array.isArray(e) ? e : Array.isArray(e?.items) ? e.items : [];
	}
	async getActivity(t) {
		let n = t === void 0 ? void 0 : { limit: String(c(t)) }, { data: r } = await this.client.get("/api/v1/admin/dashboard/activity", n);
		return e(r).map(s);
	}
};
export { l as t };

//# sourceMappingURL=dashboard-CshXoITZ.js.map