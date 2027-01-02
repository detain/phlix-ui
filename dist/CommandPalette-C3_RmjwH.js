import { Fragment as e, Teleport as t, Transition as n, computed as r, createBlock as i, createCommentVNode as a, createElementBlock as o, createElementVNode as s, createVNode as c, defineComponent as l, inject as u, normalizeClass as d, onBeforeUnmount as f, onMounted as p, openBlock as m, ref as h, renderList as g, toDisplayString as _, unref as v, useId as y, watch as b, withCtx as x, withModifiers as ee } from "vue";
import { useRouter as S } from "vue-router";
import { t as C } from "./Icon-CW9FfPUX.js";
import { a as w, n as T, t as E } from "./Kbd-DIK-Sq1w.js";
import { s as D } from "./useFocusTrap-Bhq5su6N.js";
import { a as O } from "./usePreferencesStore-C7JiIWty.js";
import { t as te } from "./useToastStore-C-q9iRWV.js";
import { n as ne } from "./useMessages-DsjD9pAf.js";
import { t as k } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/components/CommandPalette.vue?vue&type=script&setup=true&lang.ts
var re = ["aria-label"], A = { class: "phlix-cmdk__search" }, j = [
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
}, z = /*#__PURE__*/ k(/* @__PURE__ */ l({
	__name: "CommandPalette",
	setup(l) {
		let k = w(), z = S(), B = O(), V = te(), { t: H } = ne(), U = h(null), W = h(null), G = y(), K = h(0);
		function q(e) {
			return {
				id: e.id,
				title: e.title,
				subtitle: e.subtitle,
				icon: e.icon,
				shortcut: e.shortcut,
				run: () => k.runId(e.id)
			};
		}
		let J = r(() => {
			let e = [], t = [], n = (n) => {
				e.push({
					kind: "option",
					item: n,
					index: t.length
				}), t.push(n);
			}, r = k.query.trim();
			if (r) {
				for (let e of k.results) n(q(e));
				return n(function(e) {
					return {
						id: "__search",
						title: H("palette.searchLibrary", { query: e }),
						icon: "search",
						run: () => {
							k.closePalette(), z.hasRoute("search") && z.push({
								name: "search",
								query: { q: e }
							});
						}
					};
				}(r)), {
					rows: e,
					options: t
				};
			}
			let i = k.results.filter((e) => k.isRecent(e.id));
			i.length && (e.push({
				kind: "header",
				label: H("palette.recent")
			}), i.forEach((e) => n(q(e))));
			let a = /* @__PURE__ */ new Map();
			for (let e of k.results) {
				if (k.isRecent(e.id)) continue;
				let t = e.group ?? H("palette.commands"), n = a.get(t);
				n ? n.push(e) : a.set(t, [e]);
			}
			for (let [t, r] of a) e.push({
				kind: "header",
				label: t
			}), r.forEach((e) => n(q(e)));
			return {
				rows: e,
				options: t
			};
		}), Y = r(() => J.value.options.length), ie = r(() => Y.value ? `${G}-opt-${K.value}` : void 0);
		b(() => k.query, () => {
			K.value = 0;
		}), b(Y, (e) => {
			K.value > e - 1 && (K.value = Math.max(0, e - 1));
		}), b(() => k.open, (e) => {
			e && (K.value = 0);
		});
		function X() {
			document.getElementById(`${G}-opt-${K.value}`)?.scrollIntoView?.({ block: "nearest" });
		}
		function Z(e) {
			let t = Y.value;
			t && (K.value = (K.value + e + t) % t, X());
		}
		function Q() {
			let e = J.value.options[K.value];
			e && e.run();
		}
		function ae(e) {
			switch (e.key) {
				case "ArrowDown":
					e.preventDefault(), Z(1);
					break;
				case "ArrowUp":
					e.preventDefault(), Z(-1);
					break;
				case "Home":
					e.target !== W.value && e.preventDefault(), K.value = 0, X();
					break;
				case "End":
					e.target !== W.value && e.preventDefault(), K.value = Math.max(0, Y.value - 1), X();
					break;
				case "Enter": e.preventDefault(), Q();
			}
		}
		function oe() {
			k.closePalette();
		}
		D(U, r(() => k.open), { onEscape: () => (k.closePalette(), !0) });
		let se = u(T) ?? u("phlixCommands", []);
		b(() => k.lastError, (e) => {
			e && V.error(e.title, { message: e.message });
		});
		let ce = [
			{
				id: "nav.browse",
				title: H("palette.goToBrowse"),
				icon: "film",
				group: H("palette.groupNavigation"),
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
				title: H("shell.playlists"),
				icon: "list",
				group: H("palette.groupNavigation"),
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
				title: H("palette.goToSecuritySettings"),
				icon: "key",
				group: H("palette.groupNavigation"),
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
				title: H("palette.goToSessionSettings"),
				icon: "monitor",
				group: H("palette.groupNavigation"),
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
				title: H("palette.goToSettings"),
				icon: "settings",
				group: H("palette.groupNavigation"),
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
				title: H("palette.themeNocturne"),
				icon: "moon",
				group: H("palette.groupTheme"),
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
				title: H("palette.themeDaylight"),
				icon: "sun",
				group: H("palette.groupTheme"),
				keywords: ["light", "bright"],
				run: () => {
					B.theme = "daylight";
				}
			},
			{
				id: "theme.midnight",
				title: H("palette.themeMidnight"),
				icon: "monitor",
				group: H("palette.groupTheme"),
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
				title: H("palette.toggleDensity"),
				icon: "list",
				group: H("palette.groupPreferences"),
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
				title: H("palette.toggleReducedMotion"),
				icon: "speed",
				group: H("palette.groupPreferences"),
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
				title: H("palette.toggleAtmosphere"),
				icon: "star",
				group: H("palette.groupPreferences"),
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
				title: H("palette.resetPreferences"),
				icon: "rewind",
				group: H("palette.groupPreferences"),
				keywords: [
					"default",
					"clear",
					"restore"
				],
				run: () => B.reset()
			}
		], $ = null;
		return p(() => {
			$ = k.register([...ce, ...se]);
		}), f(() => {
			$?.();
		}), (r, l) => (m(), i(t, { to: "body" }, [c(n, { name: "phlix-cmdk" }, {
			default: x(() => [v(k).open ? (m(), o("div", {
				key: 0,
				class: "phlix-cmdk",
				onPointerdown: ee(oe, ["self"])
			}, [s("div", {
				ref_key: "panelEl",
				ref: U,
				class: "phlix-cmdk__panel",
				role: "dialog",
				"aria-modal": "true",
				tabindex: "-1",
				"aria-label": v(H)("palette.title")
			}, [s("div", A, [
				c(C, {
					name: "search",
					class: "phlix-cmdk__search-icon"
				}),
				s("input", {
					ref_key: "searchInputEl",
					ref: W,
					value: v(k).query,
					class: "phlix-cmdk__input",
					type: "text",
					role: "combobox",
					"aria-expanded": "true",
					"aria-controls": v(G),
					"aria-activedescendant": ie.value,
					"aria-autocomplete": "list",
					"aria-label": v(H)("palette.title"),
					placeholder: v(H)("palette.placeholder"),
					autocomplete: "off",
					spellcheck: "false",
					onInput: l[0] ||= (e) => v(k).setQuery(e.target.value),
					onKeydown: ae
				}, null, 40, j),
				c(E, {
					keys: "Esc",
					class: "phlix-cmdk__hint"
				})
			]), s("ul", {
				id: v(G),
				class: "phlix-cmdk__list",
				role: "listbox",
				"aria-label": v(H)("palette.commands")
			}, [(m(!0), o(e, null, g(J.value.rows, (t, n) => (m(), o(e, { key: t.kind === "header" ? `h-${t.label}-${n}` : t.item.id }, [t.kind === "header" ? (m(), o("li", N, _(t.label), 1)) : (m(), o("li", {
				key: 1,
				id: `${v(G)}-opt-${t.index}`,
				class: d(["phlix-cmdk__option", { "is-active": t.index === K.value }]),
				role: "option",
				"aria-selected": t.index === K.value,
				onClick: (e) => (t.item.run(), void 0),
				onPointermove: (e) => function(e) {
					K.value = e, X();
				}(t.index)
			}, [
				c(C, {
					name: t.item.icon ?? "list",
					class: "phlix-cmdk__option-icon"
				}, null, 8, ["name"]),
				s("span", F, [s("span", I, _(t.item.title), 1), t.item.subtitle ? (m(), o("span", L, _(t.item.subtitle), 1)) : a("", !0)]),
				t.item.shortcut ? (m(), i(E, {
					key: 0,
					keys: t.item.shortcut,
					class: "phlix-cmdk__option-kbd"
				}, null, 8, ["keys"])) : a("", !0)
			], 42, P))], 64))), 128)), Y.value ? a("", !0) : (m(), o("li", R, _(v(H)("palette.noResults")), 1))], 8, M)], 8, re)], 32)) : a("", !0)]),
			_: 1
		})]));
	}
}), [["__scopeId", "data-v-0a6c8be8"]]);
export { z as default };

//# sourceMappingURL=CommandPalette-C3_RmjwH.js.map