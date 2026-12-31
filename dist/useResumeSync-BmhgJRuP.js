import { t as e } from "./rolldown-runtime-BMBA7GOT.js";
import { getCurrentInstance as t, onUnmounted as n, shallowRef as r } from "vue";
import { a as i, i as a } from "./usePlayerStore-86lwh__m.js";
import { t as o } from "./useAuthStore-DiQ0Wpdx.js";
// src/composables/useResumeSync.ts
var s = /* @__PURE__ */ e({ useResumeSync: () => h }), c = r([]), l = !1, u = 0;
function d() {
	document.visibilityState === "visible" && setTimeout(() => void h().syncResume(), 100);
}
var f = null;
async function p() {
	let e = i(), t = o();
	if (t.isLoggedIn) try {
		let n = await t.client.get("/api/v1/users/me/continue-watching"), r = {}, i = [];
		for (let e of n.items ?? []) {
			let t = e.position_ticks;
			typeof e.id == "string" && typeof t == "number" && t > 0 && (r[e.id] = Math.floor(t / a), i.push(e));
		}
		e.mergeServerResume(r), c.value = i;
	} catch {}
}
function m() {
	return f ||= p().finally(() => {
		f = null;
	});
}
function h() {
	return t() && (u += 1, n(() => {
		(u = Math.max(0, u - 1)) === 0 && l && (document.removeEventListener("visibilitychange", d), l = !1);
	})), l || (l = !0, document.addEventListener("visibilitychange", d)), {
		syncResume: m,
		continueWatchingItems: c
	};
}
export { s as n, h as t };

//# sourceMappingURL=useResumeSync-BmhgJRuP.js.map