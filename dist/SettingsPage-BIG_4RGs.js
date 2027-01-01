import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, normalizeClass as l, normalizeStyle as u, onBeforeUnmount as d, onMounted as ee, openBlock as f, ref as p, renderList as m, toDisplayString as h, unref as g, watch as _, withCtx as v } from "vue";
import { useRoute as y, useRouter as b } from "vue-router";
import { t as x } from "./Tabs-6NGZDQpF.js";
import { t as S } from "./Switch-RTIBUGAG.js";
import { t as C } from "./Slider-6V2OKb89.js";
import { t as w } from "./Select-B1IGrk0u.js";
import { t as te } from "./Button-D2q2A-Hr.js";
import { n as T, t as E } from "./Icon-CkPyiVbe.js";
import { F as ne, I as re, a as ie } from "./usePreferencesStore-mpfVu2sR.js";
import { t as ae } from "./useThemesStore-D4-y-J0I.js";
import { t as oe } from "./useThemeSyncStore-yhd2lc3k.js";
import { t as se } from "./useToastStore-C-q9iRWV.js";
import { n as D } from "./useMessages-CcIAZYvI.js";
import { t as ce } from "./useApiBase-BXD5Hbq6.js";
import { i as le, n as ue, r as de, t as et } from "./captions-BtFbSe1G.js";
import { t as O } from "./SecuritySettingsPage-CXlhFxYA.js";
import { t as k } from "./DeviceSessionsPage-By8PfhS3.js";
// src/components/AppearanceSettings.vue?vue&type=script&setup=true&lang.ts
var tt = {
	key: 0,
	class: "aps"
}, nt = { class: "aps__group" }, rt = { class: "aps__title" }, it = ["aria-label"], at = [
	"aria-checked",
	"tabindex",
	"data-theme",
	"onClick"
], ot = { class: "aps__theme-label" }, A = {
	key: 0,
	class: "aps__hint"
}, j = {
	key: 1,
	class: "aps__hint"
}, M = { class: "aps__group" }, N = { class: "aps__title" }, P = ["aria-label"], F = [
	"aria-checked",
	"aria-label",
	"title",
	"tabindex",
	"onClick"
], st = { class: "aps__group" }, ct = { class: "aps__title" }, lt = { class: "aps__row" }, ut = {
	class: "aps__label",
	id: "aps-density"
}, dt = { class: "aps__row" }, en = { class: "aps__label" }, tn = { class: "aps__row" }, nn = { class: "aps__label" }, rn = { class: "aps__value" }, an = { class: "aps__slider" }, on = { class: "aps__group" }, sn = { class: "aps__title" }, cn = { class: "aps__row aps__row--switch" }, ln = { class: "aps__row aps__row--switch" }, un = { class: "aps__row" }, dn = { class: "aps__label" }, er = { class: "aps__foot" }, tr = {
	class: "visually-hidden",
	role: "status",
	"aria-live": "polite"
}, nr = {
	key: 1,
	class: "aps"
}, rr = { class: "aps__group" }, ir = { class: "aps__title" }, ar = { class: "aps__row aps__row--switch" }, or = { class: "aps__row" }, sr = { class: "aps__label" }, cr = { class: "aps__value" }, lr = { class: "aps__slider" }, ur = { class: "aps__row" }, dr = { class: "aps__label" }, ei = { class: "aps__group" }, ti = { class: "aps__title" }, ni = { class: "aps__row" }, ri = { class: "aps__label" }, ii = { class: "aps__value" }, ai = { class: "aps__slider" }, oi = { class: "aps__row aps__row--switch" }, si = { class: "aps__row" }, ci = { class: "aps__label" }, li = { class: "aps__row aps__row--switch" }, ui = { class: "aps__hint" }, di = { class: "aps__group" }, ea = { class: "aps__title" }, ta = { class: "aps__row" }, na = { class: "aps__label" }, ra = { class: "aps__row" }, ia = { class: "aps__label" }, aa = { class: "aps__row" }, oa = { class: "aps__label" }, sa = { class: "aps__row" }, ca = { class: "aps__label" }, la = { class: "aps__row" }, ua = { class: "aps__label" }, I = /*#__PURE__*/ T(/* @__PURE__ */ c({
	__name: "AppearanceSettings",
	props: {
		panel: { default: "appearance" },
		subtitleLanguages: { default: () => [] }
	},
	setup(c) {
		let _ = c, y = ie(), b = ae(), x = oe(), T = se(), { t: O } = D(), k = ce(), I = [
			{
				value: "nocturne",
				label: "Nocturne",
				base: "nocturne",
				tokens: {}
			},
			{
				value: "daylight",
				label: "Daylight",
				base: "daylight",
				tokens: {}
			},
			{
				value: "midnight",
				label: "Midnight",
				base: "midnight",
				tokens: {}
			}
		];
		ee(() => void b.load(k.value, !0));
		let L = t(() => [...I, ...b.pluginThemes.map((e) => ({
			value: e.id,
			label: e.name,
			base: ne(e.id, b.items),
			tokens: re(e.id, b.items)
		}))]), R = [
			{
				value: null,
				label: "Amber",
				swatch: "var(--amber-500)",
				ink: "#000"
			},
			{
				value: "#e5484d",
				label: "Crimson",
				swatch: "#e5484d",
				ink: "#000"
			},
			{
				value: "#d6409f",
				label: "Magenta",
				swatch: "#d6409f",
				ink: "#000"
			},
			{
				value: "#8e4ec6",
				label: "Violet",
				swatch: "#8e4ec6",
				ink: "#fff"
			},
			{
				value: "#4c6ef5",
				label: "Azure",
				swatch: "#4c6ef5",
				ink: "#000"
			},
			{
				value: "#0fa3a3",
				label: "Teal",
				swatch: "#0fa3a3",
				ink: "#000"
			},
			{
				value: "#6cc04a",
				label: "Lime",
				swatch: "#6cc04a",
				ink: "#000"
			}
		], z = [{
			value: "comfortable",
			label: "Comfortable"
		}, {
			value: "compact",
			label: "Compact"
		}], B = [
			{
				value: "cozy",
				label: "Cozy"
			},
			{
				value: "comfy",
				label: "Comfy"
			},
			{
				value: "dense",
				label: "Dense"
			}
		], V = [
			{
				value: "auto",
				label: "Match system"
			},
			{
				value: "on",
				label: "Reduced"
			},
			{
				value: "off",
				label: "Full"
			}
		], da = [
			{
				value: "auto",
				label: "Auto"
			},
			{
				value: "2160p",
				label: "4K"
			},
			{
				value: "1440p",
				label: "1440p"
			},
			{
				value: "1080p",
				label: "1080p"
			},
			{
				value: "720p",
				label: "720p"
			},
			{
				value: "480p",
				label: "480p"
			},
			{
				value: "360p",
				label: "360p"
			},
			{
				value: "240p",
				label: "240p"
			}
		];
		function H(e) {
			try {
				let t = Intl.DisplayNames;
				if (t) return new t(["en"], { type: "language" }).of(e) ?? e;
			} catch {}
			return e;
		}
		let eo = [
			{
				value: "",
				label: "Off"
			},
			{
				value: "en",
				label: "English"
			},
			{
				value: "es",
				label: "Spanish"
			},
			{
				value: "fr",
				label: "French"
			},
			{
				value: "de",
				label: "German"
			},
			{
				value: "ja",
				label: "Japanese"
			}
		], to = t(() => {
			let e = /* @__PURE__ */ new Set([""]), t = [];
			for (let n of _.subtitleLanguages) {
				let r = typeof n == "string" ? n : n.language;
				if (!r || e.has(r)) continue;
				e.add(r);
				let i = typeof n == "string" ? "" : n.label ?? "";
				t.push({
					value: r,
					label: i || H(r)
				});
			}
			let n = t.length > 0 ? [{
				value: "",
				label: "Off"
			}, ...t] : [...eo], r = y.defaultSubtitleLang;
			return r && !n.some((e) => e.value === r) && n.push({
				value: r,
				label: H(r)
			}), n;
		}), no = [
			{
				value: "low",
				label: "Low"
			},
			{
				value: "medium",
				label: "Medium"
			},
			{
				value: "high",
				label: "High"
			},
			{
				value: "lossless",
				label: "Lossless"
			}
		], U = (e) => `${Math.round(e * 100)}%`, W = (e) => `${e}px`, G = (e) => `${e}s`;
		function K(e) {
			y.defaultSubtitleLang = e === "" ? null : String(e), y.subtitlePreferenceSet = !0;
		}
		function q(e, t) {
			y.captionStyle = {
				...y.captionStyle,
				[e]: t
			};
		}
		let J = t(() => Math.max(0, L.value.findIndex((e) => e.value === y.theme))), Y = t(() => Math.max(0, R.findIndex((e) => e.value === y.accent)));
		function X(e, t, n) {
			if (t === 0) return null;
			let r;
			switch (e.key) {
				case "ArrowDown":
				case "ArrowRight":
					r = (n + 1) % t;
					break;
				case "ArrowUp":
				case "ArrowLeft":
					r = (n - 1 + t) % t;
					break;
				case "Home":
					r = 0;
					break;
				case "End":
					r = t - 1;
					break;
				default: return null;
			}
			return e.preventDefault(), e.currentTarget.querySelectorAll("[role=\"radio\"]")[r]?.focus(), r;
		}
		function Z(e) {
			y.theme = e, x.queuePut(() => k.value, e);
		}
		function ro(e) {
			let t = X(e, L.value.length, J.value);
			t !== null && Z(L.value[t].value);
		}
		function io(e) {
			let t = X(e, R.length, Y.value);
			t !== null && (y.accent = R[t].value);
		}
		let Q = p(!1), $;
		function ao() {
			Q.value ? (clearTimeout($), Q.value = !1, y.reset(), T.info(O("settings.resetDone"))) : (Q.value = !0, clearTimeout($), $ = setTimeout(() => Q.value = !1, 3500));
		}
		return d(() => clearTimeout($)), (t, d) => c.panel === "appearance" ? (f(), i("div", tt, [
			a("section", nt, [
				a("h3", rt, h(g(O)("settings.theme")), 1),
				a("div", {
					class: "aps__themes",
					role: "radiogroup",
					"aria-label": g(O)("settings.theme"),
					onKeydown: ro
				}, [(f(!0), i(e, null, m(L.value, (e, t) => (f(), i("button", {
					key: e.value,
					type: "button",
					role: "radio",
					class: l(["aps__theme", { "is-active": g(y).theme === e.value }]),
					"aria-checked": g(y).theme === e.value,
					tabindex: J.value === t ? 0 : -1,
					"data-theme": e.base,
					style: u(e.tokens),
					onClick: (t) => Z(e.value)
				}, [d[17] ||= a("span", { class: "aps__preview" }, [a("span", { class: "aps__preview-bar" }), a("span", { class: "aps__preview-card" })], -1), a("span", ot, [o(h(e.label) + " ", 1), g(y).theme === e.value ? (f(), n(E, {
					key: 0,
					name: "check",
					class: "aps__theme-check"
				})) : r("", !0)])], 14, at))), 128))], 40, it),
				g(b).error ? (f(), i("p", A, h(g(O)("settings.themeCatalogueUnavailable")), 1)) : r("", !0),
				g(x).putFailed ? (f(), i("p", j, h(g(O)("settings.themeSavedLocally")), 1)) : r("", !0)
			]),
			a("section", M, [a("h3", N, h(g(O)("settings.accent")), 1), a("div", {
				class: "aps__accents",
				role: "radiogroup",
				"aria-label": g(O)("settings.accentColor"),
				onKeydown: io
			}, [(f(), i(e, null, m(R, (e, t) => a("button", {
				key: e.label,
				type: "button",
				role: "radio",
				class: l(["aps__accent", { "is-active": g(y).accent === e.value }]),
				"aria-checked": g(y).accent === e.value,
				"aria-label": e.label,
				title: e.label,
				tabindex: Y.value === t ? 0 : -1,
				onClick: (t) => g(y).accent = e.value
			}, [a("span", {
				class: "aps__accent-dot",
				style: u({
					background: e.swatch,
					color: e.ink
				})
			}, [g(y).accent === e.value ? (f(), n(E, {
				key: 0,
				name: "check"
			})) : r("", !0)], 4)], 10, F)), 64))], 40, P)]),
			a("section", st, [
				a("h3", ct, h(g(O)("settings.display")), 1),
				a("div", lt, [a("span", ut, h(g(O)("settings.density")), 1), s(w, {
					"model-value": g(y).density,
					options: z,
					label: g(O)("settings.density"),
					"onUpdate:modelValue": d[0] ||= (e) => g(y).density = e
				}, null, 8, ["model-value", "label"])]),
				a("div", dt, [a("span", en, h(g(O)("settings.gridDensity")), 1), s(w, {
					"model-value": g(y).gridDensity,
					options: B,
					label: g(O)("settings.gridDensity"),
					"onUpdate:modelValue": d[1] ||= (e) => g(y).gridDensity = e
				}, null, 8, ["model-value", "label"])]),
				a("div", tn, [a("span", nn, [o(h(g(O)("settings.cardSize")) + " ", 1), a("span", rn, h(W(g(y).cardSize)), 1)]), a("div", an, [s(C, {
					"model-value": g(y).cardSize,
					min: 120,
					max: 280,
					step: 10,
					label: g(O)("settings.cardSize"),
					"format-value": W,
					"onUpdate:modelValue": d[2] ||= (e) => g(y).cardSize = e
				}, null, 8, ["model-value", "label"])])])
			]),
			a("section", on, [
				a("h3", sn, h(g(O)("settings.atmosphere")), 1),
				a("div", cn, [s(S, {
					"model-value": g(y).atmosphere,
					label: g(O)("settings.filmGrainGlow"),
					"onUpdate:modelValue": d[3] ||= (e) => g(y).atmosphere = e
				}, null, 8, ["model-value", "label"])]),
				a("div", ln, [s(S, {
					"model-value": g(y).tv,
					label: "TV mode",
					"onUpdate:modelValue": d[4] ||= (e) => g(y).tv = e
				}, null, 8, ["model-value"])]),
				d[18] ||= a("p", { class: "aps__hint" }, "Larger controls and a visible focus outline for TV / remote navigation.", -1),
				a("div", un, [a("span", dn, h(g(O)("settings.motion")), 1), s(w, {
					"model-value": g(y).reducedMotion,
					options: V,
					label: g(O)("settings.motion"),
					"onUpdate:modelValue": d[5] ||= (e) => g(y).reducedMotion = e
				}, null, 8, ["model-value", "label"])])
			]),
			a("div", er, [s(te, {
				variant: "ghost",
				"left-icon": Q.value ? "alert" : "rewind",
				onClick: ao
			}, {
				default: v(() => [o(h(Q.value ? g(O)("settings.resetConfirm") : g(O)("settings.resetAll")), 1)]),
				_: 1
			}, 8, ["left-icon"]), a("span", tr, h(Q.value ? g(O)("settings.resetConfirm") : ""), 1)])
		])) : (f(), i("div", nr, [
			a("section", rr, [
				a("h3", ir, h(g(O)("settings.playback")), 1),
				a("div", ar, [s(S, {
					"model-value": g(y).autoplay,
					label: g(O)("settings.autoplayNext"),
					"onUpdate:modelValue": d[6] ||= (e) => g(y).autoplay = e
				}, null, 8, ["model-value", "label"])]),
				a("div", or, [a("span", sr, [o(h(g(O)("settings.defaultVolume")) + " ", 1), a("span", cr, h(U(g(y).defaultVolume)), 1)]), a("div", lr, [s(C, {
					"model-value": g(y).defaultVolume,
					min: 0,
					max: 1,
					step: .05,
					label: g(O)("settings.defaultVolume"),
					"format-value": U,
					"onUpdate:modelValue": d[7] ||= (e) => g(y).defaultVolume = e
				}, null, 8, ["model-value", "label"])])]),
				a("div", ur, [a("span", dr, h(g(O)("settings.defaultQuality")), 1), s(w, {
					"model-value": g(y).defaultQuality,
					options: da,
					label: g(O)("settings.defaultQuality"),
					"onUpdate:modelValue": d[8] ||= (e) => g(y).defaultQuality = String(e)
				}, null, 8, ["model-value", "label"])])
			]),
			a("section", ei, [
				a("h3", ti, h(g(O)("settings.crossfade")), 1),
				a("div", ni, [a("span", ri, [o(h(g(O)("settings.crossfadeDuration")) + " ", 1), a("span", ii, h(G(g(y).crossfadeDuration)), 1)]), a("div", ai, [s(C, {
					"model-value": g(y).crossfadeDuration,
					min: 0,
					max: 12,
					step: 1,
					label: g(O)("settings.crossfadeDuration"),
					"format-value": G,
					"onUpdate:modelValue": d[9] ||= (e) => g(y).crossfadeDuration = e
				}, null, 8, ["model-value", "label"])])]),
				a("div", oi, [s(S, {
					"model-value": g(y).gaplessEnabled,
					label: g(O)("settings.gaplessEnabled"),
					"onUpdate:modelValue": d[10] ||= (e) => g(y).gaplessEnabled = e
				}, null, 8, ["model-value", "label"])]),
				a("div", si, [a("span", ci, h(g(O)("settings.preferredAudioQuality")), 1), s(w, {
					"model-value": g(y).preferredAudioQuality,
					options: no,
					label: g(O)("settings.preferredAudioQuality"),
					"onUpdate:modelValue": d[11] ||= (e) => g(y).preferredAudioQuality = e
				}, null, 8, ["model-value", "label"])]),
				a("div", li, [s(S, {
					"model-value": g(y).loudnessNormalization,
					label: g(O)("settings.loudnessNormalization"),
					"onUpdate:modelValue": d[12] ||= (e) => g(y).loudnessNormalization = e
				}, null, 8, ["model-value", "label"])]),
				a("p", ui, h(g(O)("settings.loudnessNormalizationHelp")), 1)
			]),
			a("section", di, [
				a("h3", ea, h(g(O)("settings.subtitles")), 1),
				a("div", ta, [a("span", na, h(g(O)("settings.defaultLanguage")), 1), s(w, {
					"model-value": g(y).defaultSubtitleLang ?? "",
					options: to.value,
					label: g(O)("settings.defaultSubtitleLanguage"),
					"onUpdate:modelValue": K
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])]),
				a("div", ra, [a("span", ia, h(g(O)("settings.captionSize")), 1), s(w, {
					"model-value": g(y).captionStyle.size,
					options: g(le),
					label: g(O)("settings.captionSize"),
					"onUpdate:modelValue": d[13] ||= (e) => q("size", e)
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])]),
				a("div", aa, [a("span", oa, h(g(O)("settings.captionColor")), 1), s(w, {
					"model-value": g(y).captionStyle.textColor,
					options: g(ue),
					label: g(O)("settings.captionColor"),
					"onUpdate:modelValue": d[14] ||= (e) => q("textColor", String(e))
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])]),
				a("div", sa, [a("span", ca, h(g(O)("settings.captionBackground")), 1), s(w, {
					"model-value": g(y).captionStyle.background,
					options: g(et),
					label: g(O)("settings.captionBackground"),
					"onUpdate:modelValue": d[15] ||= (e) => q("background", e)
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])]),
				a("div", la, [a("span", ua, h(g(O)("settings.captionEdge")), 1), s(w, {
					"model-value": g(y).captionStyle.edge,
					options: g(de),
					label: g(O)("settings.captionEdge"),
					"onUpdate:modelValue": d[16] ||= (e) => q("edge", e)
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])])
			])
		]));
	}
}), [["__scopeId", "data-v-00073830"]]), L = { class: "settings-page" }, R = { class: "settings-page__head" }, z = { class: "settings-page__eyebrow" }, B = { class: "settings-page__title" }, V = /*#__PURE__*/ T(/* @__PURE__ */ c({
	__name: "SettingsPage",
	setup(e) {
		let { t } = D(), n = [
			{
				value: "appearance",
				label: t("settings.tabAppearance"),
				icon: "sun"
			},
			{
				value: "playback",
				label: t("settings.tabPlayback"),
				icon: "play"
			},
			{
				value: "security",
				label: t("settings.tabSecurity"),
				icon: "key"
			},
			{
				value: "sessions",
				label: t("settings.tabSessions"),
				icon: "monitor"
			}
		], r = y(), o = b(), c = n.map((e) => e.value);
		function l() {
			let e = r?.query?.tab, t = Array.isArray(e) ? e[0] : e;
			return typeof t == "string" && c.includes(t) ? t : c[0];
		}
		let u = p(l());
		return _(() => r?.query?.tab, () => {
			u.value = l();
		}), _(u, (e) => {
			o && r && r.query.tab !== e && o.replace({ query: {
				...r.query,
				tab: e
			} });
		}), (e, r) => (f(), i("div", L, [a("header", R, [a("p", z, h(g(t)("settings.preferences")), 1), a("h1", B, h(g(t)("settings.title")), 1)]), s(x, {
			modelValue: u.value,
			"onUpdate:modelValue": r[0] ||= (e) => u.value = e,
			tabs: n,
			label: g(t)("settings.sectionsLabel")
		}, {
			appearance: v(() => [s(I, { panel: "appearance" })]),
			playback: v(() => [s(I, { panel: "playback" })]),
			security: v(() => [s(O)]),
			sessions: v(() => [s(k)]),
			_: 1
		}, 8, ["modelValue", "label"])]));
	}
}), [["__scopeId", "data-v-6b849802"]]);
export { V as default };

//# sourceMappingURL=SettingsPage-BIG_4RGs.js.map