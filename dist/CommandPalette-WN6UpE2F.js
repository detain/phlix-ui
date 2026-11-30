import { n as e, t } from "./Icon-55iG1rR7.js";
import { a as n, n as r, t as i } from "./Kbd-pk8zyn_a.js";
import { r as a } from "./useFocusTrap-Dq-NVJWl.js";
import { a as o } from "./usePreferencesStore-DpCTZhsN.js";
import { t as ee } from "./useAuthStore-D9AUzvBI.js";
import { t as s } from "./useToastStore-C4gUSEOn.js";
import { n as c } from "./useMessages-C6kR2SzQ.js";
import { Fragment as l, Teleport as u, Transition as d, computed as f, createBlock as p, createCommentVNode as m, createElementBlock as h, createElementVNode as g, createVNode as _, defineComponent as v, inject as y, normalizeClass as b, onBeforeUnmount as x, onMounted as S, openBlock as C, ref as w, renderList as T, toDisplayString as E, unref as D, useId as te, watch as O, withCtx as ne, withModifiers as re } from "vue";
import { useRouter as ie } from "vue-router";
// src/components/CommandPalette.vue?vue&type=script&setup=true&lang.ts
var ae = ["aria-label"], oe = { class: "phlix-cmdk__search" }, k = [
	"value",
	"aria-controls",
	"aria-activedescendant",
	"aria-label",
	"placeholder"
], A = ["id", "aria-label"], j = {
	key: 0,
	class: "phlix-cmdk__group",
	role: "presentation"
}, M = [
	"id",
	"aria-selected",
	"onClick",
	"onPointermove"
], N = { class: "phlix-cmdk__option-body" }, P = { class: "phlix-cmdk__option-title" }, F = {
	key: 0,
	class: "phlix-cmdk__option-subtitle"
}, I = {
	key: 0,
	class: "phlix-cmdk__empty",
	role: "status",
	"aria-live": "polite"
}, L = /*#__PURE__*/ e(/* @__PURE__ */ v({
	__name: "CommandPalette",
	setup(e) {
		let v = n(), L = ie(), R = o(), z = ee(), B = s(), { t: V } = c(), H = w(null), U = w(null), W = te(), G = w(0);
		function K(e) {
			return {
				id: e.id,
				title: e.title,
				subtitle: e.subtitle,
				icon: e.icon,
				shortcut: e.shortcut,
				run: () => v.runId(e.id)
			};
		}
		function se(e) {
			return {
				id: "__search",
				title: V("palette.searchLibrary", { query: e }),
				icon: "search",
				run: () => {
					v.closePalette(), L.push({
						name: "browse",
						query: { search: e }
					});
				}
			};
		}
		let q = f(() => {
			let e = [], t = [], n = (n) => {
				e.push({
					kind: "option",
					item: n,
					index: t.length
				}), t.push(n);
			}, r = v.query.trim();
			if (r) {
				for (let e of v.results) n(K(e));
				return n(se(r)), {
					rows: e,
					options: t
				};
			}
			let i = v.results.filter((e) => v.isRecent(e.id));
			i.length && (e.push({
				kind: "header",
				label: V("palette.recent")
			}), i.forEach((e) => n(K(e))));
			let a = /* @__PURE__ */ new Map();
			for (let e of v.results) {
				if (v.isRecent(e.id)) continue;
				let t = e.group ?? V("palette.commands"), n = a.get(t);
				n ? n.push(e) : a.set(t, [e]);
			}
			for (let [t, r] of a) e.push({
				kind: "header",
				label: t
			}), r.forEach((e) => n(K(e)));
			return {
				rows: e,
				options: t
			};
		}), J = f(() => q.value.options.length), ce = f(() => J.value ? `${W}-opt-${G.value}` : void 0);
		O(() => v.query, () => {
			G.value = 0;
		}), O(J, (e) => {
			G.value > e - 1 && (G.value = Math.max(0, e - 1));
		}), O(() => v.open, (e) => {
			e && (G.value = 0);
		});
		function Y() {
			document.getElementById(`${W}-opt-${G.value}`)?.scrollIntoView?.({ block: "nearest" });
		}
		function X(e) {
			let t = J.value;
			t && (G.value = (G.value + e + t) % t, Y());
		}
		function le() {
			let e = q.value.options[G.value];
			e && e.run();
		}
		function ue(e) {
			e.run();
		}
		function de(e) {
			switch (e.key) {
				case "ArrowDown":
					e.preventDefault(), X(1);
					break;
				case "ArrowUp":
					e.preventDefault(), X(-1);
					break;
				case "Home":
					e.target !== U.value && e.preventDefault(), G.value = 0, Y();
					break;
				case "End":
					e.target !== U.value && e.preventDefault(), G.value = Math.max(0, J.value - 1), Y();
					break;
				case "Enter": e.preventDefault(), le();
			}
		}
		function Z() {
			v.closePalette();
		}
		a(H, f(() => v.open), { onEscape: () => (v.closePalette(), !0) });
		let fe = y(r) ?? y("phlixCommands", []);
		O(() => v.lastError, (e) => {
			e && B.error(e.title, { message: e.message });
		});
		let pe = [
			{
				id: "nav.browse",
				title: V("palette.goToBrowse"),
				icon: "film",
				group: V("palette.groupNavigation"),
				keywords: [
					"home",
					"library",
					"media"
				],
				priority: 0,
				run: () => {
					L.push({ name: "browse" });
				}
			},
			{
				id: "nav.playlists",
				title: V("shell.playlists"),
				icon: "list",
				group: V("palette.groupNavigation"),
				keywords: [
					"playlist",
					"collections",
					"queue",
					"manage"
				],
				run: () => {
					L.push({ name: "playlists" });
				}
			},
			{
				id: "nav.settings.security",
				title: V("palette.goToSecuritySettings"),
				icon: "key",
				group: V("palette.groupNavigation"),
				keywords: [
					"passkey",
					"webauthn",
					"password"
				],
				run: () => {
					L.push({
						name: "settings",
						query: { tab: "security" }
					});
				}
			},
			{
				id: "nav.settings.sessions",
				title: V("palette.goToSessionSettings"),
				icon: "monitor",
				group: V("palette.groupNavigation"),
				keywords: [
					"devices",
					"logins",
					"sign out"
				],
				run: () => {
					L.push({
						name: "settings",
						query: { tab: "sessions" }
					});
				}
			},
			{
				id: "nav.settings",
				title: V("palette.goToSettings"),
				icon: "settings",
				group: V("palette.groupNavigation"),
				keywords: [
					"preferences",
					"config",
					"options"
				],
				priority: 1,
				run: () => {
					L.push({ name: "settings" });
				}
			},
			{
				id: "theme.nocturne",
				title: V("palette.themeNocturne"),
				icon: "moon",
				group: V("palette.groupTheme"),
				keywords: [
					"dark",
					"amber",
					"cinema"
				],
				run: () => {
					R.theme = "nocturne";
				}
			},
			{
				id: "theme.daylight",
				title: V("palette.themeDaylight"),
				icon: "sun",
				group: V("palette.groupTheme"),
				keywords: ["light", "bright"],
				run: () => {
					R.theme = "daylight";
				}
			},
			{
				id: "theme.midnight",
				title: V("palette.themeMidnight"),
				icon: "monitor",
				group: V("palette.groupTheme"),
				keywords: [
					"oled",
					"black",
					"contrast"
				],
				run: () => {
					R.theme = "midnight";
				}
			},
			{
				id: "pref.density",
				title: V("palette.toggleDensity"),
				icon: "list",
				group: V("palette.groupPreferences"),
				keywords: [
					"compact",
					"comfortable",
					"spacing"
				],
				run: () => {
					R.density = R.density === "compact" ? "comfortable" : "compact";
				}
			},
			{
				id: "pref.motion",
				title: V("palette.toggleReducedMotion"),
				icon: "speed",
				group: V("palette.groupPreferences"),
				keywords: [
					"animation",
					"accessibility",
					"a11y"
				],
				run: () => {
					R.reducedMotion = R.reducedMotion === "off" ? "auto" : "off";
				}
			},
			{
				id: "pref.atmosphere",
				title: V("palette.toggleAtmosphere"),
				icon: "star",
				group: V("palette.groupPreferences"),
				keywords: [
					"grain",
					"vignette",
					"glow",
					"ambient"
				],
				run: () => {
					R.atmosphere = !R.atmosphere;
				}
			},
			{
				id: "pref.reset",
				title: V("palette.resetPreferences"),
				icon: "rewind",
				group: V("palette.groupPreferences"),
				keywords: [
					"default",
					"clear",
					"restore"
				],
				run: () => R.reset()
			}
		];
		function Q(e = z.isLoggedIn) {
			!e && v.recentIds.length > 0 && v.clearRecents();
		}
		O(() => z.isLoggedIn, Q, { flush: "sync" }), Q();
		let $ = null;
		return S(() => {
			$ = v.register([...pe, ...fe]);
		}), x(() => {
			$?.();
		}), (e, n) => (C(), p(u, { to: "body" }, [_(d, { name: "phlix-cmdk" }, {
			default: ne(() => [D(v).open ? (C(), h("div", {
				key: 0,
				class: "phlix-cmdk",
				onPointerdown: re(Z, ["self"])
			}, [g("div", {
				ref_key: "panelEl",
				ref: H,
				class: "phlix-cmdk__panel",
				role: "dialog",
				"aria-modal": "true",
				tabindex: "-1",
				"aria-label": D(V)("palette.title")
			}, [g("div", oe, [
				_(t, {
					name: "search",
					class: "phlix-cmdk__search-icon"
				}),
				g("input", {
					ref_key: "searchInputEl",
					ref: U,
					value: D(v).query,
					class: "phlix-cmdk__input",
					type: "text",
					role: "combobox",
					"aria-expanded": "true",
					"aria-controls": D(W),
					"aria-activedescendant": ce.value,
					"aria-autocomplete": "list",
					"aria-label": D(V)("palette.title"),
					placeholder: D(V)("palette.placeholder"),
					autocomplete: "off",
					spellcheck: "false",
					onInput: n[0] ||= (e) => D(v).setQuery(e.target.value),
					onKeydown: de
				}, null, 40, k),
				_(i, {
					keys: "Esc",
					class: "phlix-cmdk__hint"
				})
			]), g("ul", {
				id: D(W),
				class: "phlix-cmdk__list",
				role: "listbox",
				"aria-label": D(V)("palette.commands")
			}, [(C(!0), h(l, null, T(q.value.rows, (e, n) => (C(), h(l, { key: e.kind === "header" ? `h-${e.label}-${n}` : e.item.id }, [e.kind === "header" ? (C(), h("li", j, E(e.label), 1)) : (C(), h("li", {
				key: 1,
				id: `${D(W)}-opt-${e.index}`,
				class: b(["phlix-cmdk__option", { "is-active": e.index === G.value }]),
				role: "option",
				"aria-selected": e.index === G.value,
				onClick: (t) => ue(e.item),
				onPointermove: (t) => G.value = e.index
			}, [
				_(t, {
					name: e.item.icon ?? "list",
					class: "phlix-cmdk__option-icon"
				}, null, 8, ["name"]),
				g("span", N, [g("span", P, E(e.item.title), 1), e.item.subtitle ? (C(), h("span", F, E(e.item.subtitle), 1)) : m("", !0)]),
				e.item.shortcut ? (C(), p(i, {
					key: 0,
					keys: e.item.shortcut,
					class: "phlix-cmdk__option-kbd"
				}, null, 8, ["keys"])) : m("", !0)
			], 42, M))], 64))), 128)), J.value ? m("", !0) : (C(), h("li", I, E(D(V)("palette.noResults")), 1))], 8, A)], 8, ae)], 32)) : m("", !0)]),
			_: 1
		})]));
	}
}), [["__scopeId", "data-v-3cad7a1e"]]);
export { L as default };

//# sourceMappingURL=CommandPalette-WN6UpE2F.js.map