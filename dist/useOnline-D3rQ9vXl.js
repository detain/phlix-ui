import { computed as e, onScopeDispose as t, readonly as n, ref as r } from "vue";
import { defineStore as i } from "pinia";
// src/stores/useServerStore.ts
var a = "phlix.currentServerId", o = "phlix.currentServerName", s = "phlix.currentServerUrl";
function c(e) {
	if (typeof window > "u") return null;
	try {
		return window.localStorage.getItem(e);
	} catch {
		return null;
	}
}
function l(e, t) {
	if (typeof window < "u") try {
		t === null ? window.localStorage.removeItem(e) : window.localStorage.setItem(e, t);
	} catch {}
}
var u = i("server", () => {
	let t = r(c(a)), n = r(c(o)), i = r(c(s)), u = e(() => t.value !== null);
	function d(e, r, c) {
		t.value = e, n.value = r ?? null, i.value = c && c !== "" ? c : null, l(a, e), l(o, r ?? null), l(s, i.value);
	}
	function f() {
		t.value = null, n.value = null, i.value = null, l(a, null), l(o, null), l(s, null);
	}
	return {
		currentServerId: t,
		currentServerName: n,
		currentServerUrl: i,
		hasCurrent: u,
		setCurrent: d,
		clear: f
	};
});
// src/composables/useOnline.ts
function d() {
	let e = () => typeof navigator > "u" || navigator.onLine, i = r(e()), a = () => {
		i.value = e();
	};
	return typeof window < "u" && typeof window.addEventListener == "function" && (window.addEventListener("online", a), window.addEventListener("offline", a), t(() => {
		window.removeEventListener("online", a), window.removeEventListener("offline", a);
	})), n(i);
}
export { u as i, a as n, o as r, d as t };

//# sourceMappingURL=useOnline-D3rQ9vXl.js.map