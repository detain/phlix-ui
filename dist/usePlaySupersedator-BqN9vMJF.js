import { getCurrentScope as e, onScopeDispose as t } from "vue";
// src/composables/usePlaySupersedator.ts
function n() {
	let n = null;
	function r() {
		n?.abort();
		let e = typeof AbortController < "u" ? new AbortController() : null;
		return n = e, {
			signal: e?.signal,
			stale: () => e !== n
		};
	}
	return e() && t(() => {
		n?.abort();
	}), { begin: r };
}
export { n as t };

//# sourceMappingURL=usePlaySupersedator-BqN9vMJF.js.map