import { N as e, R as t } from "./client-Gi6lB8DW.js";
import { i as n, o as r, s as i, t as a } from "./boundaries-Cu77OdsC.js";
// src/api/admin/plugins.ts
var o = "***";
function s(e) {
	if (!i(e)) return {};
	let t = {};
	for (let [n, r] of Object.entries(e)) i(r) && (t[n] = {
		set: r.set === !0,
		length: typeof r.length == "number" && Number.isFinite(r.length) ? r.length : 0
	});
	return t;
}
function c(e, t) {
	if (!i(t)) return null;
	let n = t.tier, r = {
		type: typeof t.type == "string" && t.type !== "" ? t.type : "string",
		required: t.required === !0,
		secret: t.secret === !0,
		label: typeof t.label == "string" && t.label !== "" ? t.label : e,
		description: typeof t.description == "string" ? t.description : ""
	};
	Object.hasOwn(t, "default") && (r.default = t.default);
	let a = t.link;
	typeof a == "string" && a !== "" && (r.link = a);
	let o = t.link_text;
	return typeof o == "string" && o !== "" && (r.link_text = o), (n === "standard" || n === "advanced") && (r.tier = n), r;
}
function l(e) {
	let t = n(e), r = {};
	for (let [e, n] of Object.entries(t)) {
		let t = c(e, n);
		t !== null && (r[e] = t);
	}
	return r;
}
function u(e) {
	return { ...n(e) };
}
function d(e) {
	if (!i(e)) return null;
	let t = typeof e.name == "string" ? e.name : "";
	return t === "" ? null : {
		...e,
		name: t,
		id: typeof e.id == "number" || typeof e.id == "string" ? e.id : t,
		version: typeof e.version == "string" ? e.version : "",
		type: typeof e.type == "string" ? e.type : "",
		enabled: e.enabled === !0
	};
}
function f(e) {
	if (!i(e)) return null;
	let t = typeof e.name == "string" ? e.name : "";
	return t === "" ? null : {
		name: t,
		title: typeof e.title == "string" && e.title !== "" ? e.title : t,
		type: typeof e.type == "string" ? e.type : "",
		summary: typeof e.summary == "string" ? e.summary : "",
		description: typeof e.description == "string" ? e.description : "",
		repo: typeof e.repo == "string" ? e.repo : "",
		author: typeof e.author == "string" ? e.author : "",
		tags: r(e.tags),
		installed: e.installed === !0,
		enabled: e.enabled === !0
	};
}
function p(e) {
	return i(e) ? {
		source: typeof e.source == "string" ? e.source : "",
		name: typeof e.name == "string" ? e.name : "",
		plugins: a(e.plugins).map(f).filter((e) => e !== null)
	} : null;
}
function m(e) {
	return i(e) ? {
		source: typeof e.source == "string" ? e.source : "",
		error: typeof e.error == "string" ? e.error : ""
	} : null;
}
function h(e) {
	if (!i(e)) return null;
	let t = typeof e.name == "string" ? e.name : "";
	if (t === "") return null;
	let n = e.latest_version, r = e.repo;
	return {
		name: t,
		installed_version: typeof e.installed_version == "string" ? e.installed_version : "",
		latest_version: typeof n == "string" ? n : null,
		update_available: e.update_available === !0,
		repo: typeof r == "string" ? r : null,
		checkable: e.checkable === !0,
		error: typeof e.error == "string" ? e.error : null
	};
}
var g = "stable";
function _(e) {
	if (!i(e)) return null;
	let t = typeof e.value == "string" ? e.value : "";
	return t === "" ? null : {
		value: t,
		label: typeof e.label == "string" && e.label !== "" ? e.label : t,
		description: typeof e.description == "string" ? e.description : "",
		advanced: e.advanced === !0
	};
}
function v(e) {
	let t = i(e) ? e : {}, n = Array.isArray(t.options) ? t.options.map(_).filter((e) => e !== null) : [];
	return {
		channel: typeof t.channel == "string" && t.channel !== "" ? t.channel : g,
		options: n
	};
}
function y(t) {
	if (!(t instanceof e)) return null;
	let n = t.body;
	if (n && typeof n == "object") {
		let e = n.code;
		if (typeof e == "string") return e;
	}
	return null;
}
function b(t) {
	if (!(t instanceof e)) return {};
	let n = t.body;
	if (n && typeof n == "object") {
		let e = n.errors;
		if (e && typeof e == "object") {
			let t = {};
			for (let [n, r] of Object.entries(e)) t[n] = typeof r == "string" ? r : String(r);
			return t;
		}
	}
	return {};
}
var x = class {
	constructor(e) {
		t(this, "client", void 0), this.client = e;
	}
	async list() {
		let { plugins: e } = await this.client.get("/api/v1/admin/plugins");
		return a(e).map(d).filter((e) => e !== null);
	}
	async get(e) {
		let { plugin: t } = await this.client.get(`/api/v1/admin/plugins/${encodeURIComponent(e)}`), r = n(t), i = d(r) ?? {
			name: e,
			version: "",
			type: "",
			enabled: !1
		};
		return {
			...r,
			...i,
			settings_schema: l(r.settings_schema),
			settings: u(r.settings),
			secret_status: s(r.secret_status)
		};
	}
	install(e) {
		return this.client.post("/api/v1/admin/plugins/install", { url: e });
	}
	enable(e) {
		return this.client.post(`/api/v1/admin/plugins/${encodeURIComponent(e)}/enable`);
	}
	disable(e) {
		return this.client.post(`/api/v1/admin/plugins/${encodeURIComponent(e)}/disable`);
	}
	uninstall(e) {
		return this.client.delete(`/api/v1/admin/plugins/${encodeURIComponent(e)}`);
	}
	async catalog() {
		let e = await this.client.get("/api/v1/admin/plugins/catalog"), t = n(e);
		return {
			default_source: typeof t.default_source == "string" ? t.default_source : "",
			sources: r(t.sources),
			catalogs: a(t.catalogs).map(p).filter((e) => e !== null),
			errors: a(t.errors).map(m).filter((e) => e !== null),
			channel: t.channel === void 0 ? void 0 : v(t.channel)
		};
	}
	async addCatalogSource(e) {
		let { sources: t } = await this.client.post("/api/v1/admin/plugins/catalog/sources", { url: e });
		return Array.isArray(t) ? t : [];
	}
	async removeCatalogSource(e) {
		let { sources: t } = await this.client.delete(`/api/v1/admin/plugins/catalog/sources?url=${encodeURIComponent(e)}`);
		return Array.isArray(t) ? t : [];
	}
	async checkUpdates() {
		let e = await this.client.get("/api/v1/admin/plugins/updates"), t = n(e), r = a(t.updates).map(h).filter((e) => e !== null);
		return {
			auto_update: t.auto_update === !0,
			available: typeof t.available == "number" && Number.isFinite(t.available) ? t.available : r.length,
			updates: r
		};
	}
	updatePlugin(e) {
		return this.client.post(`/api/v1/admin/plugins/${encodeURIComponent(e)}/update`);
	}
	updateAll() {
		return this.client.post("/api/v1/admin/plugins/updates/apply");
	}
	async jobStatus(e) {
		let { job: t } = await this.client.get(`/api/v1/admin/plugins/jobs/${encodeURIComponent(e)}`);
		return t ?? null;
	}
	async getAutoUpdate() {
		let { auto_update: e } = await this.client.get("/api/v1/admin/plugins/auto-update");
		return e === !0;
	}
	async setAutoUpdate(e) {
		let { auto_update: t } = await this.client.put("/api/v1/admin/plugins/auto-update", { enabled: e });
		return t === !0;
	}
	async getChannel() {
		return v(await this.client.get("/api/v1/admin/plugins/catalog/channel"));
	}
	async setChannel(e) {
		return v(await this.client.put("/api/v1/admin/plugins/catalog/channel", { channel: e }));
	}
	async updateSettings(e, t) {
		let { plugin: r } = await this.client.put(`/api/v1/admin/plugins/${encodeURIComponent(e)}/settings`, { settings: t }), i = n(r), a = d(i) ?? {
			name: e,
			version: "",
			type: "",
			enabled: !1
		};
		return {
			...i,
			...a,
			settings_schema: l(i.settings_schema),
			settings: u(i.settings),
			secret_status: s(i.secret_status)
		};
	}
	async testCredentials(e, t) {
		return await this.client.post(`/api/v1/admin/plugins/${encodeURIComponent(e)}/test`, { settings: t });
	}
};
export { b as i, o as n, y as r, x as t };

//# sourceMappingURL=plugins-IcNPislL.js.map