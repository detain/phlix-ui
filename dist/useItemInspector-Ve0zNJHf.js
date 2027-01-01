import { ref as e } from "vue";
// src/composables/useItemInspector.ts
function t() {
	let t = e(null), n = e(!1);
	return {
		inspectorItem: t,
		inspectorOpen: n,
		openInspector: function(e) {
			t.value = e, n.value = !0;
		}
	};
}
export { t };

//# sourceMappingURL=useItemInspector-Ve0zNJHf.js.map