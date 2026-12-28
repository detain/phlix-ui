import { t as e } from "./messages-gy5MheNA.js";
import { L as t, M as n } from "./client-Cz-l53gn.js";
import { n as r } from "./boundaries-zt7MVFMe.js";
import { ref as i, watch as a } from "vue";
import { defineStore as o } from "pinia";
// src/api/admin/settings.ts
var s = "***", c = class {
	constructor(e) {
		t(this, "client", void 0), this.client = e;
	}
	async get() {
		let { data: e } = await this.client.get("/api/v1/admin/settings");
		return {
			settings: r(e?.settings) ? e.settings : {},
			overridden: Array.isArray(e?.overridden) ? e.overridden : [],
			types: u(e?.types),
			meta: d(e?.meta),
			secretStatus: l(e?.secretStatus)
		};
	}
	async save(e) {
		let { data: t } = await this.client.put("/api/v1/admin/settings", { settings: e });
		return {
			settings: r(t?.settings) ? t.settings : {},
			overridden: Array.isArray(t?.overridden) ? t.overridden : []
		};
	}
	async restartServer() {
		let t = await this.client.post("/api/v1/admin/restart", {}), r = typeof t?.message == "string" && t.message !== "" ? t.message : null, i = typeof t?.error == "string" && t.error !== "" ? t.error : null;
		if (t?.success !== !0) throw new n(r ?? i ?? e.errors.requestFailed, 200, t ?? null);
		return {
			success: !0,
			message: r ?? "Restart signal sent"
		};
	}
};
function l(e) {
	if (!r(e)) return {};
	let t = {};
	for (let [n, i] of Object.entries(e)) r(i) && (t[n] = {
		set: i.set === !0,
		length: typeof i.length == "number" && Number.isFinite(i.length) ? i.length : 0
	});
	return t;
}
function u(e) {
	if (!r(e)) return {};
	let t = {};
	for (let [n, r] of Object.entries(e)) typeof r == "string" && (t[n] = r);
	return t;
}
function d(e) {
	if (!r(e)) return {};
	let t = {};
	for (let [n, i] of Object.entries(e)) r(i) && (t[n] = h(i));
	return t;
}
function f(e) {
	if (!Array.isArray(e)) return [];
	let t = [];
	for (let n of e) r(n) && typeof n.text == "string" && typeof n.url == "string" && t.push({
		text: n.text,
		url: n.url
	});
	return t;
}
function p(e) {
	if (!r(e)) return null;
	let t = {};
	for (let [n, r] of Object.entries(e)) typeof r == "string" && (t[n] = r);
	return t;
}
function m(e) {
	return typeof e == "number" && Number.isFinite(e) ? e : null;
}
function h(e) {
	var t;
	let n = {
		label: typeof e.label == "string" ? e.label : "",
		helpText: typeof e.helpText == "string" ? e.helpText : "",
		helpLinks: f(e.helpLinks),
		tier: e.tier === "advanced" ? "advanced" : "standard",
		group: typeof e.group == "string" ? e.group : "",
		enum: (t = e.enum, Array.isArray(t) ? t.filter((e) => typeof e == "string") : null),
		enumLabels: p(e.enumLabels),
		optionHelp: p(e.optionHelp),
		minimum: m(e.minimum),
		maximum: m(e.maximum),
		default: e.default,
		secret: e.secret === !0,
		restart: e.restart === !0
	};
	return typeof e.groupLabel == "string" && e.groupLabel !== "" && (n.groupLabel = e.groupLabel), n;
}
// src/stores/useSettingsPrefs.ts
var g = "phlix-settings-prefs", _ = { advancedMode: !1 };
function v() {
	if (typeof localStorage > "u") return { ..._ };
	try {
		let e = localStorage.getItem(g);
		if (!e) return { ..._ };
		let t = JSON.parse(e);
		return {
			..._,
			...t
		};
	} catch {
		return { ..._ };
	}
}
var y = o("phlix-settings-prefs", () => {
	let e = v(), t = i(e.advancedMode);
	return a(function() {
		return { advancedMode: t.value };
	}, (e) => {
		if (typeof localStorage < "u") try {
			localStorage.setItem(g, JSON.stringify(e));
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
export { c as n, s as r, y as t };

//# sourceMappingURL=useSettingsPrefs-Cf7VCAsT.js.map