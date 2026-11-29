import { n as e, t } from "./Icon-55iG1rR7.js";
import { i as n, t as r } from "./Kbd-B47x87jw.js";
import { r as i } from "./useFocusTrap-E5Dlvg_B.js";
import { a } from "./usePreferencesStore-CPsVEgRs.js";
import { t as o } from "./useMessages-DSxCHSss.js";
import { Fragment as s, Teleport as c, Transition as l, computed as u, createBlock as d, createCommentVNode as f, createElementBlock as p, createElementVNode as m, createVNode as h, defineComponent as g, inject as _, normalizeClass as v, onBeforeUnmount as y, onMounted as b, openBlock as x, ref as S, renderList as C, toDisplayString as w, unref as T, useId as E, watch as D, withCtx as O, withModifiers as k } from "vue";
import { useRouter as A } from "vue-router";
// src/components/CommandPalette.vue?vue&type=script&setup=true&lang.ts
var ee = ["aria-label"], te = { class: "phlix-cmdk__search" }, j = [
	"value",
	"aria-controls",
	"aria-activedescendant",
	"aria-label",
	"placeholder"
], M = ["id", "aria-label"], N = {
	key: 0,
	class: "phlix-cmdk__group",
	role: "presentation"
}, P = [
	"id",
	"aria-selected",
	"onClick",
	"onPointermove"
], F = { class: "phlix-cmdk__option-body" }, I = { class: "phlix-cmdk__option-title" }, L = {
	key: 0,
	class: "phlix-cmdk__option-subtitle"
}, R = {
	key: 0,
	class: "phlix-cmdk__empty",
	role: "status",
	"aria-live": "polite"
}, z = /*#__PURE__*/ e(/* @__PURE__ */ g({
	__name: "CommandPalette",
	setup(e) {
		let g = n(), z = A(), B = a(), { t: V } = o(), H = S(null), U = S(null), W = E(), G = S(0);
		function K(e) {
			return {
				id: e.id,
				title: e.title,
				subtitle: e.subtitle,
				icon: e.icon,
				shortcut: e.shortcut,
				run: () => g.runId(e.id)
			};
		}
		function q(e) {
			return {
				id: "__search",
				title: V("palette.searchLibrary", { query: e }),
				icon: "search",
				run: () => {
					g.closePalette(), z.push({
						name: "browse",
						query: { search: e }
					});
				}
			};
		}
		let J = u(() => {
			let e = [], t = [], n = (n) => {
				e.push({
					kind: "option",
					item: n,
					index: t.length
				}), t.push(n);
			}, r = g.query.trim();
			if (r) {
				for (let e of g.results) n(K(e));
				return n(q(r)), {
					rows: e,
					options: t
				};
			}
			let i = g.results.filter((e) => g.isRecent(e.id));
			i.length && (e.push({
				kind: "header",
				label: V("palette.recent")
			}), i.forEach((e) => n(K(e))));
			let a = /* @__PURE__ */ new Map();
			for (let e of g.results) {
				if (g.isRecent(e.id)) continue;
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
		}), Y = u(() => J.value.options.length), X = u(() => Y.value ? `${W}-opt-${G.value}` : void 0);
		D(() => g.query, () => {
			G.value = 0;
		}), D(Y, (e) => {
			G.value > e - 1 && (G.value = Math.max(0, e - 1));
		}), D(() => g.open, (e) => {
			e && (G.value = 0);
		});
		function Z() {
			document.getElementById(`${W}-opt-${G.value}`)?.scrollIntoView?.({ block: "nearest" });
		}
		function Q(e) {
			let t = Y.value;
			t && (G.value = (G.value + e + t) % t, Z());
		}
		function ne() {
			let e = J.value.options[G.value];
			e && e.run();
		}
		function re(e) {
			e.run();
		}
		function ie(e) {
			switch (e.key) {
				case "ArrowDown":
					e.preventDefault(), Q(1);
					break;
				case "ArrowUp":
					e.preventDefault(), Q(-1);
					break;
				case "Home":
					e.target !== U.value && e.preventDefault(), G.value = 0, Z();
					break;
				case "End":
					e.target !== U.value && e.preventDefault(), G.value = Math.max(0, Y.value - 1), Z();
					break;
				case "Enter": e.preventDefault(), ne();
			}
		}
		function ae() {
			g.closePalette();
		}
		i(H, u(() => g.open), { onEscape: () => (g.closePalette(), !0) });
		let oe = _("phlixCommands", []), se = [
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
					z.push({ name: "browse" });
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
					z.push({ name: "playlists" });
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
					z.push({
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
					z.push({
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
					z.push({ name: "settings" });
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
					B.theme = "nocturne";
				}
			},
			{
				id: "theme.daylight",
				title: V("palette.themeDaylight"),
				icon: "sun",
				group: V("palette.groupTheme"),
				keywords: ["light", "bright"],
				run: () => {
					B.theme = "daylight";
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
					B.theme = "midnight";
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
					B.density = B.density === "compact" ? "comfortable" : "compact";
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
					B.reducedMotion = B.reducedMotion === "off" ? "auto" : "off";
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
					B.atmosphere = !B.atmosphere;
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
				run: () => B.reset()
			}
		], $ = null;
		return b(() => {
			$ = g.register([...se, ...oe]);
		}), y(() => {
			$?.();
		}), (e, n) => (x(), d(c, { to: "body" }, [h(l, { name: "phlix-cmdk" }, {
			default: O(() => [T(g).open ? (x(), p("div", {
				key: 0,
				class: "phlix-cmdk",
				onPointerdown: k(ae, ["self"])
			}, [m("div", {
				ref_key: "panelEl",
				ref: H,
				class: "phlix-cmdk__panel",
				role: "dialog",
				"aria-modal": "true",
				tabindex: "-1",
				"aria-label": T(V)("palette.title")
			}, [m("div", te, [
				h(t, {
					name: "search",
					class: "phlix-cmdk__search-icon"
				}),
				m("input", {
					ref_key: "searchInputEl",
					ref: U,
					value: T(g).query,
					class: "phlix-cmdk__input",
					type: "text",
					role: "combobox",
					"aria-expanded": "true",
					"aria-controls": T(W),
					"aria-activedescendant": X.value,
					"aria-autocomplete": "list",
					"aria-label": T(V)("palette.title"),
					placeholder: T(V)("palette.placeholder"),
					autocomplete: "off",
					spellcheck: "false",
					onInput: n[0] ||= (e) => T(g).setQuery(e.target.value),
					onKeydown: ie
				}, null, 40, j),
				h(r, {
					keys: "Esc",
					class: "phlix-cmdk__hint"
				})
			]), m("ul", {
				id: T(W),
				class: "phlix-cmdk__list",
				role: "listbox",
				"aria-label": T(V)("palette.commands")
			}, [(x(!0), p(s, null, C(J.value.rows, (e, n) => (x(), p(s, { key: e.kind === "header" ? `h-${e.label}-${n}` : e.item.id }, [e.kind === "header" ? (x(), p("li", N, w(e.label), 1)) : (x(), p("li", {
				key: 1,
				id: `${T(W)}-opt-${e.index}`,
				class: v(["phlix-cmdk__option", { "is-active": e.index === G.value }]),
				role: "option",
				"aria-selected": e.index === G.value,
				onClick: (t) => re(e.item),
				onPointermove: (t) => G.value = e.index
			}, [
				h(t, {
					name: e.item.icon ?? "list",
					class: "phlix-cmdk__option-icon"
				}, null, 8, ["name"]),
				m("span", F, [m("span", I, w(e.item.title), 1), e.item.subtitle ? (x(), p("span", L, w(e.item.subtitle), 1)) : f("", !0)]),
				e.item.shortcut ? (x(), d(r, {
					key: 0,
					keys: e.item.shortcut,
					class: "phlix-cmdk__option-kbd"
				}, null, 8, ["keys"])) : f("", !0)
			], 42, P))], 64))), 128)), Y.value ? f("", !0) : (x(), p("li", R, w(T(V)("palette.noResults")), 1))], 8, M)], 8, ee)], 32)) : f("", !0)]),
			_: 1
		})]));
	}
}), [["__scopeId", "data-v-220b583b"]]);
export { z as default };

//# sourceMappingURL=CommandPalette-BXkabBNk.js.map