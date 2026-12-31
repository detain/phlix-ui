import { N as e, R as t } from "./client-DsDCzveM.js";
import { n } from "./boundaries-zt7MVFMe.js";
// src/api/admin/plugins.ts
var r = "***";
function i(e) {
	if (!n(e)) return {};
	let t = {};
	for (let [r, i] of Object.entries(e)) n(i) && (t[r] = {
		set: i.set === !0,
		length: typeof i.length == "number" && Number.isFinite(i.length) ? i.length : 0
	});
	return t;
}
var a = "stable";
function o(e) {
	if (!n(e)) return null;
	let t = typeof e.value == "string" ? e.value : "";
	return t === "" ? null : {
		value: t,
		label: typeof e.label == "string" && e.label !== "" ? e.label : t,
		description: typeof e.description == "string" ? e.description : "",
		advanced: e.advanced === !0
	};
}
function s(e) {
	let t = n(e) ? e : {}, r = Array.isArray(t.options) ? t.options.map(o).filter((e) => e !== null) : [];
	return {
		channel: typeof t.channel == "string" && t.channel !== "" ? t.channel : a,
		options: r
	};
}
function c(t) {
	if (!(t instanceof e)) return null;
	let n = t.body;
	if (n && typeof n == "object") {
		let e = n.code;
		if (typeof e == "string") return e;
	}
	return null;
}
function l(t) {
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
var u = class {
	constructor(e) {
		t(this, "client", void 0), this.client = e;
	}
	async list() {
		let { plugins: e } = await this.client.get("/api/v1/admin/plugins");
		return Array.isArray(e) ? e : [];
	}
	async get(e) {
		let { plugin: t } = await this.client.get(`/api/v1/admin/plugins/${encodeURIComponent(e)}`);
		return {
			...t,
			settings_schema: t && typeof t.settings_schema == "object" && t.settings_schema !== null ? t.settings_schema : {},
			settings: t && typeof t.settings == "object" && t.settings !== null ? t.settings : {},
			secret_status: i(t?.secret_status)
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
		let e = await this.client.get("/api/v1/admin/plugins/catalog");
		return {
			default_source: typeof e.default_source == "string" ? e.default_source : "",
			sources: Array.isArray(e.sources) ? e.sources : [],
			catalogs: Array.isArray(e.catalogs) ? e.catalogs : [],
			errors: Array.isArray(e.errors) ? e.errors : [],
			channel: e.channel === void 0 ? void 0 : s(e.channel)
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
		let e = await this.client.get("/api/v1/admin/plugins/updates");
		return {
			auto_update: e.auto_update === !0,
			available: typeof e.available == "number" ? e.available : 0,
			updates: Array.isArray(e.updates) ? e.updates : []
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
		return s(await this.client.get("/api/v1/admin/plugins/catalog/channel"));
	}
	async setChannel(e) {
		return s(await this.client.put("/api/v1/admin/plugins/catalog/channel", { channel: e }));
	}
	async updateSettings(e, t) {
		let { plugin: n } = await this.client.put(`/api/v1/admin/plugins/${encodeURIComponent(e)}/settings`, { settings: t });
		return {
			...n,
			settings_schema: n && typeof n.settings_schema == "object" && n.settings_schema !== null ? n.settings_schema : {},
			settings: n && typeof n.settings == "object" && n.settings !== null ? n.settings : {},
			secret_status: i(n?.secret_status)
		};
	}
	async testCredentials(e, t) {
		return await this.client.post(`/api/v1/admin/plugins/${encodeURIComponent(e)}/test`, { settings: t });
	}
};
export { l as i, r as n, c as r, u as t };

//# sourceMappingURL=plugins-CPf1BAY7.js.map