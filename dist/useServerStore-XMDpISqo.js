import { defineStore as e } from "pinia";
import { computed as t, ref as n } from "vue";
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
var c = e("server", () => {
	let e = n(o(r)), c = n(o(i)), l = n(o(a)), u = n(0);
	return {
		currentServerId: e,
		currentServerName: c,
		currentServerUrl: l,
		hasCurrent: t(() => e.value !== null),
		epoch: u,
		setCurrent: function(t, n, o) {
			t !== e.value && (u.value += 1), e.value = t, c.value = n ?? null, l.value = o && o !== "" ? o : null, s(r, t), s(i, n ?? null), s(a, l.value);
		},
		clear: function() {
			e.value !== null && (u.value += 1), e.value = null, c.value = null, l.value = null, s(r, null), s(i, null), s(a, null);
		}
	};
});
export { i as n, c as r, r as t };

//# sourceMappingURL=useServerStore-XMDpISqo.js.map