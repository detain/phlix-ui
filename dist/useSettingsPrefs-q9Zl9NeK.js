import { L as e } from "./client-DL2E_ucP.js";
import { n as t } from "./boundaries-CZBvgENa.js";
import { ref as n, watch as r } from "vue";
import { defineStore as i } from "pinia";
// src/api/admin/settings.ts
var a = "***", o = class {
	constructor(t) {
		e(this, "client", void 0), this.client = t;
	}
	async get() {
		let { data: e } = await this.client.get("/api/v1/admin/settings");
		return {
			settings: t(e?.settings) ? e.settings : {},
			overridden: Array.isArray(e?.overridden) ? e.overridden : [],
			types: c(e?.types),
			meta: l(e?.meta),
			secretStatus: s(e?.secretStatus)
		};
	}
	async save(e) {
		let { data: n } = await this.client.put("/api/v1/admin/settings", { settings: e });
		return {
			settings: t(n?.settings) ? n.settings : {},
			overridden: Array.isArray(n?.overridden) ? n.overridden : []
		};
	}
	async restartServer() {
		let { data: e } = await this.client.post("/api/v1/admin/restart", {});
		return { message: e?.message ?? "Restart signal sent" };
	}
};
function s(e) {
	if (!t(e)) return {};
	let n = {};
	for (let [r, i] of Object.entries(e)) t(i) && (n[r] = {
		set: i.set === !0,
		length: typeof i.length == "number" && Number.isFinite(i.length) ? i.length : 0
	});
	return n;
}
function c(e) {
	if (!t(e)) return {};
	let n = {};
	for (let [t, r] of Object.entries(e)) typeof r == "string" && (n[t] = r);
	return n;
}
function l(e) {
	if (!t(e)) return {};
	let n = {};
	for (let [r, i] of Object.entries(e)) t(i) && (n[r] = m(i));
	return n;
}
function u(e) {
	if (!Array.isArray(e)) return [];
	let n = [];
	for (let r of e) t(r) && typeof r.text == "string" && typeof r.url == "string" && n.push({
		text: r.text,
		url: r.url
	});
	return n;
}
function d(e) {
	return Array.isArray(e) ? e.filter((e) => typeof e == "string") : null;
}
function f(e) {
	if (!t(e)) return null;
	let n = {};
	for (let [t, r] of Object.entries(e)) typeof r == "string" && (n[t] = r);
	return n;
}
function p(e) {
	return typeof e == "number" && Number.isFinite(e) ? e : null;
}
function m(e) {
	let t = {
		label: typeof e.label == "string" ? e.label : "",
		helpText: typeof e.helpText == "string" ? e.helpText : "",
		helpLinks: u(e.helpLinks),
		tier: e.tier === "advanced" ? "advanced" : "standard",
		group: typeof e.group == "string" ? e.group : "",
		enum: d(e.enum),
		enumLabels: f(e.enumLabels),
		optionHelp: f(e.optionHelp),
		minimum: p(e.minimum),
		maximum: p(e.maximum),
		default: e.default,
		secret: e.secret === !0,
		restart: e.restart === !0
	};
	return typeof e.groupLabel == "string" && e.groupLabel !== "" && (t.groupLabel = e.groupLabel), t;
}
// src/stores/useSettingsPrefs.ts
var h = "phlix-settings-prefs", g = { advancedMode: !1 };
function _() {
	if (typeof localStorage > "u") return { ...g };
	try {
		let e = localStorage.getItem(h);
		if (!e) return { ...g };
		let t = JSON.parse(e);
		return {
			...g,
			...t
		};
	} catch {
		return { ...g };
	}
}
var v = i("phlix-settings-prefs", () => {
	let e = _(), t = n(e.advancedMode);
	function i(e) {
		t.value = e;
	}
	function a() {
		t.value = !t.value;
	}
	function o() {
		return { advancedMode: t.value };
	}
	return r(o, (e) => {
		if (typeof localStorage < "u") try {
			localStorage.setItem(h, JSON.stringify(e));
		} catch {}
	}, { deep: !0 }), {
		advancedMode: t,
		setAdvancedMode: i,
		toggleAdvancedMode: a
	};
});
export { o as n, a as r, v as t };

//# sourceMappingURL=useSettingsPrefs-q9Zl9NeK.js.map