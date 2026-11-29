import { O as e } from "./client-CYiLOVY3.js";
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
			types: t(e?.types) ? e.types : {},
			meta: t(e?.meta) ? e.meta : {},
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
// src/stores/useSettingsPrefs.ts
var c = "phlix-settings-prefs", l = { advancedMode: !1 };
function u() {
	if (typeof localStorage > "u") return { ...l };
	try {
		let e = localStorage.getItem(c);
		if (!e) return { ...l };
		let t = JSON.parse(e);
		return {
			...l,
			...t
		};
	} catch {
		return { ...l };
	}
}
var d = i("phlix-settings-prefs", () => {
	let e = u(), t = n(e.advancedMode);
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
			localStorage.setItem(c, JSON.stringify(e));
		} catch {}
	}, { deep: !0 }), {
		advancedMode: t,
		setAdvancedMode: i,
		toggleAdvancedMode: a
	};
});
export { o as n, a as r, d as t };

//# sourceMappingURL=useSettingsPrefs-tHN6iIHR.js.map