import { n as e } from "./messages-Ca6dwCDv.js";
import { inject as t } from "vue";
// src/composables/useMessages.ts
var n = [
	"en",
	"es",
	"fr",
	"de",
	"it",
	"pt_BR",
	"ja"
], r = [
	"ar",
	"he",
	"fa",
	"ur"
];
function i(e) {
	let t = e.split(/[-_]/)[0].toLowerCase();
	return r.includes(t) ? "rtl" : "ltr";
}
function a(e) {
	let t = (typeof e == "string" && n.includes(e) ? e : "en").replace(/_/g, "-");
	return {
		lang: t,
		dir: i(t)
	};
}
function o(e) {
	if (typeof document > "u" || typeof document.documentElement?.setAttribute != "function") return;
	let t = document.documentElement, { lang: n, dir: r } = a(e);
	t.getAttribute("lang") !== n && t.setAttribute("lang", n), t.getAttribute("dir") !== r && t.setAttribute("dir", r);
}
function s() {
	let n = t("phlixConfig", null);
	return o(n?.locale), { t: e(n?.messages) };
}
export { s as n, o as t };

//# sourceMappingURL=useMessages-ToYaSjFX.js.map