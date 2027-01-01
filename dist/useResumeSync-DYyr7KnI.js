import { t as e } from "./rolldown-runtime-BMBA7GOT.js";
import { effectScope as t, getCurrentInstance as n, onUnmounted as r, shallowRef as i, watch as a } from "vue";
import { a as o, i as s, o as c } from "./usePlayerStore-B4pFNiYr.js";
import { r as l } from "./useAuthStore-BJ3CMyif.js";
// src/composables/useResumeSync.ts
var u = /* @__PURE__ */ e({ useResumeSync: () => S });
function d(e) {
	if (typeof e != "string" || e === "") return;
	if (/([Zz]|[+-]\d{2}:?\d{2})$/.test(e)) {
		let t = Date.parse(e);
		return Number.isFinite(t) ? t : void 0;
	}
	let t = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2}):(\d{2})/.exec(e);
	if (t) {
		let e = Date.UTC(Number(t[1]), Number(t[2]) - 1, Number(t[3]), Number(t[4]), Number(t[5]), Number(t[6]));
		return Number.isFinite(e) ? e : void 0;
	}
	let n = Date.parse(e);
	return Number.isFinite(n) ? n : void 0;
}
var f = i([]), p = !1, m = 0;
function h() {
	document.visibilityState === "visible" && setTimeout(() => void S().syncResume(), 100);
}
var g = null;
async function _() {
	let e = c(), t = l();
	if (!t.isLoggedIn) return;
	let n = o(t.isLoggedIn, t.user?.id);
	try {
		let r = await t.client.get("/api/v1/users/me/continue-watching");
		if (o(t.isLoggedIn, t.user?.id) !== n) return;
		let i = {}, a = {}, c = [];
		for (let e of r.items ?? []) {
			let t = e.position_ticks;
			if (typeof e.id == "string" && typeof t == "number" && t > 0) {
				i[e.id] = Math.floor(t / s);
				let n = d(e.updated_at);
				n !== void 0 && (a[e.id] = n), c.push(e);
			}
		}
		e.mergeServerResume(i, a), f.value = c;
	} catch {}
}
function v() {
	return g ||= _().finally(() => {
		g = null;
	});
}
var y = null, b = null;
function x(e) {
	if (b === e) return;
	y?.stop(), b = e;
	let n = t();
	y = n, n.run(() => {
		a(() => o(e.isLoggedIn, e.user?.id), () => {
			f.value.length > 0 && (f.value = []);
		}, { flush: "sync" });
	});
}
function S() {
	return n() && (m += 1, r(() => {
		(m = Math.max(0, m - 1)) === 0 && p && (document.removeEventListener("visibilitychange", h), p = !1);
	})), p || (p = !0, document.addEventListener("visibilitychange", h)), x(l()), {
		syncResume: v,
		continueWatchingItems: f
	};
}
export { u as n, S as t };

//# sourceMappingURL=useResumeSync-DYyr7KnI.js.map