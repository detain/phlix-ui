import { n as e, t } from "./Icon-55iG1rR7.js";
import { i as n, t as r } from "./Kbd-B47x87jw.js";
import { r as i } from "./useFocusTrap-Dq-NVJWl.js";
import { a } from "./usePreferencesStore-CPsVEgRs.js";
import { t as o } from "./useAuthStore-CpJCFphL.js";
import { t as s } from "./useMessages-DSxCHSss.js";
import { Fragment as c, Teleport as ee, Transition as te, computed as l, createBlock as u, createCommentVNode as d, createElementBlock as f, createElementVNode as p, createVNode as m, defineComponent as h, inject as g, normalizeClass as _, onBeforeUnmount as v, onMounted as y, openBlock as b, ref as x, renderList as S, toDisplayString as C, unref as w, useId as T, watch as E, withCtx as D, withModifiers as O } from "vue";
import { useRouter as k } from "vue-router";
// src/components/CommandPalette.vue?vue&type=script&setup=true&lang.ts
var A = ["aria-label"], j = { class: "phlix-cmdk__search" }, ne = [
	"value",
	"aria-controls",
	"aria-activedescendant",
	"aria-label",
	"placeholder"
], re = ["id", "aria-label"], M = {
	key: 0,
	class: "phlix-cmdk__group",
	role: "presentation"
}, N = [
	"id",
	"aria-selected",
	"onClick",
	"onPointermove"
], P = { class: "phlix-cmdk__option-body" }, F = { class: "phlix-cmdk__option-title" }, I = {
	key: 0,
	class: "phlix-cmdk__option-subtitle"
}, L = {
	key: 0,
	class: "phlix-cmdk__empty",
	role: "status",
	"aria-live": "polite"
}, R = /*#__PURE__*/ e(/* @__PURE__ */ h({
	__name: "CommandPalette",
	setup(e) {
		let h = n(), R = k(), z = a(), B = o(), { t: V } = s(), H = x(null), U = x(null), W = T(), G = x(0);
		function K(e) {
			return {
				id: e.id,
				title: e.title,
				subtitle: e.subtitle,
				icon: e.icon,
				shortcut: e.shortcut,
				run: () => h.runId(e.id)
			};
		}
		function q(e) {
			return {
				id: "__search",
				title: V("palette.searchLibrary", { query: e }),
				icon: "search",
				run: () => {
					h.closePalette(), R.push({
						name: "browse",
						query: { search: e }
					});
				}
			};
		}
		let J = l(() => {
			let e = [], t = [], n = (n) => {
				e.push({
					kind: "option",
					item: n,
					index: t.length
				}), t.push(n);
			}, r = h.query.trim();
			if (r) {
				for (let e of h.results) n(K(e));
				return n(q(r)), {
					rows: e,
					options: t
				};
			}
			let i = h.results.filter((e) => h.isRecent(e.id));
			i.length && (e.push({
				kind: "header",
				label: V("palette.recent")
			}), i.forEach((e) => n(K(e))));
			let a = /* @__PURE__ */ new Map();
			for (let e of h.results) {
				if (h.isRecent(e.id)) continue;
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
		}), Y = l(() => J.value.options.length), ie = l(() => Y.value ? `${W}-opt-${G.value}` : void 0);
		E(() => h.query, () => {
			G.value = 0;
		}), E(Y, (e) => {
			G.value > e - 1 && (G.value = Math.max(0, e - 1));
		}), E(() => h.open, (e) => {
			e && (G.value = 0);
		});
		function X() {
			document.getElementById(`${W}-opt-${G.value}`)?.scrollIntoView?.({ block: "nearest" });
		}
		function Z(e) {
			let t = Y.value;
			t && (G.value = (G.value + e + t) % t, X());
		}
		function ae() {
			let e = J.value.options[G.value];
			e && e.run();
		}
		function oe(e) {
			e.run();
		}
		function se(e) {
			switch (e.key) {
				case "ArrowDown":
					e.preventDefault(), Z(1);
					break;
				case "ArrowUp":
					e.preventDefault(), Z(-1);
					break;
				case "Home":
					e.target !== U.value && e.preventDefault(), G.value = 0, X();
					break;
				case "End":
					e.target !== U.value && e.preventDefault(), G.value = Math.max(0, Y.value - 1), X();
					break;
				case "Enter": e.preventDefault(), ae();
			}
		}
		function ce() {
			h.closePalette();
		}
		i(H, l(() => h.open), { onEscape: () => (h.closePalette(), !0) });
		let le = g("phlixCommands", []), ue = [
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
					R.push({ name: "browse" });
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
					R.push({ name: "playlists" });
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
					R.push({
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
					R.push({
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
					R.push({ name: "settings" });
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
					z.theme = "nocturne";
				}
			},
			{
				id: "theme.daylight",
				title: V("palette.themeDaylight"),
				icon: "sun",
				group: V("palette.groupTheme"),
				keywords: ["light", "bright"],
				run: () => {
					z.theme = "daylight";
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
					z.theme = "midnight";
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
					z.density = z.density === "compact" ? "comfortable" : "compact";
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
					z.reducedMotion = z.reducedMotion === "off" ? "auto" : "off";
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
					z.atmosphere = !z.atmosphere;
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
				run: () => z.reset()
			}
		];
		function Q(e = B.isLoggedIn) {
			!e && h.recentIds.length > 0 && h.clearRecents();
		}
		E(() => B.isLoggedIn, Q, { flush: "sync" }), Q();
		let $ = null;
		return y(() => {
			$ = h.register([...ue, ...le]);
		}), v(() => {
			$?.();
		}), (e, n) => (b(), u(ee, { to: "body" }, [m(te, { name: "phlix-cmdk" }, {
			default: D(() => [w(h).open ? (b(), f("div", {
				key: 0,
				class: "phlix-cmdk",
				onPointerdown: O(ce, ["self"])
			}, [p("div", {
				ref_key: "panelEl",
				ref: H,
				class: "phlix-cmdk__panel",
				role: "dialog",
				"aria-modal": "true",
				tabindex: "-1",
				"aria-label": w(V)("palette.title")
			}, [p("div", j, [
				m(t, {
					name: "search",
					class: "phlix-cmdk__search-icon"
				}),
				p("input", {
					ref_key: "searchInputEl",
					ref: U,
					value: w(h).query,
					class: "phlix-cmdk__input",
					type: "text",
					role: "combobox",
					"aria-expanded": "true",
					"aria-controls": w(W),
					"aria-activedescendant": ie.value,
					"aria-autocomplete": "list",
					"aria-label": w(V)("palette.title"),
					placeholder: w(V)("palette.placeholder"),
					autocomplete: "off",
					spellcheck: "false",
					onInput: n[0] ||= (e) => w(h).setQuery(e.target.value),
					onKeydown: se
				}, null, 40, ne),
				m(r, {
					keys: "Esc",
					class: "phlix-cmdk__hint"
				})
			]), p("ul", {
				id: w(W),
				class: "phlix-cmdk__list",
				role: "listbox",
				"aria-label": w(V)("palette.commands")
			}, [(b(!0), f(c, null, S(J.value.rows, (e, n) => (b(), f(c, { key: e.kind === "header" ? `h-${e.label}-${n}` : e.item.id }, [e.kind === "header" ? (b(), f("li", M, C(e.label), 1)) : (b(), f("li", {
				key: 1,
				id: `${w(W)}-opt-${e.index}`,
				class: _(["phlix-cmdk__option", { "is-active": e.index === G.value }]),
				role: "option",
				"aria-selected": e.index === G.value,
				onClick: (t) => oe(e.item),
				onPointermove: (t) => G.value = e.index
			}, [
				m(t, {
					name: e.item.icon ?? "list",
					class: "phlix-cmdk__option-icon"
				}, null, 8, ["name"]),
				p("span", P, [p("span", F, C(e.item.title), 1), e.item.subtitle ? (b(), f("span", I, C(e.item.subtitle), 1)) : d("", !0)]),
				e.item.shortcut ? (b(), u(r, {
					key: 0,
					keys: e.item.shortcut,
					class: "phlix-cmdk__option-kbd"
				}, null, 8, ["keys"])) : d("", !0)
			], 42, N))], 64))), 128)), Y.value ? d("", !0) : (b(), f("li", L, C(w(V)("palette.noResults")), 1))], 8, re)], 8, A)], 32)) : d("", !0)]),
			_: 1
		})]));
	}
}), [["__scopeId", "data-v-08530a80"]]);
export { R as default };

//# sourceMappingURL=CommandPalette-C7GrDA4A.js.map