import { t as e } from "./rolldown-runtime-BMBA7GOT.js";
import { Fragment as t, Teleport as n, Transition as r, TransitionGroup as i, computed as a, createApp as o, createBlock as s, createCommentVNode as c, createElementBlock as l, createElementVNode as u, createTextVNode as d, createVNode as f, defineAsyncComponent as p, defineComponent as m, getCurrentScope as h, inject as g, mergeModels as _, mergeProps as v, nextTick as y, normalizeClass as b, normalizeStyle as x, onBeforeUnmount as S, onMounted as C, onScopeDispose as w, openBlock as T, provide as E, readonly as D, ref as O, renderList as k, renderSlot as A, resolveDynamicComponent as j, shallowRef as ee, toDisplayString as M, toValue as N, unref as P, useId as F, useModel as I, watch as L, withCtx as R, withDirectives as z, withModifiers as te } from "vue";
import { createPinia as ne } from "pinia";
import { RouterLink as B, RouterView as re, createRouter as ie, createWebHistory as ae, routerKey as oe, useRoute as se, useRouter as ce } from "vue-router";
import { i as V } from "./safeRedirect-Hyly0sW5.js";
import { t as H } from "./IconButton-MY9-2Fnv.js";
import { i as le, l as ue, n as de, o as fe, r as pe, s as U } from "./useFocusTrap-P4kHjTIV.js";
import { n as W, t as me } from "./useMessages-CcIAZYvI.js";
import { n as G, t as K } from "./Icon-CkPyiVbe.js";
import { A as q, B as he, C as ge, D as _e, E as et, F as tt, I as nt, L as rt, M as it, N as at, O as ot, P as st, R as ct, S as lt, T as ut, V as dt, a as J, b as ft, i as pt, j as mt, k as ht, n as gt, r as _t, t as en, v as tn, w as nn, x as rn, y as an, z as on } from "./usePreferencesStore-mpfVu2sR.js";
import { a as sn, c as cn, i as ln, l as un, n as dn, o as fn, r as pn, s as mn, t as hn } from "./useSyncPlayStore-DlIo4qCS.js";
import { n as gn, r as Y } from "./useAuthStore-COXgE2rq.js";
import { n as _n, r as er, t as tr } from "./useProfileStore-CNQRa8rF.js";
import { i as nr, n as rr, r as ir, t as ar } from "./useImageSrc-CaP_4WBe.js";
import { A as or, C as sr, D as cr, E as lr, F as ur, I as dr, L as fr, M as pr, N as mr, O as hr, P as gr, S as _r, T as ei, _ as ti, b as ni, c as ri, d as ii, f as ai, g as oi, h as si, j as ci, k as li, l as ui, m as di, n as fi, o as pi, p as mi, r as hi, s as gi, t as _i, v as ea, x as ta, y as na } from "./client-CV4M6f86.js";
import { t as ra } from "./Modal-r0XrTzSe.js";
import { t as X } from "./Button-D2q2A-Hr.js";
import { t as ia } from "./Menu-nIR_AyOt.js";
import { t as aa } from "./NetworkHealthIndicator-DIKriP9U.js";
import { t as Z } from "./useToastStore-C-q9iRWV.js";
import { C as oa, S as sa, _ as ca, a as la, b as ua, c as da, d as fa, f as pa, g as ma, h as ha, i as ga, l as _a, m as eo, n as to, o as no, p as ro, r as io, s as ao, t as oo, u as so, v as co, w as lo, x as uo, y as fo } from "./cast-DS-hxUrx.js";
import { a as po, i as mo, n as ho, r as go, t as _o } from "./Kbd-DsZBJhgN.js";
import { t as es } from "./useLibrariesStore-BA_uHP3x.js";
import { a as ts, i as ns, n as Q, r as rs, t as $ } from "./focusable-ZipMrs2x.js";
import { t as is } from "./Tooltip-uv16aRZb.js";
import { t as as } from "./Spinner-__rUFi3w.js";
import { a as os } from "./shortcuts-CC4wpQJF.js";
import { n as ss, t as cs } from "./useApiBase-BXD5Hbq6.js";
import { t as ls } from "./safeHref-DBJvnC9v.js";
import { t as us } from "./EmptyState-CWbF6ybR.js";
import { n as ds, r as fs, t as ps } from "./useServerStore-XMDpISqo.js";
import { a as ms, c as hs, i as gs, l as _s, n as ec, o as tc, r as nc, s as rc, t as ic, u as ac } from "./useConnectionStore-Bp5S0PX_.js";
import { i as oc, n as sc, r as cc, t as lc } from "./usePageTitle-B0s_b3Ed.js";
import { a as uc, c as dc, i as fc, l as pc, n as mc, o as hc, r as gc, s as _c, t as el, u as tl } from "./messages-BbPq1LZ-.js";
import { t as nl } from "./PageHint-9JqyR3Tn.js";
import { o as rl, t as il } from "./MediaCard-14qemGHF.js";
import { t as al } from "./ThumbRating-CQwdZhcf.js";
import { t as ol } from "./MediaGrid-B4ZQHe8I.js";
import { t as sl } from "./MediaRow-B0ogDmZD.js";
import { t as cl } from "./Badge-D8IkWnLr.js";
import { t as ll } from "./Slider-6V2OKb89.js";
import { t as ul } from "./Switch-RTIBUGAG.js";
import { t as dl } from "./Chip-UqAAibkC.js";
import { t as fl } from "./Select-DXKQXCRv.js";
import { t as pl } from "./Combobox-CbFFcUMk.js";
import { t as ml } from "./ConfirmDialog-DuL7GRxM.js";
import { t as hl } from "./Skeleton-C0xAhLqP.js";
import { t as gl } from "./HomeRow-D-IIuH_u.js";
import { t as _l } from "./Tabs-6NGZDQpF.js";
import { n as eu, t as tu } from "./metadata-sources-DycwNLPu.js";
import { t as nu } from "./Input-CMZNh8cs.js";
import { t as ru } from "./Card-BtgoThuz.js";
import { n as iu, t as au } from "./logs-DI1camO5.js";
import { t as ou } from "./dashboard-CVwfq86K.js";
import { a as su, c as cu, d as lu, f as uu, h as du, i as fu, l as pu, m as mu, n as hu, o as gu, p as _u, r as ed, s as td, t as nd, u as rd } from "./users-6cw8YVcP.js";
import { i as id, n as ad, r as od } from "./webhooks-Bza62cOd.js";
import { t as sd } from "./services-C958-NQP.js";
import { t as cd } from "./integrations-Btdsz3bM.js";
import { t as ld } from "./backup-BqNZuORb.js";
import { t as ud } from "./cast-L-3QWnU9.js";
import { t as dd } from "./dlnaServer-Czvg_-yY.js";
import { t as fd } from "./remoteAccess-Cj5ADAcV.js";
import { t as pd } from "./liveTv-CPN7GXY-.js";
import { t as md } from "./collections-CBp7DCDg.js";
import { t as hd } from "./history-q-1eM6sp.js";
import { t as gd } from "./syncPlay-2EQHy7YP.js";
import { n as _d, r as ef, t as tf } from "./libraries-4_nW7Z8V.js";
import { n as nf, r as rf, t as af } from "./useSettingsPrefs-DjELc-a9.js";
import { i as of, n as sf, r as cf, t as lf } from "./plugins-uSwixlVM.js";
import { n as uf, r as df, t as ff } from "./maintenance-C6nfVGNU.js";
import { t as pf } from "./hubDashboard-C0rTVa6D.js";
import { n as mf, t as hf } from "./media-query-BSZV7EI8.js";
import { t as gf } from "./LoginForm-BY0Aw4x0.js";
import { t as _f } from "./SignupForm-CTqH_vJZ.js";
import { r as ep } from "./wireErrors-Cm6rYI1z.js";
import { t as tp } from "./useMediaStore-CCnaHjyu.js";
import { a as np, i as rp, n as ip, o as ap, r as op, t as sp } from "./useUserItemDataStore-DIoSnlUG.js";
import { a as cp, i as lp, n as up, r as dp, t as fp } from "./libraries-CvkNmEh6.js";
import { n as pp, t as mp } from "./debounce-Cz3OzTuk.js";
import { i as hp, n as gp, o as _p, r as em } from "./usePlayerStore-bZI2L_dj.js";
import { n as tm, t as nm } from "./useThemesStore-D4-y-J0I.js";
import { t as rm } from "./useOnline-BNl9otos.js";
import { n as im, t as am } from "./useNow-rr-491h2.js";
import { t as om } from "./useResumeSync-CjeQ3NN_.js";
import { t as sm } from "./HelpText-8bUh1rWb.js";
import { t as cm } from "./useAnchoredPlacement-BQatBxmG.js";
// src/components/ui/Sheet.vue?vue&type=script&setup=true&lang.ts
var lm = ["aria-labelledby"], um = {
	key: 0,
	class: "phlix-sheet__header"
}, dm = ["id"], fm = { class: "phlix-sheet__body" }, pm = {
	key: 1,
	class: "phlix-sheet__footer"
}, mm = /*#__PURE__*/ G(/* @__PURE__ */ m({
	__name: "Sheet",
	props: {
		modelValue: { type: Boolean },
		title: {},
		side: { default: "right" },
		dismissible: {
			type: Boolean,
			default: !0
		},
		hideClose: {
			type: Boolean,
			default: !1
		},
		initialFocus: {
			type: [String, Function],
			default: void 0
		}
	},
	emits: ["update:modelValue", "close"],
	setup(e, { emit: t }) {
		let { t: i } = W(), o = e, d = t, p = a(() => o.modelValue), m = O(null), h = F();
		function g() {
			d("update:modelValue", !1), d("close");
		}
		function _() {
			o.dismissible && g();
		}
		return U(m, p, {
			onEscape: () => o.dismissible ? (g(), !0) : !1,
			initialFocus: () => o.initialFocus
		}), (t, a) => (T(), s(n, { to: "body" }, [f(r, { name: `phlix-sheet-${e.side}` }, {
			default: R(() => [e.modelValue ? (T(), l("div", {
				key: 0,
				class: b(["phlix-sheet", `phlix-sheet--${e.side}`]),
				onPointerdown: te(_, ["self"])
			}, [u("aside", {
				ref_key: "panelEl",
				ref: m,
				class: "phlix-sheet__panel",
				role: "dialog",
				"aria-modal": "true",
				"aria-labelledby": e.title ? P(h) : void 0,
				tabindex: "-1"
			}, [
				e.title || !e.hideClose ? (T(), l("header", um, [e.title ? (T(), l("h2", {
					key: 0,
					id: P(h),
					class: "phlix-sheet__title"
				}, M(e.title), 9, dm)) : c("", !0), e.hideClose ? c("", !0) : (T(), s(H, v({
					key: 1,
					name: "x",
					label: P(i)("common.close"),
					size: "sm"
				}, { [P(pe)]: "" }, { onClick: g }), null, 16, ["label"]))])) : c("", !0),
				u("div", fm, [A(t.$slots, "default", {}, void 0, !0)]),
				t.$slots.footer ? (T(), l("footer", pm, [A(t.$slots, "footer", {}, void 0, !0)])) : c("", !0)
			], 8, lm)], 34)) : c("", !0)]),
			_: 3
		}, 8, ["name"])]));
	}
}), [["__scopeId", "data-v-dfaa54e2"]]);
// src/composables/useHeaderHideOnScroll.ts
function hm(e) {
	let t = O(0), n = O("none"), r = O(!1), i = O(!1);
	function a() {
		let t = e?.value;
		if (!t || typeof document > "u") return !1;
		let n = document.activeElement;
		return n !== null && n !== document.body && t.contains(n);
	}
	function o() {
		r.value = !1, n.value = "none", t.value = typeof window < "u" ? window.scrollY : 0;
	}
	function s() {
		if (typeof window > "u" || i.value) return;
		let e = window.scrollY, o = e - t.value;
		Math.abs(o) > 50 && (n.value = o > 0 ? "down" : "up", t.value = e), e > 50 ? r.value = n.value === "down" && !a() : r.value = !1;
	}
	let c = null;
	function l(e) {
		i.value = e.matches, i.value && (r.value = !1, n.value = "none");
	}
	if (typeof window < "u" && typeof window.addEventListener == "function") {
		if (typeof window.matchMedia == "function" && (c = window.matchMedia("(prefers-reduced-motion: reduce)"), i.value = c.matches, c.addEventListener("change", l)), window.addEventListener("scroll", s, { passive: !0 }), w(() => {
			window.removeEventListener("scroll", s), c?.removeEventListener("change", l), c = null;
		}), e) {
			let t = () => {
				r.value && o();
			}, n = null, i = L(e, (e) => {
				let r = e ?? null;
				r !== n && (n?.removeEventListener("focusin", t), n = r, n?.addEventListener("focusin", t));
			}, { immediate: !0 });
			w(() => {
				i(), n?.removeEventListener("focusin", t), n = null;
			});
		}
		s();
	}
	return {
		isHidden: D(r),
		scrollDirection: D(n),
		reveal: o
	};
}
// src/app/AppLayout.vue?vue&type=script&setup=true&lang.ts
var gm = { class: "shell" }, _m = {
	class: "shell__skip",
	href: "#main"
}, eh = { class: "shell__inner" }, th = { class: "shell__brand" }, nh = ["aria-label"], rh = { class: "shell__actions" }, ih = {
	id: "main",
	tabindex: "-1",
	class: "shell__main"
}, ah = {
	key: 0,
	class: "shell__footer"
}, oh = /*#__PURE__*/ G(/* @__PURE__ */ m({
	__name: "AppLayout",
	setup(e) {
		let t = J(), n = O(!1), r = O(null), { t: i } = W(), { isHidden: a } = hm(r);
		return (e, o) => (T(), l("div", gm, [
			u("a", _m, M(P(i)("shell.skipToContent")), 1),
			f(V, { enabled: P(t).atmosphere }, null, 8, ["enabled"]),
			u("header", {
				ref_key: "barRef",
				ref: r,
				class: b(["shell__bar", { "is-hidden": P(a) }])
			}, [u("div", eh, [
				u("div", th, [A(e.$slots, "logo", {}, () => [o[3] ||= u("span", { class: "shell__wordmark" }, [d("Phlix"), u("span", { class: "shell__dot" }, ".")], -1)], !0)]),
				u("nav", {
					class: "shell__nav",
					"aria-label": P(i)("shell.primaryNav")
				}, [A(e.$slots, "nav", {}, void 0, !0)], 8, nh),
				o[4] ||= u("span", { class: "shell__spacer" }, null, -1),
				u("div", rh, [A(e.$slots, "actions", {}, void 0, !0)]),
				e.$slots.nav ? (T(), s(H, {
					key: 0,
					class: "shell__hamburger",
					name: "menu",
					label: P(i)("shell.openMenu"),
					variant: "ghost",
					onClick: o[0] ||= (e) => n.value = !0
				}, null, 8, ["label"])) : c("", !0)
			])], 2),
			u("main", ih, [A(e.$slots, "default", {}, void 0, !0)]),
			e.$slots.footer ? (T(), l("footer", ah, [A(e.$slots, "footer", {}, void 0, !0)])) : c("", !0),
			f(mm, {
				modelValue: n.value,
				"onUpdate:modelValue": o[2] ||= (e) => n.value = e,
				side: "left",
				title: P(i)("shell.menu")
			}, {
				default: R(() => [u("nav", {
					class: "shell__drawer",
					onClick: o[1] ||= (e) => n.value = !1
				}, [A(e.$slots, "nav", {}, void 0, !0)])]),
				_: 3
			}, 8, ["modelValue", "title"])
		]));
	}
}), [["__scopeId", "data-v-d852cbda"]]), sh = {
	key: 0,
	class: "custody-starve",
	role: "status",
	"aria-live": "polite"
}, ch = { class: "custody-starve__copy" }, lh = /*#__PURE__*/ G(/* @__PURE__ */ m({
	__name: "CustodyStarveBanner",
	setup(e) {
		let t = hn(), { t: n } = W(), r = a(() => t.syncPlayCustodyStarved || t.hubRelayCustodyStarved), i = O(!1);
		L(r, (e, t) => {
			e && !t && (i.value = !1);
		});
		let o = a(() => r.value && !i.value);
		return (e, t) => o.value ? (T(), l("div", sh, [
			f(K, {
				name: "alert",
				class: "custody-starve__icon"
			}),
			u("span", ch, M(P(n)("shell.custodyStarveBanner")), 1),
			u("button", {
				type: "button",
				class: "custody-starve__dismiss",
				onClick: t[0] ||= (e) => i.value = !0
			}, M(P(n)("common.dismiss")), 1)
		])) : c("", !0);
	}
}), [["__scopeId", "data-v-78f27d2e"]]), uh = ["aria-label", "title"], dh = /*#__PURE__*/ G(/* @__PURE__ */ m({
	__name: "ThemeToggle",
	setup(e) {
		let t = J(), { t: n } = W(), r = g(oe, null), i = [
			"nocturne",
			"daylight",
			"midnight"
		], o = {
			nocturne: "moon",
			daylight: "sun",
			midnight: "monitor"
		}, c = {
			nocturne: "Nocturne",
			daylight: "Daylight",
			midnight: "Midnight"
		}, u = a(() => i.includes(t.theme)), d = a(() => !u.value && r?.hasRoute("settings") === !0), p = a(() => {
			let e = i.indexOf(t.theme);
			return i[(e + 1) % i.length];
		}), m = a(() => o[t.theme] ?? "moon"), h = a(() => n("shell.themeToggleLabel", {
			current: c[t.theme] ?? t.theme,
			next: c[p.value]
		}));
		function _() {
			u.value && (t.theme = p.value);
		}
		return (e, t) => u.value ? (T(), s(H, {
			key: 0,
			name: m.value,
			label: h.value,
			variant: "ghost",
			onClick: _
		}, null, 8, ["name", "label"])) : d.value ? (T(), s(P(B), {
			key: 1,
			to: { name: "settings" },
			class: "phlix-themetoggle phlix-themetoggle--link",
			"aria-label": h.value,
			title: h.value
		}, {
			default: R(() => [f(K, { name: m.value }, null, 8, ["name"])]),
			_: 1
		}, 8, ["aria-label", "title"])) : (T(), l("span", {
			key: 2,
			class: "phlix-themetoggle phlix-themetoggle--inert",
			role: "button",
			tabindex: "0",
			"aria-disabled": "true",
			"aria-label": h.value,
			title: h.value
		}, [f(K, { name: m.value }, null, 8, ["name"])], 8, uh));
	}
}), [["__scopeId", "data-v-bfefba1b"]]);
function fh(e) {
	return e?.features?.profiles ?? e?.app !== "hub";
}
// src/app/shellPaths.ts
function ph(e) {
	return e?.routerBase ?? "/app";
}
// src/app/UserMenu.vue?vue&type=script&setup=true&lang.ts
var mh = ["aria-label", "aria-expanded"], hh = {
	key: 0,
	class: "usermenu__avatar"
}, gh = ["src", "alt"], _h = ["data-initials"], eg = ["aria-label"], tg = { class: "usermenu__head" }, ng = { class: "usermenu__avatar usermenu__avatar--lg" }, rg = ["src", "alt"], ig = ["data-initials"], ag = { class: "usermenu__name" }, og = /*#__PURE__*/ G(/* @__PURE__ */ m({
	__name: "UserMenu",
	setup(e) {
		let n = Y(), r = er(), i = ce(), o = g("phlixConfig", null), p = a(() => ph(o)), m = a(() => fh(o)), { t: h } = W(), { imgSrc: _ } = ar(), v = O(!1), y = O(null), b = O(null), x = a(() => n.user?.username || n.user?.name || n.user?.email || h("shell.account")), C = O(!1);
		function w(e) {
			let t = e.trim().split(/\s+/).filter(Boolean);
			return t.length === 0 ? "?" : t.length === 1 ? t[0].slice(0, 2).toUpperCase() : (t[0][0] + t[t.length - 1][0]).toUpperCase();
		}
		L(() => n.user?.avatar_url, () => {
			C.value = !1;
		});
		function E() {
			v.value = !1;
		}
		function D(e) {
			E(), i.push(e);
		}
		function k() {
			E(), n.logout();
		}
		function A() {
			E(), r.openGate();
		}
		let j = a(() => !r.loaded || r.hasMultipleProfiles), ee = a(() => r.activeProfileId === null ? null : `${p.value}/parental?profile=${r.activeProfileId}`), N = a(() => n.isAdmin && ee.value !== null);
		function F() {
			ee.value !== null && D(ee.value);
		}
		U(b, v, {
			lockScroll: !1,
			onEscape: () => (E(), !0)
		});
		function I(e, t) {
			e[(t + e.length) % e.length]?.focus();
		}
		function R(e) {
			let t = Array.from(b.value?.querySelectorAll("[role=\"menuitem\"]:not([disabled])") ?? []);
			if (t.length === 0) return;
			let n = t.indexOf(document.activeElement);
			switch (e.key) {
				case "ArrowDown":
					e.preventDefault(), I(t, n + 1);
					break;
				case "ArrowUp":
					e.preventDefault(), I(t, n === -1 ? -1 : n - 1);
					break;
				case "Home":
					e.preventDefault(), t[0]?.focus();
					break;
				case "End": e.preventDefault(), t[t.length - 1]?.focus();
			}
		}
		function z(e) {
			y.value && !y.value.contains(e.target) && E();
		}
		return L(v, (e) => {
			typeof document < "u" && (e ? document.addEventListener("pointerdown", z, !0) : document.removeEventListener("pointerdown", z, !0));
		}), S(() => {
			typeof document < "u" && document.removeEventListener("pointerdown", z, !0);
		}), (e, r) => (T(), l("div", {
			ref_key: "rootEl",
			ref: y,
			class: "usermenu"
		}, [u("button", {
			type: "button",
			class: "usermenu__trigger",
			"aria-label": P(n).isLoggedIn ? P(h)("shell.accountNamed", { name: x.value }) : P(h)("shell.account"),
			"aria-haspopup": "menu",
			"aria-expanded": v.value,
			onClick: r[1] ||= (e) => v.value = !v.value
		}, [P(n).isLoggedIn ? (T(), l("span", hh, [P(n).user?.avatar_url && !C.value ? (T(), l("img", {
			key: 0,
			src: P(_)(P(n).user.avatar_url),
			alt: x.value,
			class: "usermenu__avatar-img",
			onError: r[0] ||= (e) => C.value = !0
		}, null, 40, gh)) : (T(), l("span", {
			key: 1,
			class: "usermenu__avatar-initials",
			"data-initials": w(x.value),
			"aria-hidden": "true"
		}, null, 8, _h))])) : (T(), s(K, {
			key: 1,
			name: "user"
		}))], 8, mh), v.value ? (T(), l("div", {
			key: 0,
			ref_key: "panelEl",
			ref: b,
			class: "usermenu__panel",
			role: "menu",
			"aria-label": P(h)("shell.account"),
			tabindex: "-1",
			onKeydown: R
		}, [P(n).isLoggedIn ? (T(), l(t, { key: 0 }, [
			u("div", tg, [u("span", ng, [P(n).user?.avatar_url && !C.value ? (T(), l("img", {
				key: 0,
				src: P(_)(P(n).user.avatar_url),
				alt: x.value,
				class: "usermenu__avatar-img",
				onError: r[2] ||= (e) => C.value = !0
			}, null, 40, rg)) : (T(), l("span", {
				key: 1,
				class: "usermenu__avatar-initials",
				"data-initials": w(x.value),
				"aria-hidden": "true"
			}, null, 8, ig))]), u("span", ag, M(x.value), 1)]),
			u("button", {
				type: "button",
				class: "usermenu__item",
				role: "menuitem",
				onClick: r[3] ||= (e) => D(`${p.value}/history`)
			}, [f(K, { name: "film" }), d(" " + M(P(h)("shell.watchHistory")), 1)]),
			u("button", {
				type: "button",
				class: "usermenu__item",
				role: "menuitem",
				"data-testid": "usermenu-playlists",
				onClick: r[4] ||= (e) => D(`${p.value}/playlists`)
			}, [f(K, { name: "list" }), d(" " + M(P(h)("shell.playlists")), 1)]),
			m.value ? (T(), l(t, { key: 0 }, [
				j.value ? (T(), l("button", {
					key: 0,
					type: "button",
					class: "usermenu__item",
					role: "menuitem",
					"data-testid": "usermenu-switch-profile",
					onClick: A
				}, [f(K, { name: "users" }), d(" " + M(P(h)("shell.switchProfile")), 1)])) : c("", !0),
				u("button", {
					type: "button",
					class: "usermenu__item",
					role: "menuitem",
					"data-testid": "usermenu-manage-profiles",
					onClick: r[5] ||= (e) => D(`${p.value}/profiles`)
				}, [f(K, { name: "settings" }), d(" " + M(P(h)("shell.manageProfiles")), 1)]),
				N.value ? (T(), l("button", {
					key: 1,
					type: "button",
					class: "usermenu__item",
					role: "menuitem",
					"data-testid": "usermenu-parental",
					onClick: F
				}, [f(K, { name: "lock" }), d(" " + M(P(h)("shell.parentalControls")), 1)])) : c("", !0)
			], 64)) : c("", !0),
			u("button", {
				type: "button",
				class: "usermenu__item",
				role: "menuitem",
				onClick: r[6] ||= (e) => D(`${p.value}/settings`)
			}, [f(K, { name: "settings" }), d(" " + M(P(h)("shell.settings")), 1)]),
			u("button", {
				type: "button",
				class: "usermenu__item",
				role: "menuitem",
				onClick: k
			}, [f(K, { name: "log-out" }), d(" " + M(P(h)("shell.signOut")), 1)])
		], 64)) : (T(), l("button", {
			key: 1,
			type: "button",
			class: "usermenu__item",
			role: "menuitem",
			onClick: r[7] ||= (e) => D(`${p.value}/login`)
		}, [f(K, { name: "user" }), d(" " + M(P(h)("shell.signIn")), 1)]))], 40, eg)) : c("", !0)], 512));
	}
}), [["__scopeId", "data-v-a7848e73"]]), sg = { class: "pin-prompt__hint" }, cg = {
	class: "pin-prompt__label",
	for: "pin-prompt-field"
}, lg = [
	"disabled",
	"aria-describedby",
	"aria-invalid",
	"value"
], ug = ["id"], dg = { class: "pin-prompt__actions" }, fg = /*#__PURE__*/ G(/* @__PURE__ */ m({
	__name: "PinPrompt",
	props: {
		modelValue: { type: Boolean },
		profileId: {},
		profileName: {}
	},
	emits: [
		"update:modelValue",
		"verified",
		"no-pin"
	],
	setup(e, { emit: t }) {
		let n = e, r = t, i = er(), { t: o } = W(), p = O(""), m = O(!1), h = O(""), g = O(null), _ = a(() => `pin-prompt-error-${n.profileId || "none"}`), v = a(() => p.value.length > 0 && !m.value);
		L(() => n.modelValue, (e) => {
			e && (p.value = "", h.value = "", m.value = !1, y(() => g.value?.focus()));
		}, { immediate: !0 });
		async function b() {
			if (m.value || p.value.length === 0) return;
			m.value = !0, h.value = "";
			let e = await i.verifyPin(n.profileId, p.value);
			switch (m.value = !1, e.kind) {
				case "ok":
					p.value = "", r("verified"), r("update:modelValue", !1);
					return;
				case "mismatch":
					h.value = e.message, p.value = "", y(() => g.value?.focus());
					return;
				case "no-pin":
					p.value = "", r("no-pin"), r("update:modelValue", !1);
					return;
				case "throttled":
				case "error": h.value = e.message;
			}
		}
		function x() {
			m.value || (p.value = "", h.value = "", r("update:modelValue", !1));
		}
		return (t, n) => (T(), s(ra, {
			"model-value": e.modelValue,
			title: P(o)("profiles.pinTitle"),
			"onUpdate:modelValue": n[1] ||= (e) => {
				e || x();
			}
		}, {
			default: R(() => [u("form", {
				class: "pin-prompt",
				onSubmit: te(b, ["prevent"])
			}, [
				u("p", sg, M(P(o)("profiles.pinHint", { name: e.profileName })), 1),
				u("label", cg, M(P(o)("profiles.pinLabel")), 1),
				u("input", {
					id: "pin-prompt-field",
					ref_key: "inputEl",
					ref: g,
					class: "pin-prompt__field",
					"data-testid": "pin-prompt-input",
					type: "password",
					inputmode: "numeric",
					maxlength: "6",
					autocomplete: "off",
					disabled: m.value,
					"aria-describedby": h.value ? _.value : void 0,
					"aria-invalid": h.value ? "true" : void 0,
					value: p.value,
					onInput: n[0] ||= (e) => p.value = e.target.value
				}, null, 40, lg),
				h.value ? (T(), l("p", {
					key: 0,
					id: _.value,
					class: "pin-prompt__error",
					"data-testid": "pin-prompt-error",
					role: "alert",
					"aria-live": "assertive"
				}, M(h.value), 9, ug)) : c("", !0),
				u("div", dg, [f(X, {
					variant: "ghost",
					type: "button",
					disabled: m.value,
					onClick: x
				}, {
					default: R(() => [d(M(P(o)("profiles.cancel")), 1)]),
					_: 1
				}, 8, ["disabled"]), f(X, {
					type: "submit",
					variant: "solid",
					loading: m.value,
					disabled: !v.value
				}, {
					default: R(() => [d(M(P(o)("profiles.pinUnlock")), 1)]),
					_: 1
				}, 8, ["loading", "disabled"])])
			], 32)]),
			_: 1
		}, 8, ["model-value", "title"]));
	}
}), [["__scopeId", "data-v-8e5e15e2"]]), pg = ["aria-label"], mg = { class: "whos__inner" }, hg = { class: "whos__title" }, gg = {
	key: 0,
	class: "whos__states",
	"data-testid": "whos-loading",
	"aria-live": "polite"
}, _g = { class: "whos__state-text" }, e_ = {
	key: 1,
	class: "whos__states",
	"data-testid": "whos-error",
	role: "alert"
}, t_ = { class: "whos__state-text" }, n_ = {
	key: 2,
	class: "whos__grid"
}, r_ = [
	"disabled",
	"data-testid",
	"onClick"
], i_ = {
	class: "whos__avatar",
	"aria-hidden": "true"
}, a_ = ["src"], o_ = {
	key: 1,
	class: "whos__avatar-initials"
}, s_ = { class: "whos__name" }, c_ = {
	key: 0,
	class: "whos__active-badge"
}, l_ = {
	key: 3,
	class: "whos__inline-error",
	role: "alert"
}, u_ = /*#__PURE__*/ G(/* @__PURE__ */ m({
	__name: "WhoIsWatching",
	setup(e) {
		let n = er(), r = Y(), i = ce(), { t: o } = W(), s = g("phlixConfig", null), d = a(() => {
			let e = n.error ?? "", t = n.errorCode;
			if (t === null) return e;
			if (cr(t)) return _r(t, s?.locale, e);
			let r = o(t);
			return r === t ? e : r;
		}), { imgSrc: p } = ar(), m = a(() => n.loading && !n.loaded), h = a(() => n.loaded === !1 && n.error !== null), _ = O(null), v = O(!0);
		function x() {
			r.logout();
		}
		U(_, v, { onEscape: () => h.value ? (x(), !0) : !1 }), L(() => n.loaded, (e) => {
			e && y(() => {
				let e = _.value?.querySelectorAll(".whos__tile:not([disabled])");
				e?.length && (_.value?.querySelector(".whos__tile--active:not([disabled])") ?? e[0]).focus();
			});
		}, { immediate: !0 }), C(() => {
			n.load();
		});
		function S(e) {
			let t = e.trim().split(/\s+/).filter(Boolean);
			return t.length === 0 ? "?" : t.length === 1 ? t[0].slice(0, 2).toUpperCase() : (t[0][0] + t[t.length - 1][0]).toUpperCase();
		}
		async function w(e) {
			n.switchingId === null && (e === n.activeProfileId ? await n.switchTo(e) : E.value = e);
		}
		let E = O(null), D = a(() => n.profiles.find((e) => e.id === E.value)?.name ?? "");
		async function A() {
			let e = E.value;
			E.value = null, e !== null && await n.switchTo(e);
		}
		function j() {
			let e = E.value;
			E.value = null, e !== null && i.push({
				name: "parental",
				query: { profile: e }
			});
		}
		return (e, r) => (T(), l("div", {
			ref_key: "rootEl",
			ref: _,
			class: "whos",
			role: "dialog",
			"aria-modal": "true",
			tabindex: "-1",
			"aria-label": P(o)("profiles.whoIsWatching")
		}, [u("div", mg, [
			u("h1", hg, M(P(o)("profiles.whoIsWatching")), 1),
			m.value ? (T(), l("div", gg, [r[3] ||= u("span", {
				class: "whos__spinner",
				"aria-hidden": "true"
			}, null, -1), u("p", _g, M(P(o)("profiles.loading")), 1)])) : h.value ? (T(), l("div", e_, [
				u("p", t_, M(d.value), 1),
				u("button", {
					type: "button",
					class: "whos__retry",
					onClick: r[0] ||= (e) => P(n).retry()
				}, M(P(o)("common.retry")), 1),
				u("button", {
					type: "button",
					class: "whos__signout",
					"data-testid": "whos-signout",
					onClick: r[1] ||= (e) => x()
				}, M(P(o)("shell.signOut")), 1)
			])) : (T(), l("ul", n_, [(T(!0), l(t, null, k(P(n).profiles, (e) => (T(), l("li", {
				key: e.id,
				class: "whos__cell"
			}, [u("button", {
				type: "button",
				class: b(["whos__tile", {
					"whos__tile--active": e.is_active,
					"whos__tile--busy": P(n).switchingId === e.id
				}]),
				disabled: e.id === P(n).switchingId,
				"data-testid": `whos-tile-${e.id}`,
				onClick: (t) => w(e.id)
			}, [
				u("span", i_, [e.avatar_url ? (T(), l("img", {
					key: 0,
					src: P(p)(e.avatar_url),
					alt: "",
					class: "whos__avatar-img"
				}, null, 8, a_)) : (T(), l("span", o_, M(S(e.name)), 1))]),
				u("span", s_, M(e.name), 1),
				e.is_active ? (T(), l("span", c_, M(P(o)("profiles.active")), 1)) : c("", !0)
			], 10, r_)]))), 128))])),
			P(n).error && P(n).loaded ? (T(), l("p", l_, M(d.value), 1)) : c("", !0),
			f(fg, {
				"model-value": E.value !== null,
				"profile-id": E.value ?? "",
				"profile-name": D.value,
				"onUpdate:modelValue": r[2] ||= (e) => {
					e || (E.value = null);
				},
				onVerified: A,
				onNoPin: j
			}, null, 8, [
				"model-value",
				"profile-id",
				"profile-name"
			])
		])], 8, pg));
	}
}), [["__scopeId", "data-v-9d3b6003"]]), d_ = ["aria-label"], f_ = [
	"role",
	"onPointerenter",
	"onPointerleave",
	"onFocusin",
	"onFocusout"
], p_ = { class: "phlix-toast__content" }, m_ = {
	key: 0,
	class: "phlix-toast__title"
}, h_ = { class: "phlix-toast__message" }, g_ = ["onClick"], __ = 0, e1 = /*#__PURE__*/ G(/* @__PURE__ */ m({
	__name: "ToastHost",
	props: { position: { default: "bottom" } },
	setup(e) {
		let { t: r } = W(), a = Z(), o = {
			neutral: "info",
			success: "success",
			warning: "alert",
			error: "error",
			info: "info"
		}, d = (e) => e.icon ?? o[e.tone];
		return C(() => {
			__++;
		}), S(() => {
			__--;
		}), (o, p) => (T(), s(n, { to: "body" }, [u("div", {
			class: b(["phlix-toasts", `phlix-toasts--${e.position}`]),
			role: "region",
			"aria-label": P(r)("common.notifications")
		}, [f(i, { name: "phlix-toast" }, {
			default: R(() => [(T(!0), l(t, null, k(P(a).toasts, (e) => (T(), l("div", {
				key: e.id,
				class: b(["phlix-toast", `phlix-toast--${e.tone}`]),
				role: e.tone === "error" ? "alert" : "status",
				onPointerenter: (t) => P(a).hold(e.id, "pointer"),
				onPointerleave: (t) => P(a).release(e.id, "pointer"),
				onFocusin: (t) => P(a).hold(e.id, "focus"),
				onFocusout: (t) => P(a).release(e.id, "focus")
			}, [
				f(K, {
					name: d(e),
					class: "phlix-toast__icon"
				}, null, 8, ["name"]),
				u("div", p_, [e.title ? (T(), l("p", m_, M(e.title), 1)) : c("", !0), u("p", h_, M(e.message), 1)]),
				e.action ? (T(), l("button", {
					key: 0,
					type: "button",
					class: "phlix-toast__action",
					onClick: (t) => {
						e.action.onClick(), P(a).dismiss(e.id);
					}
				}, M(e.action.label), 9, g_)) : c("", !0),
				f(H, {
					name: "x",
					label: P(r)("common.dismiss"),
					size: "sm",
					class: "phlix-toast__close",
					onClick: (t) => P(a).dismiss(e.id)
				}, null, 8, ["label", "onClick"])
			], 42, f_))), 128))]),
			_: 1
		})], 10, d_)]));
	}
}), [["__scopeId", "data-v-835da51e"]]);
// src/composables/useCommandPaletteHotkey.ts
function t1() {
	let e = po(), t = (t) => {
		!t.metaKey && !t.ctrlKey || t.altKey || t.key !== "k" && t.key !== "K" || (t.preventDefault(), e.togglePalette());
	};
	typeof document < "u" && typeof document.addEventListener == "function" && (document.addEventListener("keydown", t), w(() => document.removeEventListener("keydown", t)));
}
// src/composables/usePreconnect.ts
function n1(e, t) {
	let n = (e ?? "").trim(), r;
	if (!n) return null;
	try {
		r = t ? new URL(n, t) : new URL(n);
	} catch {
		return null;
	}
	return r.protocol === "http:" || r.protocol === "https:" ? r.origin : null;
}
function r1(e) {
	let t = n1(e.documentOrigin) ?? void 0, n = (e.imageOrigin ?? "").trim() || (e.apiBase ?? "").trim();
	if (!n) return null;
	let r = n1(n, t);
	return !r || t && r === t ? null : r;
}
function i1(e, t) {
	let n = document.head.querySelectorAll(`link[rel~="${e}"]`);
	for (let e of Array.from(n)) if (n1(e.href) === t) return !0;
	return !1;
}
function a1(e, t, n, r) {
	if (i1(e, t)) return;
	let i = document.createElement("link");
	i.rel = e, i.href = t, n && (i.crossOrigin = "anonymous"), document.head.appendChild(i), r.push(i);
}
function o1(e, t = {}) {
	if (typeof document > "u" || typeof window > "u") return;
	let n = n1(window.location?.origin), r = Array.isArray(e) ? e : e == null ? [] : [e], i = [], a = /* @__PURE__ */ new Set();
	for (let e of r) {
		let r = n1(e);
		r && (n && r === n || a.has(r) || (a.add(r), a1("preconnect", r, t.crossOrigin === !0, i), a1("dns-prefetch", r, !1, i)));
	}
	i.length && w(() => {
		for (let e of i) e.remove();
		i.length = 0;
	});
}
// src/composables/spatial-nav.ts
function s1(e) {
	return {
		x: (e.left + e.right) / 2,
		y: (e.top + e.bottom) / 2
	};
}
var c1 = .5, l1 = 2, u1 = 1e6;
function d1(e, t, n, r) {
	return e < r && n < t;
}
function f1(e, t, n) {
	let r = s1(e), i = null, a = 1e400;
	for (let o of n) {
		let n = s1(o.rect), s, c, l;
		switch (t) {
			case "right":
				if (n.x <= r.x + c1) continue;
				s = n.x - r.x, c = Math.abs(n.y - r.y), l = d1(e.top, e.bottom, o.rect.top, o.rect.bottom);
				break;
			case "left":
				if (n.x >= r.x - c1) continue;
				s = r.x - n.x, c = Math.abs(n.y - r.y), l = d1(e.top, e.bottom, o.rect.top, o.rect.bottom);
				break;
			case "down":
				if (n.y <= r.y + c1) continue;
				s = n.y - r.y, c = Math.abs(n.x - r.x), l = d1(e.left, e.right, o.rect.left, o.rect.right);
				break;
			case "up":
				if (n.y >= r.y - c1) continue;
				s = r.y - n.y, c = Math.abs(n.x - r.x), l = d1(e.left, e.right, o.rect.left, o.rect.right);
		}
		let u = s + l1 * c;
		l && (u -= u1), (u < a || u === a && (i === null || o.id < i.id)) && (a = u, i = o);
	}
	return i;
}
// src/composables/useSpatialNav.ts
var p1 = {
	up: ["ArrowUp"],
	down: ["ArrowDown"],
	left: ["ArrowLeft"],
	right: ["ArrowRight"]
};
function m1(e) {
	return {
		left: e.left,
		top: e.top,
		right: e.right,
		bottom: e.bottom
	};
}
function h1(e) {
	return e.width <= 0 && e.height <= 0;
}
function g1() {
	let e = Array.from(Q), t = (e) => {
		let t = e.getAttribute("data-focus-order");
		if (t === null || t === "") return 1e400;
		let n = Number(t);
		return Number.isFinite(n) ? n : 1e400;
	};
	return e.map((e, n) => ({
		el: e,
		i: n,
		order: t(e)
	})).sort((e, t) => e.order - t.order || e.i - t.i).map((e) => e.el);
}
function _1(e = {}) {
	let t = {
		...p1,
		...e.keymap
	}, n = /* @__PURE__ */ new WeakMap(), r = 0;
	function i(e) {
		let t = n.get(e);
		if (t !== void 0 && t.gen === r) return t.rect;
		let i = e.getBoundingClientRect();
		return n.set(e, {
			gen: r,
			rect: i
		}), i;
	}
	function a() {
		r += 1;
	}
	function o() {
		let e = [], t = /* @__PURE__ */ new Map(), n = 0;
		for (let r of Q) {
			let a = i(r);
			if (h1(a)) continue;
			let o = String(n++);
			e.push({
				id: o,
				rect: m1(a)
			}), t.set(o, r);
		}
		return {
			candidates: e,
			byId: t
		};
	}
	function s(e) {
		let t = /* @__PURE__ */ new Set();
		for (let n of Q) e.contains(n) && t.add(n);
		for (let n of le(e)) t.add(n);
		let n = [], r = /* @__PURE__ */ new Map(), a = 0;
		for (let e of t) {
			let t = i(e);
			if (h1(t)) continue;
			let o = String(a++);
			n.push({
				id: o,
				rect: m1(t)
			}), r.set(o, e);
		}
		return {
			candidates: n,
			byId: r
		};
	}
	function c(e = null) {
		let t = typeof document < "u" ? document.activeElement : null;
		if (e && t && e.contains(t)) {
			let e = i(t);
			if (!h1(e)) return m1(e);
		}
		if (t && Q.has(t)) {
			let e = i(t);
			if (!h1(e)) return m1(e);
		}
		if (t && t !== document.body && t !== document.documentElement) {
			let e = i(t);
			if (!h1(e) && function(e) {
				return typeof window > "u" ? !1 : e.left < window.innerWidth && e.right > 0 && e.top < window.innerHeight && e.bottom > 0;
			}(m1(e))) return m1(e);
		}
		return null;
	}
	function l(t, n = null) {
		let { candidates: r, byId: i } = n ? s(n) : o();
		if (r.length === 0) return e.onEdge?.(t), !1;
		let a = c(n);
		if (!a) return e.onEdge?.(t), !1;
		let l = typeof document < "u" ? document.activeElement : null, u = f1(a, t, l ? r.filter((e) => i.get(e.id) !== l) : r);
		return u ? (i.get(u.id)?.focus(), !0) : (e.onEdge?.(t), !1);
	}
	function u(e) {
		for (let n of [
			"up",
			"down",
			"left",
			"right"
		]) if (t[n]?.includes(e)) return n;
		return null;
	}
	function d(t) {
		if (!N(e.enabled ?? !1) || t.defaultPrevented || t.ctrlKey || t.metaKey || t.altKey || os(t.target)) return;
		let n = document.activeElement?.closest("[data-focus-trap]") ?? t.target?.closest?.("[data-focus-trap]"), r = u(t.key);
		r && l(r, n) && t.preventDefault();
	}
	return C(() => {
		typeof document < "u" && document.addEventListener("keydown", d), typeof window < "u" && (window.addEventListener("scroll", a, { passive: !0 }), window.addEventListener("resize", a, { passive: !0 }));
	}), S(() => {
		typeof document < "u" && document.removeEventListener("keydown", d), typeof window < "u" && (window.removeEventListener("scroll", a), window.removeEventListener("resize", a));
	}), {
		focus: function(e) {
			if (e) {
				if (typeof e == "string") {
					if (typeof document > "u") return;
					document.querySelector(e)?.focus();
				} else e.focus();
			}
		},
		move: l,
		focusFirst: function() {
			g1()[0]?.focus();
		},
		layerDepth: () => ue.depth(),
		clearLayerFocus: () => ue.clear(),
		registry: Q
	};
}
var e0 = /^[A-Za-z][A-Za-z0-9_-]*$/, t0 = "data-focus-id", n0 = "a[href], button, input, select, textarea, [tabindex]:not([tabindex=\"-1\"])";
function r0(e) {
	for (let t = 0; t < e.length; t += 1) {
		let n = e.charCodeAt(t);
		if (n <= 31 || n === 127) return !0;
	}
	return !1;
}
function i0(e) {
	return e.trim() === "" || r0(e) ? null : `[${t0}="${e.replace(/\\/g, "\\\\").replace(/"/g, "\\\"")}"]`;
}
function a0(e) {
	let t = e.tagName.toLowerCase(), n = e.parentElement;
	if (!n) return t;
	let r = 0, i = 0;
	for (let t of n.children) t.tagName === e.tagName && (r += 1, t === e && (i = r));
	return r > 1 ? `${t}:nth-of-type(${i})` : t;
}
function o0() {
	if (typeof document > "u") return null;
	let e = document.activeElement;
	if (!(e instanceof HTMLElement) || e === document.body || e === document.documentElement) return null;
	let t = [], n = e;
	for (; n && n !== document.body;) {
		t.unshift(a0(n));
		let e = n.getAttribute(t0);
		if (e !== null) {
			let n = i0(e);
			if (n !== null) return n + (t.length > 1 ? " > " + t.slice(1).join(" > ") : "");
		}
		if (n.id && e0.test(n.id)) return "#" + n.id + (t.length > 1 ? " > " + t.slice(1).join(" > ") : "");
		n = n.parentElement;
	}
	return t.length > 0 ? t.join(" > ") : null;
}
function s0(e) {
	if (typeof document > "u") return !1;
	let t;
	try {
		t = document.querySelector(e);
	} catch {
		return !1;
	}
	if (!t) return !1;
	let n = (t.matches(n0) ? t : t.querySelector(n0)) ?? t;
	n.focus();
	let r = n;
	return typeof r.scrollIntoViewIfNeeded == "function" ? r.scrollIntoViewIfNeeded(!0) : typeof n.scrollIntoView == "function" && n.scrollIntoView({
		block: "nearest",
		inline: "nearest"
	}), !0;
}
// src/utils/commandPaletteChord.ts
var c0 = /Macintosh|Mac OS X|iPhone|iPad|iPod/;
function l0(e) {
	return function(e) {
		let t = e ?? (typeof navigator < "u" ? navigator.userAgent : "");
		return c0.test(t);
	}(e) ? "⌘K" : "Ctrl+K";
}
// src/app/PhlixApp.vue?vue&type=script&setup=true&lang.ts
var u0 = ["src", "alt"], d0 = { class: "brand-wordmark" }, f0 = {
	key: 1,
	class: "brand-tagline"
}, p0 = ["aria-expanded"], m0 = /*#__PURE__*/ G(/* @__PURE__ */ m({
	__name: "PhlixApp",
	setup(e) {
		oa();
		let n = po(), r = ce(), i = se(), { t: o } = W(), m = Z(), _ = ee(null), v = null;
		L(() => i.meta?.fullBleed === !0, (e) => {
			e && (v || (v = import("./usePlayerUiStore-DhKUwoxd.js").then((e) => e.n).then((e) => e.usePlayerUiStore()), v.then((e) => {
				_.value = e;
			})));
		}, { immediate: !0 });
		let y = a(() => i.meta?.fullBleed === !0 && _.value?.theaterActive === !0);
		if (t1(), typeof window < "u") {
			let e = () => {
				m.warning(o("auth.sessionExpired"));
				let e = r.currentRoute.value;
				e.name !== "login" && r.hasRoute("login") && r.replace({
					name: "login",
					query: { redirect: e.fullPath }
				});
			};
			window.addEventListener("phlix:auth-expired", e), w(() => window.removeEventListener("phlix:auth-expired", e));
		}
		let x = p(() => import("./CommandPalette-DmUOon9Q.js")), S = p(() => import("./MiniPlayer-BMmKymNm.js"));
		function C(e) {
			r.push({
				name: "player",
				params: { id: e }
			});
		}
		let D = g("phlixConfig", null), O = J(), A = D?.spatialNav;
		_1({
			enabled: A ? () => N(A.enabled ?? !0) : () => O.tv,
			keymap: A?.keymap,
			onEdge: A?.onEdge
		}), o1(r1({
			imageOrigin: D?.imageOrigin ?? null,
			apiBase: D?.apiBase ?? null,
			documentOrigin: typeof window < "u" ? window.location.origin : null
		}));
		let F = Y(), I = er(), te = a(() => fh(D));
		L(() => F.isLoggedIn && te.value, (e) => {
			e && I.load();
		}, { immediate: !0 });
		let ne = h(), ie = null;
		function ae() {
			return ie ||= Promise.all([import("./useResumeSync-CjeQ3NN_.js").then((e) => e.n), Promise.resolve().then(() => d3)]).then(([e, t]) => {
				let n = () => ({
					syncResume: e.useResumeSync().syncResume,
					reporter: t.useResumeReporter()
				});
				if (ne?.active) {
					let e = ne.run(n);
					if (e) return e;
				}
				return n();
			});
		}
		let oe = D?.features?.resumeSync ?? D?.app !== "hub";
		L(() => F.isLoggedIn, (e) => {
			e && ae().then((e) => {
				oe && e.syncResume();
			});
		}, { immediate: !0 }), E("resumeReporter", {
			report: (e) => ae().then((t) => t.reporter.report(e)),
			finish: () => ae().then((e) => e.reporter.finish()),
			reportFinal: () => ae().then((e) => e.reporter.reportFinal())
		});
		let V = a(() => D?.branding ?? {}), le = a(() => V.value.wordmark ?? "Phlix"), ue = es();
		function de(e) {
			if (!ue.loaded) return !1;
			let t = Array.isArray(e) ? e : [e];
			return ue.items.some((e) => t.includes(e.type));
		}
		function fe(e) {
			return (!e.requiresAdmin || F.isAdmin) && (!e.requiresLibraryType || de(e.requiresLibraryType));
		}
		let pe = a(() => (D?.menu ?? []).filter((e) => fe(e)));
		function U(e) {
			return (e.children ?? []).filter((e) => fe(e));
		}
		function me(e) {
			if (e.to) {
				r.push(e.to);
				return;
			}
			let t = e.href ? ls(e.href) : void 0;
			t && (e.target === "_blank" ? window.open(t, "_blank", "noopener,noreferrer") : window.location.assign(t));
		}
		let G = a(() => {
			var e = D;
			return e?.home ?? ph(e);
		}), q = a(() => ph(D)), he = a(() => (D?.menu ?? []).some((e) => e.libraryLinks || e.requiresLibraryType || (e.children ?? []).some((e) => e.requiresLibraryType))), ge = ss();
		return L(() => F.isLoggedIn && he.value ? ge.value : null, (e) => {
			e !== null && ue.load(e);
		}, { immediate: !0 }), (e, r) => (T(), s(oh, { class: b({ "shell--flush": y.value }) }, {
			logo: R(() => [z((T(), s(P(B), {
				to: G.value,
				class: "brand"
			}, {
				default: R(() => [
					V.value.logoSrc ? (T(), l("img", {
						key: 0,
						src: V.value.logoSrc,
						alt: V.value.logoAlt ?? le.value,
						class: "brand-logo"
					}, null, 8, u0)) : c("", !0),
					u("span", d0, [d(M(le.value), 1), r[1] ||= u("span", { class: "brand-dot" }, ".", -1)]),
					V.value.tagline ? (T(), l("span", f0, M(V.value.tagline), 1)) : c("", !0)
				]),
				_: 1
			}, 8, ["to"])), [[P($)]])]),
			nav: R(() => [pe.value.length ? (T(!0), l(t, { key: 0 }, k(pe.value, (e) => (T(), l(t, { key: e.id }, [U(e).length ? (T(), s(ia, {
				key: 0,
				items: function(e) {
					return U(e).map((e) => ({
						key: e.id,
						label: e.label,
						disabled: !(e.to || e.href && ls(e.href)),
						onClick: () => me(e)
					}));
				}(e)
			}, {
				default: R(({ open: t }) => [z((T(), l("button", {
					type: "button",
					class: b(["nav-link nav-link--group", { "nav-link--group-open": t }]),
					"aria-haspopup": "menu",
					"aria-expanded": t ? "true" : "false"
				}, [e.icon ? (T(), s(K, {
					key: 0,
					name: e.icon,
					class: "nav-link-icon"
				}, null, 8, ["name"])) : c("", !0), d(" " + M(e.label), 1)], 10, p0)), [[P($)]])]),
				_: 2
			}, 1032, ["items"])) : function(e) {
				return !!e.children?.length;
			}(e) ? c("", !0) : (T(), l(t, { key: 1 }, [z((T(), s(j(e.href ? "a" : P(B)), {
				to: e.href ? void 0 : e.to,
				href: e.href ? P(ls)(e.href) : void 0,
				target: e.href ? e.target : void 0,
				rel: e.href && e.target === "_blank" ? "noopener noreferrer" : void 0,
				class: "nav-link"
			}, {
				default: R(() => [e.icon ? (T(), s(K, {
					key: 0,
					name: e.icon,
					class: "nav-link-icon"
				}, null, 8, ["name"])) : c("", !0), d(" " + M(e.label), 1)]),
				_: 2
			}, 1032, [
				"to",
				"href",
				"target",
				"rel"
			])), [[P($)]]), (T(!0), l(t, null, k(e.libraryLinks ? P(ue).items : [], (t) => z((T(), s(P(B), {
				key: `${e.id}-${t.id}`,
				to: {
					name: "library",
					params: { id: t.id }
				},
				class: "nav-link nav-link--sub"
			}, {
				default: R(() => [d(M(t.name), 1)]),
				_: 2
			}, 1032, ["to"])), [[P($)]])), 128))], 64))], 64))), 128)) : (T(), l(t, { key: 1 }, [
				z((T(), s(P(B), {
					to: G.value,
					class: "nav-link"
				}, {
					default: R(() => [d(M(P(o)("shell.browse")), 1)]),
					_: 1
				}, 8, ["to"])), [[P($)]]),
				z((T(), s(P(B), {
					to: `${q.value}/recommendations`,
					class: "nav-link"
				}, {
					default: R(() => [d(M(P(o)("shell.recommendations")), 1)]),
					_: 1
				}, 8, ["to"])), [[P($)]]),
				z((T(), s(P(B), {
					to: `${q.value}/explore`,
					class: "nav-link"
				}, {
					default: R(() => [d(M(P(o)("shell.explore")), 1)]),
					_: 1
				}, 8, ["to"])), [[P($)]]),
				z((T(), s(P(B), {
					to: `${q.value}/syncplay`,
					class: "nav-link"
				}, {
					default: R(() => [d(M(P(o)("syncplay.syncPlay")), 1)]),
					_: 1
				}, 8, ["to"])), [[P($)]]),
				z((T(), s(P(B), {
					to: `${q.value}/music`,
					class: "nav-link"
				}, {
					default: R(() => [d(M(P(o)("music.nav")), 1)]),
					_: 1
				}, 8, ["to"])), [[P($)]]),
				z((T(), s(P(B), {
					to: `${q.value}/playlists`,
					class: "nav-link"
				}, {
					default: R(() => [d(M(P(o)("shell.playlists")), 1)]),
					_: 1
				}, 8, ["to"])), [[P($)]]),
				z((T(), s(P(B), {
					to: `${q.value}/settings`,
					class: "nav-link"
				}, {
					default: R(() => [d(M(P(o)("shell.settings")), 1)]),
					_: 1
				}, 8, ["to"])), [[P($)]])
			], 64))]),
			actions: R(() => [
				z(f(H, {
					name: "search",
					label: P(o)("shell.openCommandPalette", { chord: P(l0)() }),
					variant: "ghost",
					onClick: r[0] ||= (e) => P(n).openPalette()
				}, null, 8, ["label"]), [[P($)]]),
				f(dh),
				P(F).isAdmin ? (T(), s(aa, { key: 0 })) : c("", !0),
				f(og)
			]),
			default: R(() => [
				y.value ? c("", !0) : (T(), s(lh, { key: 0 })),
				f(P(re)),
				P(I).gateOpen || P(I).arming && !P(I).loaded ? (T(), s(u_, { key: 1 })) : c("", !0),
				P(n).open ? (T(), s(P(x), { key: 2 })) : c("", !0),
				P(F).isLoggedIn ? (T(), s(P(S), {
					key: 3,
					onExpand: C
				})) : c("", !0),
				f(e1)
			]),
			_: 1
		}, 8, ["class"]));
	}
}), [["__scopeId", "data-v-550ea9ef"]]), h0 = { class: "phlix-not-found" }, g0 = /*#__PURE__*/ G(/* @__PURE__ */ m({
	__name: "NotFoundPage",
	setup(e) {
		let { t } = W(), n = ce();
		function r() {
			n.hasRoute("browse") ? n.replace({ name: "browse" }) : n.replace("/");
		}
		return (e, n) => (T(), l("div", h0, [f(us, {
			icon: "search",
			title: P(t)("notFound.title"),
			description: P(t)("notFound.description")
		}, {
			actions: R(() => [f(X, {
				variant: "solid",
				size: "sm",
				onClick: r
			}, {
				default: R(() => [d(M(P(t)("notFound.goHome")), 1)]),
				_: 1
			})]),
			_: 1
		}, 8, ["title", "description"])]));
	}
}), [["__scopeId", "data-v-c6233715"]]), _0 = "1.1.2", ev = null, tv = [
	"login",
	"signup",
	"connect"
], nv = /dynamically imported module|importing a module script failed|preload css|loading chunk|chunkloaderror/i;
function rv(e, t, n = !1, r = { name: "browse" }) {
	let i = typeof e.name == "string" ? e.name : "";
	return tv.includes(i) || e.meta?.public === !0 ? !0 : t ? e.meta?.requiresAdmin === !0 && !n ? r : !0 : {
		name: "login",
		query: e.fullPath ? { redirect: e.fullPath } : {}
	};
}
var iv = "mcp-tokens", av = "mcp-tokens", ov = "/app", sv = "/player/:id";
function cv(e = ov, t) {
	return {
		id: iv,
		label: mc(t)("nav.mcpTokens"),
		icon: "key",
		to: `${e}/${av}`
	};
}
var lv = "library", uv = "music", dv = "music";
function fv(e, t, n = !0) {
	return e.name === uv || e.name !== lv || !n || t !== dv ? null : { name: uv };
}
function pv(e, t) {
	var n;
	let r = e.meta?.title;
	if (typeof r == "string" && r) return t(r);
	let i = (n = typeof e.name == "string" ? e.name : "") ? ev?.(n) ?? null : null;
	return i ? t("shell.navAdminGroup", { label: i }) : null;
}
function mv(e, t) {
	if (e !== "hub" || t === null || t === "") return "";
	let n;
	try {
		n = new URL(t);
	} catch {
		return console.warn(`[phlix-ui] mediaDirectBaseFor: rejected currentServerUrl (${t}) — not an absolute URL (phlix-ui-shell-044); media falls back to the relay/api base.`), "";
	}
	return n.protocol !== "https:" && n.protocol !== "http:" ? (console.warn(`[phlix-ui] mediaDirectBaseFor: rejected currentServerUrl (${t}) — scheme ${n.protocol} is not https:/http: (phlix-ui-shell-044); media falls back to the relay/api base.`), "") : t.replace(/\/+$/, "");
}
function hv(e) {
	let t = e.routerBase ?? "/app", n = [
		{
			path: t === "" ? "/" : t,
			name: "browse",
			meta: { title: "shell.browse" },
			component: () => import("./BrowsePage-B3SbDMha.js")
		},
		{
			path: `${t}/media/:id`,
			name: "media",
			component: () => import("./MediaDetailPage-rwk_szLE.js")
		},
		{
			path: `${t}/media/:id/season/:season`,
			name: "season",
			component: () => import("./SeasonPage-GMD3ewMc.js")
		},
		{
			path: `${t}/library/:id`,
			name: "library",
			component: () => import("./LibraryPage-BPwlDfLy.js")
		},
		{
			path: `${t}${sv}`,
			name: "player",
			meta: { fullBleed: !0 },
			component: () => import("./PlayerPage-C4aS-vuN.js")
		},
		{
			path: `${t}/login`,
			name: "login",
			meta: { title: "auth.loginTitle" },
			component: () => import("./LoginPage-CwRL14wX.js")
		},
		{
			path: `${t}/signup`,
			name: "signup",
			meta: { title: "auth.signupTitle" },
			component: () => import("./SignupPage-C_0jy2eg.js")
		},
		{
			path: `${t}/connect`,
			name: "connect",
			meta: { title: "connect.title" },
			component: () => import("./ConnectPage-BfX8IXBq.js")
		},
		{
			path: `${t}/settings`,
			name: "settings",
			meta: { title: "settings.title" },
			component: () => import("./SettingsPage-DpHysCTq.js")
		},
		{
			path: `${t}/explore`,
			name: "explore",
			meta: { title: "explore.title" },
			component: () => import("./ExplorePage-CAXBFicj.js")
		},
		{
			path: `${t}/recommendations`,
			name: "recommendations",
			meta: { title: "recommendations.title" },
			component: () => import("./RecommendationsPage-Dx-aTU4c.js")
		},
		{
			path: `${t}/history`,
			name: "history",
			meta: { title: "history.title" },
			component: () => import("./WatchHistoryPage-Bjaq_mP-.js")
		},
		{
			path: `${t}/syncplay`,
			name: "syncplay",
			meta: { title: "syncplay.syncPlay" },
			component: () => import("./SyncPlayPage-oy_mB10c.js")
		},
		{
			path: `${t}/music`,
			name: "music",
			meta: { title: "music.title" },
			component: () => import("./MusicLibraryPage-DzTX3Q8P.js")
		},
		{
			path: `${t}/parental`,
			name: "parental",
			meta: { title: "parental.title" },
			component: () => import("./ParentalControlsPage-BPMW1B1G.js")
		},
		{
			path: `${t}/profiles`,
			name: "profiles",
			meta: { title: "profiles.manageTitle" },
			component: () => import("./ProfilesPage-CxAEe3J8.js")
		},
		{
			path: `${t}/playlists`,
			name: "playlists",
			component: () => import("./PlaylistsPage-iMmwiJwo.js")
		},
		{
			path: `${t}/playlists/:id`,
			name: "playlist",
			component: () => import("./PlaylistDetailPage-B9uFC_S6.js")
		}
	];
	return e.app === "hub" && n.push({
		path: `${t}/${av}`,
		name: iv,
		meta: { title: "mcpTokens.title" },
		component: () => import("./McpTokensPage-D7rZ0Ltv.js")
	}), e.extraRoutes && n.push(...e.extraRoutes), n.push({
		path: `${t}/:pathMatch(.*)*`,
		name: "catchall",
		meta: { public: !0 },
		component: g0
	}), n;
}
function gv(e) {
	typeof window < "u" && (window.__PHLIX_UI_VERSION__ = _0);
	let t = typeof window < "u" ? window.__PHLIX__ : void 0, n = {
		...typeof window < "u" && window.__PHLIX__ ? window.__PHLIX__ : {
			app: "server",
			apiBase: "",
			routerBase: ov,
			menu: [],
			extraRoutes: [],
			features: {},
			deviceHeaders: {}
		},
		...e,
		wsUrl: t?.wsUrl ?? e?.wsUrl,
		wsPath: t?.wsPath ?? e?.wsPath,
		enforceSecureSockets: t?.enforceSecureSockets ?? e?.enforceSecureSockets
	}, r;
	typeof window < "u" && (window.__PHLIX__ = {
		...window.__PHLIX__ ?? {},
		...n
	}), ai(n.deviceHeaders ?? {}), mi(n.tokenStore ?? null);
	try {
		r = (typeof window > "u" ? null : window.localStorage.getItem("phlix.connection.apiBase")) || n.apiBase || "";
	} catch {
		r = n.apiBase || "";
	}
	ct(r), sa(n.defaultTheme, n.defaultTv);
	let i = O(typeof document < "u" && document.documentElement.getAttribute("data-tv") === "true"), s = n.spatialNav !== void 0;
	i.value && n.spatialNav === void 0 && (n.spatialNav = { enabled: () => i.value });
	let c = /* @__PURE__ */ new Map();
	sc(n.branding?.wordmark), me(n.locale);
	let l = mc(n.messages), u = ne();
	if (!_t()) {
		let e = J(u);
		n.defaultTheme && (e.theme = n.defaultTheme), n.defaultTv !== void 0 && (e.tv = n.defaultTv);
	}
	let d = ie({
		history: ae(),
		routes: hv(n),
		scrollBehavior(e, t, n) {
			if (i.value && n !== null) {
				let t = c.get(e.fullPath);
				t !== void 0 && function(e) {
					return typeof requestAnimationFrame == "function" ? new Promise((t) => {
						requestAnimationFrame(() => t(s0(e)));
					}) : Promise.resolve(s0(e));
				}(t);
			}
			return n ?? { top: 0 };
		}
	}), f = n.home ? { path: n.home } : { name: "browse" }, p = _s(u);
	if (p.configure(n.onConnectionChange ?? null), n.hubRelay) try {
		mn(n.hubRelay);
	} catch (e) {
		console.warn("[phlix-ui] hub relay bootstrap failed — continuing without the relay.", e);
	}
	let m = () => p.apiBase || n.apiBase, h = fs(u), g = a(() => function(e, t, n) {
		return e === "hub" && n ? `${t}/api/v1/servers/${n}/proxy` : t;
	}(n.app, m(), h.currentServerId)), _ = a(() => mv(n.app, h.currentServerUrl));
	function v(e) {
		if (e.name !== lv) return !0;
		let t = e.params.id, n = Array.isArray(t) ? t[0] : t;
		if (!n) return !0;
		let r = es(u);
		return r.loaded ? fv(e, r.byId(n)?.type, d.hasRoute(uv)) ?? !0 : (r.load(g.value).catch(() => void 0), !0);
	}
	d.beforeEach(async (e, t) => {
		if (i.value && t.matched.length > 0) {
			let e = o0();
			if (e !== null) {
				if (c.has(t.fullPath) && c.delete(t.fullPath), c.size >= 50) {
					let e = c.keys().next().value;
					e !== void 0 && c.delete(e);
				}
				c.set(t.fullPath, e);
			}
		}
		let r = function(e, t, n) {
			return !t || n ? null : e.name === "connect" || {
				name: "connect",
				query: e.fullPath ? { redirect: e.fullPath } : {}
			};
		}(e, n.requireConnection === !0, m() !== "");
		if (r !== null) return r;
		let a = Y(u), o;
		return e.meta?.requiresAdmin === !0 ? a.isLoggedIn === !0 && a.user === null ? (o = rv(e, !0, !0, f), a.init().then(() => {
			if (d.currentRoute.value.fullPath !== e.fullPath) return;
			let t = rv(e, a.isLoggedIn, a.isAdmin, f);
			t !== !0 && d.replace(t).catch(() => void 0);
		}).catch(() => void 0)) : (await a.init(), o = rv(e, a.isLoggedIn, a.isAdmin, f)) : a.isLoggedIn === !0 ? (a.init().catch(() => void 0), o = rv(e, !0, !1, f)) : (await a.init(), o = rv(e, a.isLoggedIn, a.isAdmin, f)), o === !0 ? v(e) : o;
	}), d.afterEach((e) => {
		cc(pv(e, l));
	});
	let y = !1, b = !1;
	d.onError((e) => {
		(typeof e == "string" ? nv.test(e) : e instanceof Error && nv.test(e.message)) && (y || (y = !0, console.warn("[phlix-ui] Route chunk failed to load — a reload fetches the current version.", e)), typeof window > "u" || b || (b = !0, Z(u).show({
			message: l("shell.chunkLoadFailed"),
			tone: "warning",
			duration: 0,
			action: {
				label: l("shell.reload"),
				onClick: () => window.location.reload()
			}
		})));
	});
	let x = o(m0);
	if (x.provide("apiBase", a(() => m())), x.provide("mediaApiBase", g), x.provide("mediaDirectBase", _), x.provide("loginPath", a(() => `${n.routerBase ?? "/app"}/login`)), x.provide(ho, n.commands ?? []), x.provide("phlixConfig", n), x.use(u), x.provide(gn, Y(u)), x.provide("auth", Y(u)), x.use(d), rs(x), ns(!!n.spatialNav), !s) {
		let e = J(u), t = L(() => e.tv, (e) => {
			i.value = e, ns(e), e || Q.clear();
		}), n = x.unmount;
		x.unmount = () => {
			t(), ns(!1), Q.clear(), n();
		};
	}
	let S = n.hubRelay;
	if (S) {
		let e = Y(u), t = L(() => e.accessToken, (e) => {
			if (e === null) ln();
			else if (sn() === null) try {
				mn(S);
			} catch (e) {
				console.warn("[phlix-ui] hub relay re-open failed — continuing without the relay.", e);
			}
		}), n = x.unmount;
		x.unmount = () => {
			t(), ln(), n();
		};
	}
	let C = L(() => p.apiBase, () => ct(m())), w = x.unmount;
	return x.unmount = () => {
		C(), w();
	}, x;
}
// src/components/ui/Reveal.vue
var _v = /*#__PURE__*/ G(/* @__PURE__ */ m({
	__name: "Reveal",
	props: {
		tag: { default: "div" },
		delay: { default: 0 },
		y: { default: 12 },
		whenVisible: {
			type: Boolean,
			default: !1
		}
	},
	setup(e) {
		let t = e, n = O(null), r = O(!1), i = O(!1), a = null, o = typeof window < "u" && typeof window.matchMedia == "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		return C(() => {
			o ? r.value = !0 : t.whenVisible && typeof IntersectionObserver < "u" ? (a = new IntersectionObserver((e) => {
				e.some((e) => e.isIntersecting) && (r.value = !0, a?.disconnect(), a = null);
			}, { threshold: .1 }), n.value && a.observe(n.value)) : requestAnimationFrame(() => requestAnimationFrame(() => r.value = !0));
		}), S(() => {
			a?.disconnect(), a = null;
		}), (t, a) => (T(), s(j(e.tag), {
			ref_key: "el",
			ref: n,
			class: b(["phlix-reveal", {
				"is-revealed": r.value,
				"is-settled": i.value
			}]),
			style: x({
				"--reveal-delay": `${e.delay}ms`,
				"--reveal-y": `${e.y}px`
			}),
			onTransitionend: a[0] ||= (e) => i.value = !0
		}, {
			default: R(() => [A(t.$slots, "default", {}, void 0, !0)]),
			_: 3
		}, 40, ["class", "style"]));
	}
}), [["__scopeId", "data-v-9ef4ad05"]]), ey = /*#__PURE__*/ G(/* @__PURE__ */ m({
	__name: "PageTransition",
	props: { mode: { default: "fade" } },
	setup(e) {
		return (t, n) => (T(), s(r, {
			name: `phlix-page-${e.mode}`,
			mode: "out-in"
		}, {
			default: R(() => [A(t.$slots, "default", {}, void 0, !0)]),
			_: 3
		}, 8, ["name"]));
	}
}), [["__scopeId", "data-v-06639673"]]), ty = { class: "phlix-help-popover" }, ny = [
	"aria-expanded",
	"aria-controls",
	"aria-label"
], ry = { class: "phlix-help-popover__header" }, iy = { class: "phlix-help-popover__title" }, ay = { class: "phlix-help-popover__body" }, oy = /*#__PURE__*/ G(/* @__PURE__ */ m({
	__name: "HelpPopover",
	props: /*@__PURE__*/ _({
		helpText: {},
		helpLinks: { default: void 0 },
		title: { default: void 0 },
		fieldLabel: { default: void 0 },
		initialFocus: {
			type: [String, Function],
			default: void 0
		}
	}, {
		open: {
			type: Boolean,
			default: !1
		},
		openModifiers: {}
	}),
	emits: ["update:open"],
	setup(e) {
		let { t } = W(), i = e, o = `phlix-help-popover-${F()}`, d = a(() => i.fieldLabel ? t("common.helpFor", { field: i.fieldLabel }) : t("common.help")), p = I(e, "open"), m = O(null), h = O(null), { style: g, updatePosition: _ } = cm(m, h, {
			gap: 6,
			fallbackWidth: 320,
			fallbackHeight: 200
		}, p);
		function b() {
			p.value || (p.value = !0, y(() => {
				_();
				let e = h.value;
				e && fe(e, i.initialFocus)?.focus?.();
			}));
		}
		function C() {
			p.value = !1, m.value?.focus();
		}
		function w() {
			p.value ? C() : b();
		}
		function E(e) {
			p.value && m.value && h.value && !m.value.contains(e.target) && !h.value.contains(e.target) && C();
		}
		return L(p, (e) => {
			e ? document.addEventListener("pointerdown", E, !0) : document.removeEventListener("pointerdown", E, !0);
		}, { immediate: !0 }), S(() => {
			document.removeEventListener("pointerdown", E, !0);
		}), U(h, p, {
			lockScroll: !1,
			onEscape: () => (C(), !0),
			initialFocus: () => i.initialFocus
		}), (i, a) => (T(), l("span", ty, [u("button", {
			ref_key: "triggerEl",
			ref: m,
			type: "button",
			class: "phlix-help-popover__trigger",
			"aria-expanded": p.value,
			"aria-controls": p.value ? o : void 0,
			"aria-label": d.value,
			onClick: w
		}, [f(K, {
			name: "info",
			size: .9
		}), a[0] ||= u("span", { class: "phlix-help-popover__badge" }, "?", -1)], 8, ny), (T(), s(n, { to: "body" }, [f(r, { name: "phlix-help-popover" }, {
			default: R(() => [p.value ? (T(), l("div", {
				key: 0,
				id: o,
				ref_key: "panelEl",
				ref: h,
				class: "phlix-help-popover__panel",
				style: x(P(g)),
				role: "dialog",
				"aria-modal": "false"
			}, [u("header", ry, [u("span", iy, M(e.title ?? P(t)("help.defaultTitle")), 1), f(H, v({
				name: "x",
				label: P(t)("common.close"),
				size: "sm",
				class: "phlix-help-popover__close"
			}, { [P(pe)]: "" }, { onClick: C }), null, 16, ["label"])]), u("div", ay, [f(sm, {
				text: e.helpText,
				links: e.helpLinks
			}, null, 8, ["text", "links"])])], 4)) : c("", !0)]),
			_: 1
		})]))]));
	}
}), [["__scopeId", "data-v-4808feae"]]), sy = ["aria-label", "role"], cy = {
	key: 1,
	class: "rating-badge__no-rating"
}, ly = /*#__PURE__*/ G(/* @__PURE__ */ m({
	__name: "RatingBadge",
	props: {
		rating: {},
		maxStars: { default: 5 },
		size: { default: "md" }
	},
	setup(e) {
		let { t: n } = W(), r = e, i = a(() => r.rating === null ? 0 : Math.round(r.rating / 10 * r.maxStars)), o = a(() => r.rating !== null), c = a(() => `rating-badge--${r.size}`), u = a(() => r.rating === null ? n("rating.none") : n("rating.outOfTen", { score: r.rating.toFixed(1) }));
		return (r, a) => (T(), l("div", {
			class: b(["rating-badge", [c.value, { "is-unrated": !o.value }]]),
			"aria-label": u.value,
			role: o.value ? "img" : void 0
		}, [o.value ? (T(!0), l(t, { key: 0 }, k(e.maxStars, (e) => (T(), s(K, {
			key: e,
			name: "star",
			class: b(["rating-badge__star", { "is-filled": e <= i.value }])
		}, null, 8, ["class"]))), 128)) : (T(), l("span", cy, M(P(n)("rating.none")), 1))], 10, sy));
	}
}), [["__scopeId", "data-v-c160b8ff"]]), uy = { class: "user-rating-picker__signin" }, dy = [
	"disabled",
	"aria-label",
	"onMouseenter",
	"onClick"
], fy = /*#__PURE__*/ G(/* @__PURE__ */ m({
	__name: "UserRatingPicker",
	props: {
		modelValue: {},
		mediaId: {},
		size: { default: 5 },
		readonly: {
			type: Boolean,
			default: !1
		}
	},
	emits: ["update:modelValue"],
	setup(e, { emit: n }) {
		let { t: r } = W(), i = e, o = n, d = Y(), p = Z(), m = O(null), h = O(!1), g = ss();
		function _() {
			return new _i({ baseUrl: g.value });
		}
		let v = a(() => !h.value || m.value === null ? i.modelValue : m.value / i.size * 10), y = a(() => v.value === null ? 0 : Math.round(v.value / 10 * i.size)), x = a(() => d.isLoggedIn), S = O(!1);
		function C() {
			h.value = !1, m.value = null;
		}
		async function w(e) {
			if (i.readonly || !x.value || S.value) return;
			let t = Math.round(e / i.size * 10 * 10) / 10;
			S.value = !0;
			try {
				await _().post(`/api/v1/media/${encodeURIComponent(i.mediaId)}/ratings`, {
					source: "user",
					type: "user",
					score: t
				}), o("update:modelValue", t), p.success(r("rating.saved"));
			} catch {
				p.error(r("itemActions.ratingSaveError"));
			} finally {
				S.value = !1, h.value = !1, m.value = null;
			}
		}
		return (n, a) => (T(), l("div", {
			class: b(["user-rating-picker", { "is-readonly": e.readonly }]),
			onMouseleave: C
		}, [x.value ? (T(), l(t, { key: 1 }, [(T(!0), l(t, null, k(e.size, (t) => (T(), l("button", {
			key: t,
			type: "button",
			class: b(["user-rating-picker__star", {
				"is-filled": t <= y.value,
				"is-hovered": h.value && t <= m.value
			}]),
			disabled: e.readonly || S.value,
			"aria-label": P(r)("rating.rateStar", {
				star: t,
				max: e.size
			}),
			onMouseenter: (e) => function(e) {
				!i.readonly && x.value && (h.value = !0, m.value = e);
			}(t),
			onClick: (e) => w(t)
		}, [f(K, { name: "star" })], 42, dy))), 128)), S.value ? (T(), s(K, {
			key: 0,
			name: "spinner",
			class: "user-rating-picker__spinner"
		})) : c("", !0)], 64)) : (T(), l(t, { key: 0 }, [f(K, {
			name: "lock",
			class: "user-rating-picker__lock"
		}), u("span", uy, M(P(r)("rating.signInToRate")), 1)], 64))], 34));
	}
}), [["__scopeId", "data-v-3b89fc61"]]), py = {
	name: "admin-dashboard",
	path: "dashboard",
	label: "nav.dashboard",
	icon: "speed",
	component: () => import("./DashboardPage-C5vdI6IB.js")
}, my = {
	name: "admin-users",
	path: "users",
	label: "nav.users",
	icon: "user",
	component: () => import("./UsersPage-DjR-iTGr.js")
}, hy = {
	name: "admin-logs",
	path: "logs",
	label: "nav.logs",
	icon: "list",
	component: () => import("./LogsPage-Dmyux3Ye.js")
}, gy = {
	name: "admin-webhooks",
	path: "webhooks",
	label: "nav.webhooks",
	icon: "settings",
	component: () => import("./WebhooksPage-DyEpcVQc.js")
}, _y = {
	name: "admin-webhook-logs",
	path: "webhook-logs",
	label: "nav.webhookLogs",
	icon: "list",
	component: () => import("./WebhookLogsPage-CgzdRlT_.js")
}, e2 = {
	name: "admin-services",
	path: "services",
	label: "nav.services",
	icon: "star",
	component: () => import("./ServicesPage-Cx3zJ8pw.js")
}, t2 = {
	name: "admin-integrations",
	path: "integrations",
	label: "nav.integrations",
	icon: "settings",
	component: () => import("./IntegrationsPage-DkZflnAv.js")
}, n2 = {
	name: "admin-backup",
	path: "backup",
	label: "nav.backup",
	icon: "bookmark",
	component: () => import("./BackupPage-Dw_IBsP4.js")
}, r2 = {
	name: "admin-cast",
	path: "cast-devices",
	label: "nav.castDevices",
	icon: "cast",
	component: () => import("./CastDevicesPage-DJ_JUTNp.js")
}, i2 = {
	name: "admin-dlna",
	path: "dlna",
	label: "nav.dlnaServer",
	icon: "monitor",
	component: () => import("./DlnaServerPage-C40g8LmS.js")
}, a2 = {
	name: "admin-remote-access",
	path: "remote-access",
	label: "nav.remoteAccess",
	icon: "expand",
	component: () => import("./RemoteAccessPage-C4tEsXFs.js")
}, o2 = {
	name: "admin-livetv",
	path: "livetv",
	label: "nav.liveTv",
	icon: "tv",
	component: () => import("./LiveTvPage-DdboRRkt.js")
}, s2 = {
	name: "admin-collections",
	path: "collections",
	label: "nav.collections",
	icon: "list",
	component: () => import("./CollectionsPage-BGLkDjkj.js")
}, c2 = {
	name: "admin-history",
	path: "history",
	label: "nav.watchHistory",
	icon: "film",
	component: () => import("./HistoryPage-BnSSlT81.js")
}, l2 = {
	name: "admin-syncplay",
	path: "syncplay",
	label: "nav.syncPlay",
	icon: "play",
	component: () => import("./SyncPlayPage-DMS89_WI.js")
}, u2 = {
	name: "admin-libraries",
	path: "libraries",
	label: "nav.libraries",
	icon: "image",
	component: () => import("./LibrariesPage-BmQlK5ZZ.js")
}, d2 = {
	name: "admin-duplicates",
	path: "duplicates",
	label: "nav.duplicates",
	icon: "filter",
	component: () => import("./DuplicatesPage-Q7k53NTQ.js")
}, f2 = {
	name: "admin-plugins",
	path: "plugins",
	label: "nav.plugins",
	icon: "settings",
	component: () => import("./PluginsPage-C91r9-kZ.js")
}, p2 = {
	name: "admin-tasks",
	path: "tasks",
	label: "nav.tasks",
	icon: "refresh",
	component: () => import("./TasksPage-9gzg71lk.js")
}, m2 = {
	name: "admin-transcoding",
	path: "transcoding",
	label: "nav.transcoding",
	icon: "play",
	component: () => import("./TranscodingSettingsPage-E9BPmJmU.js")
}, h2 = {
	name: "admin-settings",
	path: "settings",
	label: "nav.settings",
	icon: "settings",
	component: () => import("./SettingsPage-nFeOlaPr.js")
}, g2 = {
	name: "admin-hub-dashboard",
	path: "dashboard",
	label: "nav.dashboard",
	icon: "speed",
	component: () => import("./HubDashboardPage-lIptLxxW.js")
}, _2 = {
	name: "admin-metrics",
	path: "metrics",
	label: "nav.serverTraffic",
	icon: "speed",
	component: () => import("./MetricsPage-C4yltrci.js").then((e) => e.t)
}, e4 = {
	name: "admin-audit-logs",
	path: "audit-logs",
	label: "nav.auditLogs",
	icon: "eye",
	component: () => import("./AuditLogsPage-BJDUKoci.js")
}, t4 = {
	name: "admin-requests",
	path: "requests",
	label: "nav.requestQueue",
	icon: "list",
	component: () => import("./RequestsPage-DQWZEoMp.js")
}, n4 = [
	py,
	_2,
	my,
	hy,
	gy,
	_y,
	e2,
	t2,
	n2,
	r2,
	i2,
	a2,
	o2,
	s2,
	c2,
	l2,
	u2,
	d2,
	f2,
	m2,
	p2,
	h2,
	g2,
	e4,
	t4
], r4 = null, i4 = null;
function a4(e, t) {
	return (t ? mc(t) : i4 ??= mc())(e);
}
function o4(e, t) {
	if (!e) return null;
	r4 ??= Object.fromEntries(n4.map((e) => [e.name, e.label]));
	let n = r4[e];
	return n === void 0 ? null : a4(n, t);
}
var s4 = [
	my,
	hy,
	h2
], c4 = [
	py,
	_2,
	gy,
	_y,
	e2,
	t2,
	n2,
	r2,
	i2,
	a2,
	o2,
	s2,
	c2,
	l2,
	u2,
	d2,
	f2,
	m2,
	p2
], l4 = [
	g2,
	_2,
	e4,
	t4
], u4 = [
	py,
	_2,
	my,
	hy,
	gy,
	_y,
	e2,
	t2,
	n2,
	r2,
	i2,
	a2,
	o2,
	s2,
	c2,
	l2,
	u2,
	d2,
	f2,
	m2,
	p2,
	h2
], d4 = [
	g2,
	_2,
	...s4,
	e4,
	t4
];
function f4(e = "/app", t = u4, n) {
	(function(e) {
		ev = e;
	})((e) => o4(e, n));
	let r = `${e}/admin`, i = t.map((e) => ({
		...e,
		label: a4(e.label, n)
	})), a = t.map((e) => ({
		path: e.path,
		name: e.name,
		component: e.component
	}));
	return t.length > 0 && a.unshift({
		path: "",
		redirect: { name: t[0].name }
	}), [{
		path: r,
		meta: { requiresAdmin: !0 },
		component: () => import("./AdminLayout-B_cfgCe2.js"),
		props: {
			base: e,
			pages: i
		},
		children: a
	}];
}
function p4(e = "/app", t) {
	return f4(e, u4, t);
}
function m4(e = "/app", t) {
	return f4(e, d4, t);
}
function h4(e = "/app", t = u4, n) {
	let r = `${e}/admin`;
	return [{
		id: "admin",
		label: a4("nav.admin", n),
		icon: "settings",
		children: t.map((e) => ({
			id: e.name,
			label: a4(e.label, n),
			icon: e.icon,
			to: `${r}/${e.path}`
		}))
	}];
}
// src/components/ProfileImageSettings.vue?vue&type=script&setup=true&lang.ts
var g4 = { class: "pis" }, _4 = { class: "pis__group" }, e3 = { class: "pis__avatar-wrap" }, t3 = { class: "pis__avatar" }, n3 = ["src"], r3 = {
	key: 1,
	class: "pis__avatar-initials",
	"aria-hidden": "true"
}, i3 = {
	key: 0,
	class: "pis__pending"
}, a3 = { class: "pis__pending-name" }, o3 = { class: "pis__pending-size" }, s3 = { class: "pis__actions" }, c3 = 5242880, l3 = /*#__PURE__*/ G(/* @__PURE__ */ m({
	__name: "ProfileImageSettings",
	setup(e) {
		let { imgSrc: t } = ar(), n = [
			"image/png",
			"image/jpeg",
			"image/webp"
		], r = Y(), i = Z(), o = g("phlixConfig", null), { t: s } = W(), p = O(null), m = O(null), h = O(null), _ = O(!1), v = O(!1);
		function y() {
			h.value &&= (URL.revokeObjectURL(h.value), null);
		}
		S(y);
		function b(e) {
			let t = e.currentTarget.files?.[0] ?? null;
			t && (n.includes(t.type) ? t.size > c3 ? (i.error(s("profiles.avatarTooLarge")), x()) : (y(), m.value = t, h.value = URL.createObjectURL(t)) : (i.error(s("profiles.avatarInvalidType")), x()));
		}
		function x() {
			p.value && (p.value.value = ""), m.value = null;
		}
		function C() {
			y(), m.value = null, x();
		}
		let w = a(() => h.value ? h.value : r.user?.avatar_url ? r.user.avatar_url : null), E = a(() => {
			let e = (r.user?.name ?? r.user?.username ?? "").trim().split(/\s+/).filter(Boolean);
			return e.length === 0 ? "?" : e.length === 1 ? e[0].slice(0, 2).toUpperCase() : (e[0][0] + e[e.length - 1][0]).toUpperCase();
		}), D = a(() => r.user?.avatar_url != null);
		async function k() {
			if (m.value && !_.value) {
				_.value = !0;
				try {
					await r.uploadAvatar(m.value), i.success(s("profiles.avatarUpdated")), m.value = null;
				} catch (e) {
					i.error(ep(e, s("profiles.avatarUploadFailed"), o?.locale));
				} finally {
					_.value = !1;
				}
			}
		}
		async function A() {
			if (!v.value) {
				v.value = !0;
				try {
					await r.deleteAvatar(), i.success(s("profiles.avatarRemoved")), C();
				} catch (e) {
					i.error(ep(e, s("profiles.avatarRemoveFailed"), o?.locale));
				} finally {
					v.value = !1;
				}
			}
		}
		let j = a(() => _.value || v.value);
		return (e, n) => (T(), l("div", g4, [u("section", _4, [
			n[2] ||= u("h3", { class: "pis__title" }, "Profile Image", -1),
			u("div", e3, [u("div", t3, [w.value ? (T(), l("img", {
				key: 0,
				src: P(t)(w.value),
				alt: "Your profile image",
				class: "pis__avatar-img"
			}, null, 8, n3)) : (T(), l("span", r3, M(E.value), 1))]), m.value ? (T(), l("div", i3, [u("p", a3, M(m.value.name), 1), u("p", o3, M((m.value.size / 1024).toFixed(1)) + " KB", 1)])) : c("", !0)]),
			u("input", {
				ref_key: "fileInput",
				ref: p,
				type: "file",
				accept: "image/png,image/jpeg,image/webp",
				class: "pis__file-input",
				onChange: b
			}, null, 544),
			u("div", s3, [f(X, {
				variant: "solid",
				"left-icon": m.value ? "arrow-up" : "image",
				loading: _.value,
				disabled: j.value,
				onClick: n[0] ||= (e) => m.value ? k() : (p.value?.click(), void 0)
			}, {
				default: R(() => [d(M(m.value ? "Upload" : "Choose Image"), 1)]),
				_: 1
			}, 8, [
				"left-icon",
				"loading",
				"disabled"
			]), f(X, {
				variant: "ghost",
				"left-icon": (m.value, "x"),
				loading: v.value,
				disabled: j.value || !m.value && !D.value,
				onClick: n[1] ||= (e) => m.value ? C() : A()
			}, {
				default: R(() => [d(M(m.value ? "Cancel" : "Remove"), 1)]),
				_: 1
			}, 8, [
				"left-icon",
				"loading",
				"disabled"
			])]),
			n[3] ||= u("p", { class: "pis__hint" }, "PNG, JPEG, or WEBP — max 5 MB.", -1)
		])]));
	}
}), [["__scopeId", "data-v-6f599274"]]);
// src/composables/useMediaUrlSync.ts
function u3(e, t) {
	let n = tp(), r = !1, i = e.currentRoute.value.name, a = e.currentRoute.value.path, o = () => {
		let t = e.currentRoute.value;
		return i === void 0 ? t.path === a : t.name === i;
	};
	n.setLibraryId(void 0), n.applyQuery(e.currentRoute.value.query), n.fetchMedia(N(t));
	let s = L(() => JSON.stringify(n.toQuery()), () => {
		r || (r = !0, e.replace({ query: n.toQuery() }).finally(() => {
			r = !1;
		}), n.scheduleFetch(N(t)));
	}), c = L(() => e.currentRoute.value.query, (e) => {
		r || o() && JSON.stringify(e) !== JSON.stringify(n.toQuery()) && (r = !0, n.applyQuery(e), r = !1, n.fetchMedia(N(t)));
	});
	return () => {
		s(), c(), n.cancelScheduled(), n.abortInflight();
	};
}
// src/composables/useResumeReporter.ts
var d3 = /* @__PURE__ */ e({
	S506_FINALPOS_TOKEN: () => f3,
	useResumeReporter: () => e6
}), f3 = "S506FINALPOSX9P4", p3 = "phlix.deviceId", m3 = 15e3;
function h3(e) {
	return e instanceof mr && (e.status === 401 || e.status === 404);
}
function g3(e, t) {
	if (typeof window > "u" || typeof navigator > "u" || typeof navigator.sendBeacon != "function" || oi(pi()) !== "cookie" || typeof e.resolveUrl != "function") return null;
	try {
		let n = e.resolveUrl(t);
		return new URL(n, window.location.href).origin === window.location.origin ? n : null;
	} catch {
		return null;
	}
}
function _3() {
	if (typeof localStorage > "u") return "web";
	try {
		let e = localStorage.getItem(p3);
		return e || (e = typeof crypto < "u" && typeof crypto.randomUUID == "function" ? crypto.randomUUID() : `web-${Date.now()}-${Math.random().toString(36).slice(2)}`, localStorage.setItem(p3, e)), e;
	} catch {
		return "web";
	}
}
function e6() {
	let e = _p(), t = Y(), n = _3(), r = null, i = 0, a = !1, o = null;
	async function s() {
		if (r) return r;
		try {
			let e = await t.client.post("/api/v1/sessions", { device_id: n });
			r = typeof e.session_id == "string" && e.session_id !== "" ? e.session_id : null;
		} catch {
			r = null;
		}
		return r;
	}
	async function c(n = !1) {
		let c = e.current;
		if (!t.isLoggedIn || !c || !(e.duration > 0) || e.position <= 30) return;
		o = {
			mediaId: c.id,
			position: e.position,
			duration: e.duration,
			playing: e.playing
		};
		let l = Date.now();
		if (!(a || !n && l - i < m3)) {
			a = !0;
			try {
				let n = await s();
				if (!n) return;
				await t.client.post(`/api/v1/sessions/${encodeURIComponent(n)}/progress`, {
					media_item_id: c.id,
					position_ticks: Math.floor(e.position * hp),
					duration_ticks: Math.floor(e.duration * hp),
					is_paused: !e.playing
				}), i = l;
			} catch (e) {
				h3(e) && (r = null);
			} finally {
				a = !1;
			}
		}
	}
	async function l() {
		let n = e.current;
		t.isLoggedIn && n && e.duration > 0 && e.position > 30 && (o = {
			mediaId: n.id,
			position: e.position,
			duration: e.duration,
			playing: e.playing
		});
		let i = o;
		if (!t.isLoggedIn || !r || !i) return;
		let a = `/api/v1/sessions/${encodeURIComponent(r)}/progress`, s = {
			media_item_id: i.mediaId,
			position_ticks: Math.floor(i.position * hp),
			duration_ticks: Math.floor(i.duration * hp),
			is_paused: !i.playing
		}, c = g3(t.client, a);
		if (c !== null) try {
			if (navigator.sendBeacon(c, new Blob([JSON.stringify(s)], { type: "application/json" }))) return;
		} catch {}
		try {
			await t.client.post(a, s);
		} catch (e) {
			h3(e) && (r = null);
		}
	}
	function u() {
		let n = e.current;
		if (!(!t.isLoggedIn || !n || !(e.duration > 0) || e.position <= 30)) {
			try {
				e.saveResume(n.id, e.position, e.duration), e.persistResume(!0);
			} catch {}
			l();
		}
	}
	let d = L(() => Math.floor(e.position), () => void c()), f = L(() => e.playing, () => void c(!0)), p = L(() => t.isLoggedIn, (e) => {
		e || (r = null);
	});
	return h() && (typeof window < "u" && window.addEventListener("pagehide", u, {
		once: !0,
		capture: !0
	}), w(() => {
		d(), f(), p(), typeof window < "u" && window.removeEventListener("pagehide", u, { capture: !0 });
	})), {
		report: c,
		finish: async function() {
			let n = e.current;
			if (!t.isLoggedIn || !r || !n) return;
			let i = r, a = n.id;
			try {
				await t.client.post(`/api/v1/sessions/${encodeURIComponent(i)}/complete`, {
					media_item_id: a,
					reached_end: !0
				});
			} catch (e) {
				h3(e) && (r = null);
			}
		},
		reportFinal: l
	};
}
// src/index.ts
var t6 = p(() => import("./MediaDetail-YLuIoA9T.js").then((e) => e.n)), n6 = p(() => import("./MetadataMatchModal-BsCjiZeJ.js").then((e) => e.n)), r6 = p(() => import("./FilterBar-CWHffcTq.js").then((e) => e.n)), i6 = p(() => import("./LibraryScanPage-CTkPcClC.js")), a6 = p(() => import("./MyServersPage-CJddNrJg.js")), o6 = p(() => import("./ServerDetailPage-BmDbNiFY.js")), s6 = p(() => import("./FederationPage-Dcpb03DE.js")), c6 = p(() => import("./FederationSharesPage-BGNN1AlX.js")), l6 = p(() => import("./ManageSharesPage-BmdeYBOo.js")), u6 = p(() => import("./SharedWithMePage-Bq02dCRF.js")), d6 = p(() => import("./RequestsPage-MiR5HwfT.js")), f6 = p(() => import("./InviteLinksPage-H18fQ5Gk.js")), p6 = p(() => import("./AcceptInvitePage-CPCXgNI1.js")), m6 = p(() => import("./SearchPage-BrI30svY.js")), h6 = p(() => import("./SecuritySettingsPage-B4nnvprM.js").then((e) => e.n)), g6 = p(() => import("./DeviceSessionsPage-By8PfhS3.js").then((e) => e.n)), _6 = p(() => import("./MusicAlbumPage-Dvn1F0dx.js")), eb = p(() => import("./MusicArtistsPage-CRP2gFG1.js")), tb = p(() => import("./MusicArtistPage-DeWwzt0K.js")), nb = p(() => import("./MusicTracksPage-S40iOCCC.js")), rb = p(() => import("./MusicPlayerPage-B-NY5P6z.js")), ib = p(() => import("./BooksPage-B5sG4vtr.js")), ab = p(() => import("./BookDetailPage-d__4oGFP.js")), ob = p(() => import("./BookReaderPage-DuQfBSDp.js")), sb = p(() => import("./AudiobooksPage-CkIo1G32.js")), cb = p(() => import("./AudiobookDetailPage-Dd_H_7qk.js")), lb = p(() => import("./AudiobookPlayerPage-K0j-RmK_.js")), ub = p(() => import("./PhotoAlbumsPage-DoQzGDmV.js")), db = p(() => import("./PhotoAlbumPage-D4CjulqW.js")), fb = p(() => import("./PhotoViewPage-DnwVvUUO.js")), pb = p(() => import("./PhotoSlideshowPage-BW4vrULJ.js"));
export { tr as ACTIVE_PROFILE_KEY, au as ALL_LOGS, p6 as AcceptInvitePage, ld as AdminBackupApi, ud as AdminCastApi, md as AdminCollectionsApi, ou as AdminDashboardApi, dd as AdminDlnaServerApi, hd as AdminHistoryApi, pf as AdminHubDashboardApi, cd as AdminIntegrationsApi, tf as AdminLibrariesApi, pd as AdminLiveTvApi, iu as AdminLogsApi, ff as AdminMaintenanceApi, tu as AdminMetadataSourcesApi, lf as AdminPluginsApi, fd as AdminRemoteAccessApi, sd as AdminServicesApi, nf as AdminSettingsApi, gd as AdminSyncPlayApi, nd as AdminUsersApi, ad as AdminWebhooksApi, _i as ApiClient, mr as ApiError, V as AppBackdrop, oh as AppLayout, cb as AudiobookDetailPage, lb as AudiobookPlayerPage, sb as AudiobooksPage, tn as BUILT_IN_THEME_IDS, cl as Badge, ab as BookDetailPage, ob as BookReaderPage, ib as BooksPage, X as Button, ic as CONNECTION_API_BASE_KEY, ec as CONNECTION_CONFIRMED_ORIGIN_KEY, ps as CURRENT_SERVER_ID_KEY, ds as CURRENT_SERVER_NAME_KEY, ru as Card, dl as Chip, pl as Combobox, ml as ConfirmDialog, di as CookieTokenStore, en as DEFAULT_CAPTION_STYLE, el as DEFAULT_MESSAGES, gt as DEFAULT_PREFERENCES, hu as DEFAULT_THROTTLE_BPS, g6 as DeviceSessionsPage, ti as ERROR_CATALOG_CODES, ea as ERROR_CATALOG_LOADERS, na as ERROR_MESSAGES, ni as ERROR_TITLES, us as EmptyState, an as FOCUS_RING_MIN_CONTRAST, de as FOCUS_TRAP_ATTR, s6 as FederationPage, c6 as FederationSharesPage, r6 as FilterBar, ta as GENERIC_ERROR_MESSAGE, dn as HUB_SYNC_PLAY_PORT, oy as HelpPopover, sm as HelpText, K as Icon, H as IconButton, nu as Input, f6 as InviteLinksPage, _o as Kbd, _d as LIBRARY_TYPES, li as LOCALE_CODES, or as LOCALE_LOADERS, i6 as LibraryScanPage, si as LocalStorageTokenStore, gf as LoginForm, uf as MAINTENANCE_ENDPOINTS, df as MAINTENANCE_TASK_NAMES, ft as MAX_EXTENDS_DEPTH, iv as MCP_TOKENS_ROUTE_NAME, av as MCP_TOKENS_ROUTE_PATH, ip as MEDIA_CACHE_TTL_MS, fi as MUSIC_PAGE_SIZE, oo as MalformedCastEnvelopeError, l6 as ManageSharesPage, il as MediaCard, t6 as MediaDetail, ol as MediaGrid, gl as MediaHomeRow, sl as MediaRow, ia as Menu, n6 as MetadataMatchModal, ra as Modal, _6 as MusicAlbumPage, tb as MusicArtistPage, eb as MusicArtistsPage, rb as MusicPlayerPage, nb as MusicTracksPage, a6 as MyServersPage, am as NOW_TICK_MS, gr as NetworkError, pe as OVERLAY_CLOSE_ATTR, sv as PLAYER_ROUTE_PATH, sf as PLUGIN_SECRET_MASK, fc as PLURAL_CATEGORIES, ed as PROFILE_LAST_ERROR_CODE, fu as PROFILE_LAST_ERROR_TEXT, nl as PageHint, ey as PageTransition, m0 as PhlixApp, db as PhotoAlbumPage, ub as PhotoAlbumsPage, pb as PhotoSlideshowPage, fb as PhotoViewPage, l3 as ProfileImageSettings, su as RATING_LABELS, gu as RATING_MAX, td as RATING_OPTIONS, cu as RATING_RANKS, pu as RATING_WRITE_ORDER, mp as REQUEST_SEARCH_DEBOUNCE_MS, gp as RESUME_MAX_RATIO, em as RESUME_MIN_SECONDS, rn as RING_GROUND_KEYS, ov as ROUTER_BASE_DEFAULT, ly as RatingBadge, d6 as RequestsPage, _v as Reveal, ef as SCAN_JOB_TYPES, rf as SETTINGS_SECRET_MASK, dp as SORT_TITLE_ARTICLES, od as SUBSCRIBABLE_EVENTS, m6 as SearchPage, h6 as SecuritySettingsPage, fl as Select, o6 as ServerDetailPage, u6 as SharedWithMePage, mm as Sheet, _f as SignupForm, hl as Skeleton, ll as Slider, eu as SourcePriorityEditor, as as Spinner, ul as Switch, ua as SyncPlayControls, lt as THEME_CACHE_KEY, ge as THEME_TOKEN_ALLOWLIST, uo as THEME_TV_ATTR, rd as THROTTLE_BPS_LEVELS, lu as THROTTLE_BPS_OPTIONS, hi as TMDB_UNCONFIGURED_CODE, _l as Tabs, al as ThumbRating, ur as TimeoutError, e1 as ToastHost, is as Tooltip, fy as UserRatingPicker, id as WEBHOOK_EVENT_CATEGORIES, _n as activeProfileStorageKey, nn as activeThemeStyle, h4 as adminMenu, sa as applyStoredThemeEarly, ut as applyThemeTokens, f1 as bestCandidate, u3 as bindMediaStoreToRouter, f4 as buildAdminRoutes, m4 as buildHubAdminRoutes, pn as buildHubRelayUrl, hf as buildMediaQuery, mf as buildMediaUrl, p4 as buildServerAdminRoutes, op as cacheMediaItem, rp as clearMediaItemCache, et as clearThemeTokens, ln as closeHubRelayConnection, s4 as commonAdminPages, lp as compareByStrippedTitle, _e as compositedContrastOver, gv as createPhlixApp, mc as createTranslator, pp as debounce, lo as deriveAccentVars, dr as errMessage, _r as errorCodeMessage, sr as errorCodeTitle, fp as fetchLibraries, tm as fetchThemes, ot as focusRingLawViolation, $ as focusable, Q as focusableRegistry, lc as formatPageTitle, go as fuzzyScore, gi as getApi, ri as getDefaultApiHeaders, sn as getHubRelaySocket, np as getMediaItemCacheEntry, _t as hasStoredPreferences, l4 as hubAdminPages, rs as installFocusable, nc as isAllowedBase, ht as isAllowedThemeToken, q as isBuiltInThemeId, ei as isErrorCatalogLoaded, fn as isHubRelayCustodyStarved, ap as isMediaItemCacheFresh, fr as isOffline, lr as isPhlixErrorLocaleCode, ci as isPhlixLocaleCode, gs as isPlaintextPublic, uc as isPluralTemplate, ms as isPrivateHost, cr as isRegisteredErrorCode, rr as isRewritableImagePath, mt as isSafeThemeTokenValue, ui as isTmdbUnconfigured, to as listAirPlayDevices, io as listCastDevices, ga as listDlnaRenderers, la as listRokuDevices, hr as loadErrorCatalog, pr as loadLocaleMessages, mo as matchCommand, cv as mcpTokensMenuItem, gc as mergeMessages, tc as normalizeBase, uu as normalizeRatingCode, it as normalizeServerTheme, mn as openHubRelayConnection, rc as originOf, cn as parsePendingCommandFrame, at as parseThemeColor, no as pauseAirPlay, ao as pauseCast, da as pauseDlna, _0 as phlixUiVersion, _a as playAirPlay, so as playCast, cf as pluginErrorCode, of as pluginValidationErrors, hc as plural, _c as pluralCategory, dc as pluralCount, pc as pluralize, hs as probeServer, _u as ratingDisplayLabel, mu as ratingWriteIndex, st as readCachedTheme, pt as readStoredPreferences, s1 as rectCenter, ii as resetCookieSessionProbe, ir as resolveImageSrc, nr as resolveImageSrcset, fe as resolveOverlayLanding, du as resolveRatingCode, tt as resolveThemeBase, nt as resolveThemeTokens, oi as resolveTokenStoreMode, ls as safeHref, rt as sanitizeThemeTokens, fa as seekCast, pa as seekDlna, tl as selectPluralTemplate, ro as sendToRoku, c4 as serverAdminPages, sc as setAppName, ai as setDefaultApiHeaders, mi as setDefaultTokenStore, un as setHubRelayCustodyStarveListener, cc as setPageTitle, ns as setSpatialStampsEnabled, ct as setThemeCacheOrigin, up as sortLibraries, ts as spatialStampsEnabled, eo as startAirPlay, ha as startDlna, ma as stopAirPlay, ca as stopCast, co as stopDlna, cp as stripLeadingArticle, fo as takeOverCast, on as themeCacheKey, he as themeCacheScopeFor, cs as useApiBase, Y as useAuthStore, t1 as useCommandPaletteHotkey, po as useCommandStore, _s as useConnectionStore, U as useFocusTrap, ar as useImageSrc, es as useLibrariesStore, ss as useMediaApiBase, tp as useMediaStore, W as useMessages, im as useNow, rm as useOnline, oc as usePageTitle, _p as usePlayerStore, o1 as usePreconnect, J as usePreferencesStore, rl as usePrefetch, er as useProfileStore, e6 as useResumeReporter, om as useResumeSync, fs as useServerStore, af as useSettingsPrefsStore, _1 as useSpatialNav, oa as useTheme, nm as useThemesStore, Z as useToastStore, sp as useUserItemDataStore, ac as withScheme, dt as writeCachedTheme };

//# sourceMappingURL=phlix-ui.js.map