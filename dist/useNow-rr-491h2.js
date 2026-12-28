import { getCurrentScope as e, onScopeDispose as t, ref as n } from "vue";
// src/composables/useNow.ts
var r = 1e3, i = null, a = null, o = 0;
function s() {
	i !== null && (i.value = Date.now());
}
function c() {
	return i === null && (i = n(Date.now())), i.value = Date.now(), e() !== void 0 && typeof window < "u" && (o += 1, a === null && (a = setInterval(s, r)), t(() => {
		--o === 0 && a !== null && (clearInterval(a), a = null);
	})), i;
}
export { c as n, r as t };

//# sourceMappingURL=useNow-rr-491h2.js.map