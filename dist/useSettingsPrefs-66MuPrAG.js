import { L as e } from "./client-QmEItb09.js";
import { n as t } from "./boundaries-zt7MVFMe.js";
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
	for (let [r, i] of Object.entries(e)) t(i) && (n[r] = p(i));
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
	if (!t(e)) return null;
	let n = {};
	for (let [t, r] of Object.entries(e)) typeof r == "string" && (n[t] = r);
	return n;
}
function f(e) {
	return typeof e == "number" && Number.isFinite(e) ? e : null;
}
function p(e) {
	var t;
	let n = {
		label: typeof e.label == "string" ? e.label : "",
		helpText: typeof e.helpText == "string" ? e.helpText : "",
		helpLinks: u(e.helpLinks),
		tier: e.tier === "advanced" ? "advanced" : "standard",
		group: typeof e.group == "string" ? e.group : "",
		enum: (t = e.enum, Array.isArray(t) ? t.filter((e) => typeof e == "string") : null),
		enumLabels: d(e.enumLabels),
		optionHelp: d(e.optionHelp),
		minimum: f(e.minimum),
		maximum: f(e.maximum),
		default: e.default,
		secret: e.secret === !0,
		restart: e.restart === !0
	};
	return typeof e.groupLabel == "string" && e.groupLabel !== "" && (n.groupLabel = e.groupLabel), n;
}
// src/stores/useSettingsPrefs.ts
var m = "phlix-settings-prefs", h = { advancedMode: !1 };
function g() {
	if (typeof localStorage > "u") return { ...h };
	try {
		let e = localStorage.getItem(m);
		if (!e) return { ...h };
		let t = JSON.parse(e);
		return {
			...h,
			...t
		};
	} catch {
		return { ...h };
	}
}
var _ = i("phlix-settings-prefs", () => {
	let e = g(), t = n(e.advancedMode);
	return r(function() {
		return { advancedMode: t.value };
	}, (e) => {
		if (typeof localStorage < "u") try {
			localStorage.setItem(m, JSON.stringify(e));
		} catch {}
	}, { deep: !0 }), {
		advancedMode: t,
		setAdvancedMode: function(e) {
			t.value = e;
		},
		toggleAdvancedMode: function() {
			t.value = !t.value;
		}
	};
});
export { o as n, a as r, _ as t };

//# sourceMappingURL=useSettingsPrefs-66MuPrAG.js.map