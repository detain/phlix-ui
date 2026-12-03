import { computed as e, ref as t } from "vue";
import { defineStore as n } from "pinia";
// src/stores/useServerStore.ts
var r = "phlix.currentServerId", i = "phlix.currentServerName", a = "phlix.currentServerUrl";
function o(e) {
	if (typeof window > "u") return null;
	try {
		return window.localStorage.getItem(e);
	} catch {
		return null;
	}
}
function s(e, t) {
	if (typeof window < "u") try {
		t === null ? window.localStorage.removeItem(e) : window.localStorage.setItem(e, t);
	} catch {}
}
var c = n("server", () => {
	let n = t(o(r)), c = t(o(i)), l = t(o(a)), u = t(0), d = e(() => n.value !== null);
	function f(e, t, o) {
		e !== n.value && (u.value += 1), n.value = e, c.value = t ?? null, l.value = o && o !== "" ? o : null, s(r, e), s(i, t ?? null), s(a, l.value);
	}
	function p() {
		n.value !== null && (u.value += 1), n.value = null, c.value = null, l.value = null, s(r, null), s(i, null), s(a, null);
	}
	return {
		currentServerId: n,
		currentServerName: c,
		currentServerUrl: l,
		hasCurrent: d,
		epoch: u,
		setCurrent: f,
		clear: p
	};
});
export { i as n, c as r, r as t };

//# sourceMappingURL=useServerStore-B8--N3pj.js.map