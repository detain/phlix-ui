import { t as e } from "./rolldown-runtime-BMBA7GOT.js";
import { defineStore as t } from "pinia";
import { ref as n } from "vue";
// src/stores/usePlayerUiStore.ts
var r = /* @__PURE__ */ e({ usePlayerUiStore: () => i }), i = t("phlix-player-ui", () => {
	let e = n(!1);
	return {
		theaterActive: e,
		setTheaterActive: function(t) {
			e.value = t;
		},
		reset: function() {
			e.value = !1;
		}
	};
});
export { r as n, i as t };

//# sourceMappingURL=usePlayerUiStore-DhKUwoxd.js.map