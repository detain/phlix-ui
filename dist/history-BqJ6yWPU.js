import { a as e, r as t, t as n } from "./boundaries-Cu77OdsC.js";
import { R as r } from "./client-xVUBlPak.js";
// src/api/admin/history.ts
function i(n) {
	return {
		id: e(n.id),
		media_item_id: e(n.media_item_id),
		media_name: e(n.media_name),
		media_type: e(n.media_type),
		library_id: e(n.library_id),
		user_id: e(n.user_id),
		username: e(n.username),
		display_name: e(n.display_name),
		profile_name: e(n.profile_name),
		last_watched_at: e(n.last_watched_at),
		completed_at: e(n.completed_at),
		playback_status: e(n.playback_status),
		progress_percent: t(n.progress_percent)
	};
}
var a = class {
	constructor(e) {
		r(this, "client", void 0), this.client = e;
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
	async getAllWatchHistory(e) {
		let t = {};
		e?.limit !== void 0 && (t.limit = String(e.limit)), e?.userId && (t.userId = e.userId), e?.libraryId && (t.libraryId = e.libraryId);
		let { data: r } = await this.client.get("/api/v1/admin/watch-history", Object.keys(t).length ? t : void 0);
		return n(r).map(i);
	}
};
export { a as t };

//# sourceMappingURL=history-BqJ6yWPU.js.map