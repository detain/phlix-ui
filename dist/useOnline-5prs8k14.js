import { onScopeDispose as e, readonly as t, ref as n } from "vue";
// src/composables/useOnline.ts
function r() {
	let r = () => typeof navigator > "u" || navigator.onLine, i = n(r()), a = () => {
		i.value = r();
	};
	return typeof window < "u" && typeof window.addEventListener == "function" && (window.addEventListener("online", a), window.addEventListener("offline", a), e(() => {
		window.removeEventListener("online", a), window.removeEventListener("offline", a);
	})), t(i);
}
export { r as t };

//# sourceMappingURL=useOnline-5prs8k14.js.map