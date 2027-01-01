import { o as e, s as t, t as n } from "./boundaries-Cu77OdsC.js";
import { R as r } from "./client-BWZ05dEV.js";
// src/api/admin/webhooks.ts
function i(n) {
	if (!t(n)) return null;
	let r = n.id;
	if (typeof r != "string" || r === "") return null;
	let i = { ...n };
	return i.id = r, i.name = typeof n.name == "string" ? n.name : "", i.url = typeof n.url == "string" ? n.url : "", i.events = e(n.events), i;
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
function f(e) {
	var n;
	if (!t(e)) return null;
	let r = e.status;
	return typeof r == "string" && Object.hasOwn(l, r) ? {
		id: u(e.id) ?? 0,
		event_id: u(e.event_id) ?? 0,
		webhook_url: typeof e.webhook_url == "string" ? e.webhook_url : "",
		attempt: u(e.attempt) ?? 0,
		status: r,
		response_code: u(e.response_code),
		response_body: typeof (n = e.response_body) == "string" ? n : null,
		next_retry_at: d(e.next_retry_at),
		created_at: typeof e.created_at == "string" ? e.created_at : "",
		delivered_at: d(e.delivered_at)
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

//# sourceMappingURL=webhooks-ObDYS6Pu.js.map