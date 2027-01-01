import { a as e, r as t } from "./boundaries-Cu77OdsC.js";
import { R as n } from "./client-C42mtboM.js";
// src/api/admin/cast.ts
function r(n, r) {
	let i = typeof n.media_status == "object" && n.media_status !== null ? n.media_status : {}, a = e(n.transport_state ?? n.state) || (n.active === !0 ? "PLAYING" : "STOPPED");
	return {
		device_id: e(n.device_id) || r,
		media_title: e(n.media_title ?? i.media_title ?? i.title),
		media_item_id: typeof n.media_item_id == "string" ? n.media_item_id : null,
		transport_state: a,
		volume_level: t(n.volume_level ?? i.volume_level),
		muted: n.muted === !0,
		position_seconds: t(n.position_seconds ?? i.position_seconds ?? i.current_time),
		duration_seconds: t(n.duration_seconds ?? i.duration_seconds ?? i.duration)
	};
}
function i(n, r) {
	return {
		device_id: e(n.device_id) || r,
		media_title: e(n.media_title),
		media_item_id: typeof n.media_item_id == "string" ? n.media_item_id : null,
		transport_state: e(n.transport_state ?? n.state) || (n.active === !0 ? "PLAYING" : "STOPPED"),
		volume_level: t(n.volume_level),
		muted: n.muted === !0
	};
}
var a = class {
	constructor(e) {
		n(this, "client", void 0), this.client = e;
	}
	async listCastDevices() {
		let e = await this.client.get("/api/v1/cast/devices"), t = e.devices ?? e.data;
		return Array.isArray(t) ? t : [];
	}
	async getCastStatus(e) {
		return r(await this.client.get(`/api/v1/cast/devices/${encodeURIComponent(e)}/status`), e);
	}
	async castPlay(e) {
		return {
			success: !0,
			...await this.client.post(`/api/v1/cast/devices/${encodeURIComponent(e)}/play`)
		};
	}
	async castPause(e) {
		return {
			success: !0,
			...await this.client.post(`/api/v1/cast/devices/${encodeURIComponent(e)}/pause`)
		};
	}
	async castStop(e) {
		return {
			success: !0,
			...await this.client.post(`/api/v1/cast/devices/${encodeURIComponent(e)}/stop`)
		};
	}
	async castSeek(e, t) {
		return {
			success: !0,
			...await this.client.post(`/api/v1/cast/devices/${encodeURIComponent(e)}/seek`, { position_ms: Math.round(t * 1e3) })
		};
	}
	async listAirPlayDevices() {
		let e = await this.client.get("/api/v1/airplay/devices"), t = e.devices ?? e.data;
		return Array.isArray(t) ? t : [];
	}
	async getAirPlayStatus(e) {
		return i(await this.client.get(`/api/v1/airplay/devices/${encodeURIComponent(e)}/status`), e);
	}
	async airPlayPlay(e) {
		return {
			success: !0,
			...await this.client.post(`/api/v1/airplay/devices/${encodeURIComponent(e)}/resume`)
		};
	}
	async airPlayPause(e) {
		return {
			success: !0,
			...await this.client.post(`/api/v1/airplay/devices/${encodeURIComponent(e)}/pause`)
		};
	}
	async airPlayStop(e) {
		return {
			success: !0,
			...await this.client.post(`/api/v1/airplay/devices/${encodeURIComponent(e)}/stop`)
		};
	}
};
export { a as t };

//# sourceMappingURL=cast-CK-VvUWZ.js.map