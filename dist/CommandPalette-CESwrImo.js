import { Fragment as e, Teleport as t, Transition as n, computed as r, createBlock as i, createCommentVNode as a, createElementBlock as o, createElementVNode as s, createVNode as c, defineComponent as l, inject as u, normalizeClass as ee, onBeforeUnmount as d, onMounted as f, openBlock as p, ref as m, renderList as h, toDisplayString as g, unref as _, useId as v, watch as y, withCtx as b, withModifiers as x } from "vue";
import { useRouter as S } from "vue-router";
import { d as C, f as w } from "./messages-DNOvS52D.js";
import { a as T, n as E, t as D } from "./Kbd-4GxaeoKd.js";
import { i as te } from "./useFocusTrap-DfJZHafb.js";
import { a as ne } from "./usePreferencesStore-DCF7U7J6.js";
import { t as re } from "./useAuthStore-wzXJJbqD.js";
import { t as ie } from "./useToastStore-C-q9iRWV.js";
import { n as ae } from "./useMessages-CyjUQgsH.js";
// src/components/CommandPalette.vue?vue&type=script&setup=true&lang.ts
var oe = ["aria-label"], O = { class: "phlix-cmdk__search" }, k = [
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
}, L = /*#__PURE__*/ w(/* @__PURE__ */ l({
	__name: "CommandPalette",
	setup(l) {
		let w = T(), L = S(), R = ne(), z = re(), B = ie(), { t: V } = ae(), H = m(null), U = m(null), W = v(), G = m(0);
		function K(e) {
			return {
				id: e.id,
				title: e.title,
				subtitle: e.subtitle,
				icon: e.icon,
				shortcut: e.shortcut,
				run: () => w.runId(e.id)
			};
		}
		let q = r(() => {
			let e = [], t = [], n = (n) => {
				e.push({
					kind: "option",
					item: n,
					index: t.length
				}), t.push(n);
			}, r = w.query.trim();
			if (r) {
				for (let e of w.results) n(K(e));
				return n(function(e) {
					return {
						id: "__search",
						title: V("palette.searchLibrary", { query: e }),
						icon: "search",
						run: () => {
							w.closePalette(), L.push({
								name: "browse",
								query: { search: e }
							});
						}
					};
				}(r)), {
					rows: e,
					options: t
				};
			}
			let i = w.results.filter((e) => w.isRecent(e.id));
			i.length && (e.push({
				kind: "header",
				label: V("palette.recent")
			}), i.forEach((e) => n(K(e))));
			let a = /* @__PURE__ */ new Map();
			for (let e of w.results) {
				if (w.isRecent(e.id)) continue;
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
		}), J = r(() => q.value.options.length), se = r(() => J.value ? `${W}-opt-${G.value}` : void 0);
		y(() => w.query, () => {
			G.value = 0;
		}), y(J, (e) => {
			G.value > e - 1 && (G.value = Math.max(0, e - 1));
		}), y(() => w.open, (e) => {
			e && (G.value = 0);
		});
		function Y() {
			document.getElementById(`${W}-opt-${G.value}`)?.scrollIntoView?.({ block: "nearest" });
		}
		function X(e) {
			let t = J.value;
			t && (G.value = (G.value + e + t) % t, Y());
		}
		function ce() {
			let e = q.value.options[G.value];
			e && e.run();
		}
		function Z(e) {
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
				case "Enter": e.preventDefault(), ce();
			}
		}
		function le() {
			w.closePalette();
		}
		te(H, r(() => w.open), { onEscape: () => (w.closePalette(), !0) });
		let ue = u(E) ?? u("phlixCommands", []);
		y(() => w.lastError, (e) => {
			e && B.error(e.title, { message: e.message });
		});
		let de = [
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
			!e && w.recentIds.length > 0 && w.clearRecents();
		}
		y(() => z.isLoggedIn, Q, { flush: "sync" }), Q();
		let $ = null;
		return f(() => {
			$ = w.register([...de, ...ue]);
		}), d(() => {
			$?.();
		}), (r, l) => (p(), i(t, { to: "body" }, [c(n, { name: "phlix-cmdk" }, {
			default: b(() => [_(w).open ? (p(), o("div", {
				key: 0,
				class: "phlix-cmdk",
				onPointerdown: x(le, ["self"])
			}, [s("div", {
				ref_key: "panelEl",
				ref: H,
				class: "phlix-cmdk__panel",
				role: "dialog",
				"aria-modal": "true",
				tabindex: "-1",
				"aria-label": _(V)("palette.title")
			}, [s("div", O, [
				c(C, {
					name: "search",
					class: "phlix-cmdk__search-icon"
				}),
				s("input", {
					ref_key: "searchInputEl",
					ref: U,
					value: _(w).query,
					class: "phlix-cmdk__input",
					type: "text",
					role: "combobox",
					"aria-expanded": "true",
					"aria-controls": _(W),
					"aria-activedescendant": se.value,
					"aria-autocomplete": "list",
					"aria-label": _(V)("palette.title"),
					placeholder: _(V)("palette.placeholder"),
					autocomplete: "off",
					spellcheck: "false",
					onInput: l[0] ||= (e) => _(w).setQuery(e.target.value),
					onKeydown: Z
				}, null, 40, k),
				c(D, {
					keys: "Esc",
					class: "phlix-cmdk__hint"
				})
			]), s("ul", {
				id: _(W),
				class: "phlix-cmdk__list",
				role: "listbox",
				"aria-label": _(V)("palette.commands")
			}, [(p(!0), o(e, null, h(q.value.rows, (t, n) => (p(), o(e, { key: t.kind === "header" ? `h-${t.label}-${n}` : t.item.id }, [t.kind === "header" ? (p(), o("li", j, g(t.label), 1)) : (p(), o("li", {
				key: 1,
				id: `${_(W)}-opt-${t.index}`,
				class: ee(["phlix-cmdk__option", { "is-active": t.index === G.value }]),
				role: "option",
				"aria-selected": t.index === G.value,
				onClick: (e) => (t.item.run(), void 0),
				onPointermove: (e) => G.value = t.index
			}, [
				c(C, {
					name: t.item.icon ?? "list",
					class: "phlix-cmdk__option-icon"
				}, null, 8, ["name"]),
				s("span", N, [s("span", P, g(t.item.title), 1), t.item.subtitle ? (p(), o("span", F, g(t.item.subtitle), 1)) : a("", !0)]),
				t.item.shortcut ? (p(), i(D, {
					key: 0,
					keys: t.item.shortcut,
					class: "phlix-cmdk__option-kbd"
				}, null, 8, ["keys"])) : a("", !0)
			], 42, M))], 64))), 128)), J.value ? a("", !0) : (p(), o("li", I, g(_(V)("palette.noResults")), 1))], 8, A)], 8, oe)], 32)) : a("", !0)]),
			_: 1
		})]));
	}
}), [["__scopeId", "data-v-0a656d8f"]]);
export { L as default };

//# sourceMappingURL=CommandPalette-CESwrImo.js.map