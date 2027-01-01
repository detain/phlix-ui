import { i as e, r as t, t as n } from "./boundaries-CppO2YVJ.js";
import { R as r } from "./client-CV4M6f86.js";
// src/api/admin/webhooks.ts
function i(n) {
	if (!e(n)) return null;
	let r = n.id;
	if (typeof r != "string" || r === "") return null;
	let i = { ...n };
	return i.id = r, i.name = typeof n.name == "string" ? n.name : "", i.url = typeof n.url == "string" ? n.url : "", i.events = t(n.events), i;
}
var a = Object.freeze([
	{
		label: "Playback",
		events: [{
			id: "playback.started",
			label: "Playback started"
		}, {
			id: "playback.ended",
			label: "Playback ended"
		}]
	},
	{
		label: "Library",
		events: [{
			id: "library.updated",
			label: "Library updated"
		}]
	},
	{
		label: "Downloads",
		events: [{
			id: "download.complete",
			label: "Download complete"
		}]
	},
	{
		label: "Recordings",
		events: [{
			id: "recording.started",
			label: "Recording started"
		}, {
			id: "recording.stopped",
			label: "Recording stopped"
		}]
	},
	{
		label: "System",
		events: [{
			id: "alert",
			label: "Alert"
		}]
	},
	{
		label: "User",
		events: [
			{
				id: "user.login",
				label: "User signed in"
			},
			{
				id: "user.logout",
				label: "User signed out"
			},
			{
				id: "user.created",
				label: "User created"
			}
		]
	}
]), o = Object.freeze(a.flatMap((e) => e.events.map((e) => e.id))), s = {
	id: "",
	name: "",
	url: "",
	events: []
}, c = class {
	constructor(e) {
		r(this, "client", void 0), this.client = e;
	}
	async list() {
		let { webhooks: e } = await this.client.get("/api/v1/admin/webhooks");
		return n(e).map(i).filter((e) => e !== null);
	}
	create(e) {
		return this.client.post("/api/v1/admin/webhooks", e).then(({ webhook: e }) => i(e) ?? s);
	}
	update(e, t) {
		return this.client.put(`/api/v1/admin/webhooks/${encodeURIComponent(e)}`, t).then(({ webhook: t }) => i(t) ?? {
			...s,
			id: e
		});
	}
	remove(e) {
		return this.client.delete(`/api/v1/admin/webhooks/${encodeURIComponent(e)}`).then((e) => e ?? { message: "Webhook deleted" });
	}
	test(e) {
		return this.client.post(`/api/v1/admin/webhooks/${encodeURIComponent(e)}/test`);
	}
}, l = {
	pending: !0,
	processing: !0,
	delivered: !0,
	failed: !0
};
function u(e) {
	return typeof e == "number" && Number.isFinite(e) ? e : typeof e == "string" && e.trim() !== "" && Number.isFinite(Number(e)) ? Number(e) : null;
}
function d(e) {
	return typeof e == "string" && e !== "" ? e : null;
}
function f(t) {
	var n;
	if (!e(t)) return null;
	let r = t.status;
	return typeof r == "string" && Object.hasOwn(l, r) ? {
		id: u(t.id) ?? 0,
		event_id: u(t.event_id) ?? 0,
		webhook_url: typeof t.webhook_url == "string" ? t.webhook_url : "",
		attempt: u(t.attempt) ?? 0,
		status: r,
		response_code: u(t.response_code),
		response_body: typeof (n = t.response_body) == "string" ? n : null,
		next_retry_at: d(t.next_retry_at),
		created_at: typeof t.created_at == "string" ? t.created_at : "",
		delivered_at: d(t.delivered_at)
	} : null;
}
var p = class {
	constructor(e) {
		r(this, "client", void 0), this.client = e;
	}
	async list(e) {
		let t = e?.event_id, r = t != null && String(t).trim() !== "", i = await this.client.get("/api/v1/admin/webhooks/deliveries", r ? { event_id: String(t).trim() } : void 0), a = n(i?.data?.deliveries).map(f).filter((e) => e !== null);
		return {
			deliveries: a,
			total: u(i?.data?.total) ?? a.length
		};
	}
};
export { a as i, c as n, o as r, p as t };

//# sourceMappingURL=webhooks-5j_9l75q.js.map