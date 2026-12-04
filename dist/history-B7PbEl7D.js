import { t as e } from "./boundaries-CZBvgENa.js";
import { L as t } from "./client-Bt3HbM1L.js";
// src/api/admin/history.ts
function n(e, t = "") {
	return typeof e == "string" ? e : e == null ? t : typeof e == "number" || typeof e == "boolean" ? String(e) : t;
}
function r(e, t = 0) {
	return typeof e == "number" && Number.isFinite(e) ? e : typeof e == "string" && e.trim() !== "" && Number.isFinite(Number(e)) ? Number(e) : t;
}
function i(e) {
	return {
		id: n(e.id),
		media_item_id: n(e.media_item_id),
		media_name: n(e.media_name),
		media_type: n(e.media_type),
		library_id: n(e.library_id),
		user_id: n(e.user_id),
		username: n(e.username),
		display_name: n(e.display_name),
		profile_name: n(e.profile_name),
		last_watched_at: n(e.last_watched_at),
		completed_at: n(e.completed_at),
		playback_status: n(e.playback_status),
		progress_percent: r(e.progress_percent)
	};
}
var a = class {
	constructor(e) {
		t(this, "client", void 0), this.client = e;
	}
	async getRecentlyWatched() {
		let { items: e } = await this.client.get("/api/v1/users/me/recently-watched");
		return Array.isArray(e) ? e : [];
	}
	async removeFromHistory(e) {
		return this.client.delete(`/api/v1/users/me/history/${encodeURIComponent(e)}`);
	}
	async clearHistory() {
		return this.client.delete("/api/v1/users/me/history");
	}
	async getAllWatchHistory(t) {
		let n = {};
		t?.limit !== void 0 && (n.limit = String(t.limit)), t?.userId && (n.userId = t.userId), t?.libraryId && (n.libraryId = t.libraryId);
		let { data: r } = await this.client.get("/api/v1/admin/watch-history", Object.keys(n).length ? n : void 0);
		return e(r).map(i);
	}
};
export { a as t };

//# sourceMappingURL=history-B7PbEl7D.js.map