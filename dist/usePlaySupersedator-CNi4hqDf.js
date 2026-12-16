import { getCurrentScope as e, onScopeDispose as t } from "vue";
// src/composables/usePlaySupersedator.ts
function n() {
	let n = null;
	return e() && t(() => {
		n?.abort();
	}), { begin: function() {
		n?.abort();
		let e = typeof AbortController < "u" ? new AbortController() : null;
		return n = e, {
			signal: e?.signal,
			stale: () => e !== n
		};
	} };
}
export { n as t };

//# sourceMappingURL=usePlaySupersedator-CNi4hqDf.js.map