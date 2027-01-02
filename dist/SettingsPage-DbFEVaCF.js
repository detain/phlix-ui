import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, normalizeClass as l, normalizeStyle as u, onBeforeUnmount as d, onMounted as ee, openBlock as f, ref as p, renderList as m, toDisplayString as h, unref as g, watch as _, withCtx as v } from "vue";
import { useRoute as y, useRouter as b } from "vue-router";
import { t as x } from "./Tabs-BTmJkn0H.js";
import { t as S } from "./Switch-C_xtUQ25.js";
import { t as C } from "./Slider-CRZ9GCKw.js";
import { t as w } from "./Select-BmxOiF7M.js";
import { t as te } from "./Button-CvISsL1K.js";
import { t as T } from "./Icon-CW9FfPUX.js";
import { F as ne, I as re, a as ie } from "./usePreferencesStore-C7JiIWty.js";
import { t as ae } from "./useThemesStore-Be1hnN1v.js";
import { t as oe } from "./useThemeSyncStore-Dno09hQb.js";
import { t as se } from "./useToastStore-C-q9iRWV.js";
import { n as E } from "./useMessages-jvpG1uPT.js";
import { t as ce } from "./useApiBase-BXD5Hbq6.js";
import { i as le, n as ue, r as de, t as et } from "./captions-B4W-n1_y.js";
import { l as D } from "./idle-BPmkqdDI.js";
import { t as O } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
import { t as k } from "./SecuritySettingsPage-BwQAf1oF.js";
import { t as A } from "./DeviceSessionsPage-opLQhEzS.js";
// src/components/AppearanceSettings.vue?vue&type=script&setup=true&lang.ts
var tt = {
	key: 0,
	class: "aps"
}, nt = { class: "aps__group" }, rt = { class: "aps__title" }, it = ["aria-label"], at = [
	"aria-checked",
	"tabindex",
	"data-theme",
	"onClick"
], ot = { class: "aps__theme-label" }, j = {
	key: 0,
	class: "aps__hint"
}, M = {
	key: 1,
	class: "aps__hint"
}, N = { class: "aps__group" }, P = { class: "aps__title" }, F = ["aria-label"], st = [
	"aria-checked",
	"aria-label",
	"title",
	"tabindex",
	"onClick"
], ct = { class: "aps__group" }, lt = { class: "aps__title" }, ut = { class: "aps__row" }, dt = {
	class: "aps__label",
	id: "aps-density"
}, en = { class: "aps__row" }, tn = { class: "aps__label" }, nn = { class: "aps__row" }, rn = { class: "aps__label" }, an = { class: "aps__value" }, on = { class: "aps__slider" }, sn = { class: "aps__group" }, cn = { class: "aps__title" }, ln = { class: "aps__row aps__row--switch" }, un = { class: "aps__row aps__row--switch" }, dn = { class: "aps__row" }, er = { class: "aps__label" }, tr = { class: "aps__group" }, nr = { class: "aps__title" }, rr = { class: "aps__row aps__row--switch" }, ir = { class: "aps__row" }, ar = { class: "aps__label" }, or = { class: "aps__value" }, sr = { class: "aps__slider" }, cr = { class: "aps__hint" }, lr = { class: "aps__foot" }, ur = {
	class: "visually-hidden",
	role: "status",
	"aria-live": "polite"
}, dr = {
	key: 1,
	class: "aps"
}, ei = { class: "aps__group" }, ti = { class: "aps__title" }, ni = { class: "aps__row aps__row--switch" }, ri = { class: "aps__row" }, ii = { class: "aps__label" }, ai = { class: "aps__value" }, I = { class: "aps__slider" }, oi = { class: "aps__row" }, si = { class: "aps__label" }, ci = { class: "aps__group" }, li = { class: "aps__title" }, ui = { class: "aps__row" }, di = { class: "aps__label" }, ea = { class: "aps__value" }, ta = { class: "aps__slider" }, na = { class: "aps__row aps__row--switch" }, ra = { class: "aps__row" }, ia = { class: "aps__label" }, aa = { class: "aps__row aps__row--switch" }, oa = { class: "aps__hint" }, sa = { class: "aps__group" }, ca = { class: "aps__title" }, la = { class: "aps__row" }, ua = { class: "aps__label" }, da = { class: "aps__row" }, eo = { class: "aps__label" }, to = { class: "aps__row" }, no = { class: "aps__label" }, ro = { class: "aps__row" }, io = { class: "aps__label" }, ao = { class: "aps__row" }, oo = { class: "aps__label" }, L = /*#__PURE__*/ O(/* @__PURE__ */ c({
	__name: "AppearanceSettings",
	props: {
		panel: { default: "appearance" },
		subtitleLanguages: { default: () => [] }
	},
	setup(c) {
		let _ = c, y = ie(), b = ae(), x = oe(), O = se(), { t: k } = E(), A = ce(), L = [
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
		ee(() => void b.load(A.value, !0));
		let R = t(() => [...L, ...b.pluginThemes.map((e) => ({
			value: e.id,
			label: e.name,
			base: ne(e.id, b.items),
			tokens: re(e.id, b.items)
		}))]), z = [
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
		], B = [{
			value: "comfortable",
			label: "Comfortable"
		}, {
			value: "compact",
			label: "Compact"
		}], V = [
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
		], H = [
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
		], so = [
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
		function U(e) {
			try {
				let t = Intl.DisplayNames;
				if (t) return new t(["en"], { type: "language" }).of(e) ?? e;
			} catch {}
			return e;
		}
		let co = [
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
		], lo = t(() => {
			let e = /* @__PURE__ */ new Set([""]), t = [];
			for (let n of _.subtitleLanguages) {
				let r = typeof n == "string" ? n : n.language;
				if (!r || e.has(r)) continue;
				e.add(r);
				let i = typeof n == "string" ? "" : n.label ?? "";
				t.push({
					value: r,
					label: i || U(r)
				});
			}
			let n = t.length > 0 ? [{
				value: "",
				label: "Off"
			}, ...t] : [...co], r = y.defaultSubtitleLang;
			return r && !n.some((e) => e.value === r) && n.push({
				value: r,
				label: U(r)
			}), n;
		}), uo = [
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
		], W = (e) => `${Math.round(e * 100)}%`, G = (e) => `${e}px`, K = (e) => `${e}s`;
		function es(e) {
			y.defaultSubtitleLang = e === "" ? null : String(e), y.subtitlePreferenceSet = !0;
		}
		function q(e, t) {
			y.captionStyle = {
				...y.captionStyle,
				[e]: t
			};
		}
		let J = t(() => Math.max(0, R.value.findIndex((e) => e.value === y.theme))), Y = t(() => Math.max(0, z.findIndex((e) => e.value === y.accent)));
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
			y.theme = e, x.queuePut(() => A.value, e);
		}
		function ts(e) {
			let t = X(e, R.value.length, J.value);
			t !== null && Z(R.value[t].value);
		}
		function ns(e) {
			let t = X(e, z.length, Y.value);
			t !== null && (y.accent = z[t].value);
		}
		let Q = p(!1), $;
		function rs() {
			Q.value ? (clearTimeout($), Q.value = !1, y.reset(), O.info(k("settings.resetDone"))) : (Q.value = !0, clearTimeout($), $ = setTimeout(() => Q.value = !1, 3500));
		}
		return d(() => clearTimeout($)), (t, d) => c.panel === "appearance" ? (f(), i("div", tt, [
			a("section", nt, [
				a("h3", rt, h(g(k)("settings.theme")), 1),
				a("div", {
					class: "aps__themes",
					role: "radiogroup",
					"aria-label": g(k)("settings.theme"),
					onKeydown: ts
				}, [(f(!0), i(e, null, m(R.value, (e, t) => (f(), i("button", {
					key: e.value,
					type: "button",
					role: "radio",
					class: l(["aps__theme", { "is-active": g(y).theme === e.value }]),
					"aria-checked": g(y).theme === e.value,
					tabindex: J.value === t ? 0 : -1,
					"data-theme": e.base,
					style: u(e.tokens),
					onClick: (t) => Z(e.value)
				}, [d[19] ||= a("span", { class: "aps__preview" }, [a("span", { class: "aps__preview-bar" }), a("span", { class: "aps__preview-card" })], -1), a("span", ot, [o(h(e.label) + " ", 1), g(y).theme === e.value ? (f(), n(T, {
					key: 0,
					name: "check",
					class: "aps__theme-check"
				})) : r("", !0)])], 14, at))), 128))], 40, it),
				g(b).error ? (f(), i("p", j, h(g(k)("settings.themeCatalogueUnavailable")), 1)) : r("", !0),
				g(x).putFailed ? (f(), i("p", M, h(g(k)("settings.themeSavedLocally")), 1)) : r("", !0)
			]),
			a("section", N, [a("h3", P, h(g(k)("settings.accent")), 1), a("div", {
				class: "aps__accents",
				role: "radiogroup",
				"aria-label": g(k)("settings.accentColor"),
				onKeydown: ns
			}, [(f(), i(e, null, m(z, (e, t) => a("button", {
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
			}, [g(y).accent === e.value ? (f(), n(T, {
				key: 0,
				name: "check"
			})) : r("", !0)], 4)], 10, st)), 64))], 40, F)]),
			a("section", ct, [
				a("h3", lt, h(g(k)("settings.display")), 1),
				a("div", ut, [a("span", dt, h(g(k)("settings.density")), 1), s(w, {
					"model-value": g(y).density,
					options: B,
					label: g(k)("settings.density"),
					"onUpdate:modelValue": d[0] ||= (e) => g(y).density = e
				}, null, 8, ["model-value", "label"])]),
				a("div", en, [a("span", tn, h(g(k)("settings.gridDensity")), 1), s(w, {
					"model-value": g(y).gridDensity,
					options: V,
					label: g(k)("settings.gridDensity"),
					"onUpdate:modelValue": d[1] ||= (e) => g(y).gridDensity = e
				}, null, 8, ["model-value", "label"])]),
				a("div", nn, [a("span", rn, [o(h(g(k)("settings.cardSize")) + " ", 1), a("span", an, h(G(g(y).cardSize)), 1)]), a("div", on, [s(C, {
					"model-value": g(y).cardSize,
					min: 120,
					max: 280,
					step: 10,
					label: g(k)("settings.cardSize"),
					"format-value": G,
					"onUpdate:modelValue": d[2] ||= (e) => g(y).cardSize = e
				}, null, 8, ["model-value", "label"])])])
			]),
			a("section", sn, [
				a("h3", cn, h(g(k)("settings.atmosphere")), 1),
				a("div", ln, [s(S, {
					"model-value": g(y).atmosphere,
					label: g(k)("settings.filmGrainGlow"),
					"onUpdate:modelValue": d[3] ||= (e) => g(y).atmosphere = e
				}, null, 8, ["model-value", "label"])]),
				a("div", un, [s(S, {
					"model-value": g(y).tv,
					label: "TV mode",
					"onUpdate:modelValue": d[4] ||= (e) => g(y).tv = e
				}, null, 8, ["model-value"])]),
				d[20] ||= a("p", { class: "aps__hint" }, "Larger controls and a visible focus outline for TV / remote navigation.", -1),
				a("div", dn, [a("span", er, h(g(k)("settings.motion")), 1), s(w, {
					"model-value": g(y).reducedMotion,
					options: H,
					label: g(k)("settings.motion"),
					"onUpdate:modelValue": d[5] ||= (e) => g(y).reducedMotion = e
				}, null, 8, ["model-value", "label"])])
			]),
			a("section", tr, [
				a("h3", nr, h(g(k)("settings.screensaver")), 1),
				a("div", rr, [s(S, {
					"model-value": g(y).screensaver,
					label: g(k)("settings.screensaver"),
					"onUpdate:modelValue": d[6] ||= (e) => g(y).screensaver = e
				}, null, 8, ["model-value", "label"])]),
				a("div", ir, [a("span", ar, [o(h(g(k)("settings.screensaverDelay")) + " ", 1), a("span", or, h(g(D)(g(y).screensaverDelaySeconds)), 1)]), a("div", sr, [s(C, {
					"model-value": g(y).screensaverDelaySeconds,
					min: 30,
					max: 1800,
					step: 30,
					label: g(k)("settings.screensaverDelay"),
					"format-value": g(D),
					"onUpdate:modelValue": d[7] ||= (e) => g(y).screensaverDelaySeconds = e
				}, null, 8, [
					"model-value",
					"label",
					"format-value"
				])])]),
				a("p", cr, h(g(k)("settings.screensaverHelp")), 1)
			]),
			a("div", lr, [s(te, {
				variant: "ghost",
				"left-icon": Q.value ? "alert" : "rewind",
				onClick: rs
			}, {
				default: v(() => [o(h(Q.value ? g(k)("settings.resetConfirm") : g(k)("settings.resetAll")), 1)]),
				_: 1
			}, 8, ["left-icon"]), a("span", ur, h(Q.value ? g(k)("settings.resetConfirm") : ""), 1)])
		])) : (f(), i("div", dr, [
			a("section", ei, [
				a("h3", ti, h(g(k)("settings.playback")), 1),
				a("div", ni, [s(S, {
					"model-value": g(y).autoplay,
					label: g(k)("settings.autoplayNext"),
					"onUpdate:modelValue": d[8] ||= (e) => g(y).autoplay = e
				}, null, 8, ["model-value", "label"])]),
				a("div", ri, [a("span", ii, [o(h(g(k)("settings.defaultVolume")) + " ", 1), a("span", ai, h(W(g(y).defaultVolume)), 1)]), a("div", I, [s(C, {
					"model-value": g(y).defaultVolume,
					min: 0,
					max: 1,
					step: .05,
					label: g(k)("settings.defaultVolume"),
					"format-value": W,
					"onUpdate:modelValue": d[9] ||= (e) => g(y).defaultVolume = e
				}, null, 8, ["model-value", "label"])])]),
				a("div", oi, [a("span", si, h(g(k)("settings.defaultQuality")), 1), s(w, {
					"model-value": g(y).defaultQuality,
					options: so,
					label: g(k)("settings.defaultQuality"),
					"onUpdate:modelValue": d[10] ||= (e) => g(y).defaultQuality = String(e)
				}, null, 8, ["model-value", "label"])])
			]),
			a("section", ci, [
				a("h3", li, h(g(k)("settings.crossfade")), 1),
				a("div", ui, [a("span", di, [o(h(g(k)("settings.crossfadeDuration")) + " ", 1), a("span", ea, h(K(g(y).crossfadeDuration)), 1)]), a("div", ta, [s(C, {
					"model-value": g(y).crossfadeDuration,
					min: 0,
					max: 12,
					step: 1,
					label: g(k)("settings.crossfadeDuration"),
					"format-value": K,
					"onUpdate:modelValue": d[11] ||= (e) => g(y).crossfadeDuration = e
				}, null, 8, ["model-value", "label"])])]),
				a("div", na, [s(S, {
					"model-value": g(y).gaplessEnabled,
					label: g(k)("settings.gaplessEnabled"),
					"onUpdate:modelValue": d[12] ||= (e) => g(y).gaplessEnabled = e
				}, null, 8, ["model-value", "label"])]),
				a("div", ra, [a("span", ia, h(g(k)("settings.preferredAudioQuality")), 1), s(w, {
					"model-value": g(y).preferredAudioQuality,
					options: uo,
					label: g(k)("settings.preferredAudioQuality"),
					"onUpdate:modelValue": d[13] ||= (e) => g(y).preferredAudioQuality = e
				}, null, 8, ["model-value", "label"])]),
				a("div", aa, [s(S, {
					"model-value": g(y).loudnessNormalization,
					label: g(k)("settings.loudnessNormalization"),
					"onUpdate:modelValue": d[14] ||= (e) => g(y).loudnessNormalization = e
				}, null, 8, ["model-value", "label"])]),
				a("p", oa, h(g(k)("settings.loudnessNormalizationHelp")), 1)
			]),
			a("section", sa, [
				a("h3", ca, h(g(k)("settings.subtitles")), 1),
				a("div", la, [a("span", ua, h(g(k)("settings.defaultLanguage")), 1), s(w, {
					"model-value": g(y).defaultSubtitleLang ?? "",
					options: lo.value,
					label: g(k)("settings.defaultSubtitleLanguage"),
					"onUpdate:modelValue": es
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])]),
				a("div", da, [a("span", eo, h(g(k)("settings.captionSize")), 1), s(w, {
					"model-value": g(y).captionStyle.size,
					options: g(le),
					label: g(k)("settings.captionSize"),
					"onUpdate:modelValue": d[15] ||= (e) => q("size", e)
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])]),
				a("div", to, [a("span", no, h(g(k)("settings.captionColor")), 1), s(w, {
					"model-value": g(y).captionStyle.textColor,
					options: g(ue),
					label: g(k)("settings.captionColor"),
					"onUpdate:modelValue": d[16] ||= (e) => q("textColor", String(e))
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])]),
				a("div", ro, [a("span", io, h(g(k)("settings.captionBackground")), 1), s(w, {
					"model-value": g(y).captionStyle.background,
					options: g(et),
					label: g(k)("settings.captionBackground"),
					"onUpdate:modelValue": d[17] ||= (e) => q("background", e)
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])]),
				a("div", ao, [a("span", oo, h(g(k)("settings.captionEdge")), 1), s(w, {
					"model-value": g(y).captionStyle.edge,
					options: g(de),
					label: g(k)("settings.captionEdge"),
					"onUpdate:modelValue": d[18] ||= (e) => q("edge", e)
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])])
			])
		]));
	}
}), [["__scopeId", "data-v-f7949b54"]]), R = { class: "settings-page" }, z = { class: "settings-page__head" }, B = { class: "settings-page__eyebrow" }, V = { class: "settings-page__title" }, H = /*#__PURE__*/ O(/* @__PURE__ */ c({
	__name: "SettingsPage",
	setup(e) {
		let { t } = E(), n = [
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
		}), (e, r) => (f(), i("div", R, [a("header", z, [a("p", B, h(g(t)("settings.preferences")), 1), a("h1", V, h(g(t)("settings.title")), 1)]), s(x, {
			modelValue: u.value,
			"onUpdate:modelValue": r[0] ||= (e) => u.value = e,
			tabs: n,
			label: g(t)("settings.sectionsLabel")
		}, {
			appearance: v(() => [s(L, { panel: "appearance" })]),
			playback: v(() => [s(L, { panel: "playback" })]),
			security: v(() => [s(k)]),
			sessions: v(() => [s(A)]),
			_: 1
		}, 8, ["modelValue", "label"])]));
	}
}), [["__scopeId", "data-v-6b849802"]]);
export { H as default };

//# sourceMappingURL=SettingsPage-DbFEVaCF.js.map