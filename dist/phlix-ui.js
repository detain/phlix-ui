import { t as e } from "./rolldown-runtime-BMBA7GOT.js";
import { Fragment as t, Teleport as n, Transition as r, TransitionGroup as i, computed as a, createApp as o, createBlock as s, createCommentVNode as c, createElementBlock as l, createElementVNode as u, createTextVNode as d, createVNode as f, defineAsyncComponent as p, defineComponent as m, getCurrentScope as h, inject as g, mergeModels as _, mergeProps as v, nextTick as y, normalizeClass as b, normalizeStyle as x, onBeforeUnmount as S, onMounted as C, onScopeDispose as w, openBlock as T, provide as E, readonly as D, ref as O, renderList as k, renderSlot as A, resolveDynamicComponent as j, shallowRef as ee, toDisplayString as M, toValue as N, unref as P, useId as F, useModel as I, watch as L, withCtx as R, withDirectives as z, withModifiers as te } from "vue";
import { createPinia as ne } from "pinia";
import { RouterLink as B, RouterView as re, createRouter as ie, createWebHistory as ae, routerKey as oe, useRoute as se, useRouter as ce } from "vue-router";
import { i as V } from "./safeRedirect-D7S4XkNk.js";
import { t as H } from "./IconButton-MY9-2Fnv.js";
import { i as le, l as ue, n as de, o as fe, r as pe, s as U } from "./useFocusTrap-P4kHjTIV.js";
import { n as W, t as me } from "./useMessages-CcIAZYvI.js";
import { n as G, t as K } from "./Icon-CkPyiVbe.js";
import { A as q, B as he, C as ge, D as _e, E as et, F as tt, I as nt, L as rt, M as it, N as at, O as ot, P as st, R as ct, S as lt, T as ut, V as dt, a as J, b as ft, i as pt, j as mt, k as ht, n as gt, r as _t, t as en, v as tn, w as nn, x as rn, y as an, z as on } from "./usePreferencesStore-mpfVu2sR.js";
import { a as sn, c as cn, i as ln, l as un, n as dn, o as fn, r as pn, s as mn, t as hn } from "./useSyncPlayStore-BYMCZmeW.js";
import { t as Y } from "./useAuthStore-L8MWtMsa.js";
import { n as gn, r as _n, t as er } from "./useProfileStore-kmZxMb9R.js";
import { i as tr, n as nr, r as rr, t as ir } from "./useImageSrc-CaP_4WBe.js";
import { A as ar, C as or, D as sr, E as cr, F as lr, I as ur, L as dr, M as fr, N as pr, O as mr, P as hr, S as gr, T as _r, _ as ei, b as ti, c as ni, d as ri, f as ii, g as ai, h as oi, j as si, k as ci, l as li, m as ui, n as di, o as fi, p as pi, r as mi, s as hi, t as gi, v as _i, x as ea, y as ta } from "./client-CV4M6f86.js";
import { t as na } from "./Modal-r0XrTzSe.js";
import { t as X } from "./Button-D2q2A-Hr.js";
import { t as ra } from "./Menu-nIR_AyOt.js";
import { t as ia } from "./NetworkHealthIndicator-CO2IhKJJ.js";
import { t as Z } from "./useToastStore-C-q9iRWV.js";
import { C as aa, S as oa, _ as sa, a as ca, b as la, c as ua, d as da, f as fa, g as pa, h as ma, i as ha, l as ga, m as _a, n as eo, o as to, p as no, r as ro, s as io, t as ao, u as oo, v as so, w as co, x as lo, y as uo } from "./cast-C7qJ0amA.js";
import { a as fo, i as po, n as mo, r as ho, t as go } from "./Kbd-DG61sq9i.js";
import { t as _o } from "./useLibrariesStore-BA_uHP3x.js";
import { a as es, i as ts, n as Q, r as ns, t as $ } from "./focusable-ZipMrs2x.js";
import { t as rs } from "./Tooltip-uv16aRZb.js";
import { t as is } from "./Spinner-__rUFi3w.js";
import { a as as } from "./shortcuts-CC4wpQJF.js";
import { n as os, t as ss } from "./useApiBase-BXD5Hbq6.js";
import { t as cs } from "./safeHref-DBJvnC9v.js";
import { t as ls } from "./EmptyState-CWbF6ybR.js";
import { n as us, r as ds, t as fs } from "./useServerStore-XMDpISqo.js";
import { a as ps, c as ms, i as hs, l as gs, n as _s, o as ec, r as tc, s as nc, t as rc, u as ic } from "./useConnectionStore-Bp5S0PX_.js";
import { i as ac, n as oc, r as sc, t as cc } from "./usePageTitle-B0s_b3Ed.js";
import { a as lc, c as uc, i as dc, l as fc, n as pc, o as mc, r as hc, s as gc, t as _c, u as el } from "./messages-BbPq1LZ-.js";
import { t as tl } from "./PageHint-9JqyR3Tn.js";
import { o as nl, t as rl } from "./MediaCard-1RqOkjEy.js";
import { t as il } from "./ThumbRating-CQwdZhcf.js";
import { t as al } from "./MediaGrid-YyKABxnn.js";
import { t as ol } from "./MediaRow-CkUXwLNO.js";
import { t as sl } from "./Badge-D8IkWnLr.js";
import { t as cl } from "./Slider-6V2OKb89.js";
import { t as ll } from "./Switch-RTIBUGAG.js";
import { t as ul } from "./Chip-UqAAibkC.js";
import { t as dl } from "./Select-B1IGrk0u.js";
import { t as fl } from "./Combobox-CZTt12V3.js";
import { t as pl } from "./ConfirmDialog-DuL7GRxM.js";
import { t as ml } from "./Skeleton-C0xAhLqP.js";
import { t as hl } from "./HomeRow-xqHUCF-w.js";
import { t as gl } from "./Tabs-6NGZDQpF.js";
import { n as _l, t as eu } from "./metadata-sources-C0QlDJGg.js";
import { t as tu } from "./Input-CcieGu9I.js";
import { t as nu } from "./Card-BtgoThuz.js";
import { n as ru, t as iu } from "./logs-DI1camO5.js";
import { t as au } from "./dashboard-DyyN7qcA.js";
import { a as ou, c as su, d as cu, f as lu, h as uu, i as du, l as fu, m as pu, n as mu, o as hu, p as gu, r as _u, s as ed, t as td, u as nd } from "./users-kZtnIm74.js";
import { i as rd, n as id, r as ad } from "./webhooks-Dtod-tiP.js";
import { t as od } from "./services-C958-NQP.js";
import { t as sd } from "./integrations-Btdsz3bM.js";
import { t as cd } from "./backup-BqNZuORb.js";
import { t as ld } from "./cast-DV81iL0R.js";
import { t as ud } from "./dlnaServer-Czvg_-yY.js";
import { t as dd } from "./remoteAccess-Cj5ADAcV.js";
import { t as fd } from "./liveTv-BjS8el7C.js";
import { t as pd } from "./collections-CBp7DCDg.js";
import { t as md } from "./history-DlLqRrfq.js";
import { t as hd } from "./syncPlay-2EQHy7YP.js";
import { n as gd, r as _d, t as ef } from "./libraries-4_nW7Z8V.js";
import { n as tf, r as nf, t as rf } from "./useSettingsPrefs-BOWRTWqQ.js";
import { i as af, n as of, r as sf, t as cf } from "./plugins-gB0mVVaj.js";
import { n as lf, r as uf, t as df } from "./maintenance-Dmqiz09r.js";
import { t as ff } from "./hubDashboard-DV0aheYg.js";
import { n as pf, t as mf } from "./media-query-BSZV7EI8.js";
import { t as hf } from "./LoginForm-Cl6XvIIU.js";
import { t as gf } from "./SignupForm-CXpkgxNu.js";
import { r as _f } from "./wireErrors-Cm6rYI1z.js";
import { t as ep } from "./useMediaStore-DmlvbtjO.js";
import { a as tp, i as np, n as rp, o as ip, r as ap, t as op } from "./useUserItemDataStore-DkkxQIzJ.js";
import { a as sp, i as cp, n as lp, r as up, t as dp } from "./libraries-CvkNmEh6.js";
import { n as fp, t as pp } from "./debounce-Cz3OzTuk.js";
import { i as mp, n as hp, o as gp, r as _p } from "./usePlayerStore-a19vkIbs.js";
import { n as em, t as tm } from "./useThemesStore-D4-y-J0I.js";
import { t as nm } from "./useOnline-BNl9otos.js";
import { n as rm, t as im } from "./useNow-rr-491h2.js";
import { t as am } from "./useResumeSync-BZn-4qLj.js";
import { t as om } from "./HelpText-8bUh1rWb.js";
import { t as sm } from "./useAnchoredPlacement-BQatBxmG.js";
// src/components/ui/Sheet.vue?vue&type=script&setup=true&lang.ts
var cm = ["aria-labelledby"], lm = {
	key: 0,
	class: "phlix-sheet__header"
}, um = ["id"], dm = { class: "phlix-sheet__body" }, fm = {
	key: 1,
	class: "phlix-sheet__footer"
}, pm = /*#__PURE__*/ G(/* @__PURE__ */ m({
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
				e.title || !e.hideClose ? (T(), l("header", lm, [e.title ? (T(), l("h2", {
					key: 0,
					id: P(h),
					class: "phlix-sheet__title"
				}, M(e.title), 9, um)) : c("", !0), e.hideClose ? c("", !0) : (T(), s(H, v({
					key: 1,
					name: "x",
					label: P(i)("common.close"),
					size: "sm"
				}, { [P(pe)]: "" }, { onClick: g }), null, 16, ["label"]))])) : c("", !0),
				u("div", dm, [A(t.$slots, "default", {}, void 0, !0)]),
				t.$slots.footer ? (T(), l("footer", fm, [A(t.$slots, "footer", {}, void 0, !0)])) : c("", !0)
			], 8, cm)], 34)) : c("", !0)]),
			_: 3
		}, 8, ["name"])]));
	}
}), [["__scopeId", "data-v-dfaa54e2"]]);
// src/composables/useHeaderHideOnScroll.ts
function mm(e) {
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
var hm = { class: "shell" }, gm = {
	class: "shell__skip",
	href: "#main"
}, _m = { class: "shell__inner" }, eh = { class: "shell__brand" }, th = ["aria-label"], nh = { class: "shell__actions" }, rh = {
	id: "main",
	tabindex: "-1",
	class: "shell__main"
}, ih = {
	key: 0,
	class: "shell__footer"
}, ah = /*#__PURE__*/ G(/* @__PURE__ */ m({
	__name: "AppLayout",
	setup(e) {
		let t = J(), n = O(!1), r = O(null), { t: i } = W(), { isHidden: a } = mm(r);
		return (e, o) => (T(), l("div", hm, [
			u("a", gm, M(P(i)("shell.skipToContent")), 1),
			f(V, { enabled: P(t).atmosphere }, null, 8, ["enabled"]),
			u("header", {
				ref_key: "barRef",
				ref: r,
				class: b(["shell__bar", { "is-hidden": P(a) }])
			}, [u("div", _m, [
				u("div", eh, [A(e.$slots, "logo", {}, () => [o[3] ||= u("span", { class: "shell__wordmark" }, [d("Phlix"), u("span", { class: "shell__dot" }, ".")], -1)], !0)]),
				u("nav", {
					class: "shell__nav",
					"aria-label": P(i)("shell.primaryNav")
				}, [A(e.$slots, "nav", {}, void 0, !0)], 8, th),
				o[4] ||= u("span", { class: "shell__spacer" }, null, -1),
				u("div", nh, [A(e.$slots, "actions", {}, void 0, !0)]),
				e.$slots.nav ? (T(), s(H, {
					key: 0,
					class: "shell__hamburger",
					name: "menu",
					label: P(i)("shell.openMenu"),
					variant: "ghost",
					onClick: o[0] ||= (e) => n.value = !0
				}, null, 8, ["label"])) : c("", !0)
			])], 2),
			u("main", rh, [A(e.$slots, "default", {}, void 0, !0)]),
			e.$slots.footer ? (T(), l("footer", ih, [A(e.$slots, "footer", {}, void 0, !0)])) : c("", !0),
			f(pm, {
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
}), [["__scopeId", "data-v-d852cbda"]]), oh = {
	key: 0,
	class: "custody-starve",
	role: "status",
	"aria-live": "polite"
}, sh = { class: "custody-starve__copy" }, ch = /*#__PURE__*/ G(/* @__PURE__ */ m({
	__name: "CustodyStarveBanner",
	setup(e) {
		let t = hn(), { t: n } = W(), r = a(() => t.syncPlayCustodyStarved || t.hubRelayCustodyStarved), i = O(!1);
		L(r, (e, t) => {
			e && !t && (i.value = !1);
		});
		let o = a(() => r.value && !i.value);
		return (e, t) => o.value ? (T(), l("div", oh, [
			f(K, {
				name: "alert",
				class: "custody-starve__icon"
			}),
			u("span", sh, M(P(n)("shell.custodyStarveBanner")), 1),
			u("button", {
				type: "button",
				class: "custody-starve__dismiss",
				onClick: t[0] ||= (e) => i.value = !0
			}, M(P(n)("common.dismiss")), 1)
		])) : c("", !0);
	}
}), [["__scopeId", "data-v-78f27d2e"]]), lh = ["aria-label", "title"], uh = /*#__PURE__*/ G(/* @__PURE__ */ m({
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
		}, [f(K, { name: m.value }, null, 8, ["name"])], 8, lh));
	}
}), [["__scopeId", "data-v-bfefba1b"]]);
function dh(e) {
	return e?.features?.profiles ?? e?.app !== "hub";
}
// src/app/shellPaths.ts
function fh(e) {
	return e?.routerBase ?? "/app";
}
// src/app/UserMenu.vue?vue&type=script&setup=true&lang.ts
var ph = ["aria-label", "aria-expanded"], mh = {
	key: 0,
	class: "usermenu__avatar"
}, hh = ["src", "alt"], gh = ["data-initials"], _h = ["aria-label"], eg = { class: "usermenu__head" }, tg = { class: "usermenu__avatar usermenu__avatar--lg" }, ng = ["src", "alt"], rg = ["data-initials"], ig = { class: "usermenu__name" }, ag = /*#__PURE__*/ G(/* @__PURE__ */ m({
	__name: "UserMenu",
	setup(e) {
		let n = Y(), r = _n(), i = ce(), o = g("phlixConfig", null), p = a(() => fh(o)), m = a(() => dh(o)), { t: h } = W(), { imgSrc: _ } = ir(), v = O(!1), y = O(null), b = O(null), x = a(() => n.user?.username || n.user?.name || n.user?.email || h("shell.account")), C = O(!1);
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
		}, [P(n).isLoggedIn ? (T(), l("span", mh, [P(n).user?.avatar_url && !C.value ? (T(), l("img", {
			key: 0,
			src: P(_)(P(n).user.avatar_url),
			alt: x.value,
			class: "usermenu__avatar-img",
			onError: r[0] ||= (e) => C.value = !0
		}, null, 40, hh)) : (T(), l("span", {
			key: 1,
			class: "usermenu__avatar-initials",
			"data-initials": w(x.value),
			"aria-hidden": "true"
		}, null, 8, gh))])) : (T(), s(K, {
			key: 1,
			name: "user"
		}))], 8, ph), v.value ? (T(), l("div", {
			key: 0,
			ref_key: "panelEl",
			ref: b,
			class: "usermenu__panel",
			role: "menu",
			"aria-label": P(h)("shell.account"),
			tabindex: "-1",
			onKeydown: R
		}, [P(n).isLoggedIn ? (T(), l(t, { key: 0 }, [
			u("div", eg, [u("span", tg, [P(n).user?.avatar_url && !C.value ? (T(), l("img", {
				key: 0,
				src: P(_)(P(n).user.avatar_url),
				alt: x.value,
				class: "usermenu__avatar-img",
				onError: r[2] ||= (e) => C.value = !0
			}, null, 40, ng)) : (T(), l("span", {
				key: 1,
				class: "usermenu__avatar-initials",
				"data-initials": w(x.value),
				"aria-hidden": "true"
			}, null, 8, rg))]), u("span", ig, M(x.value), 1)]),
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
		}, [f(K, { name: "user" }), d(" " + M(P(h)("shell.signIn")), 1)]))], 40, _h)) : c("", !0)], 512));
	}
}), [["__scopeId", "data-v-a7848e73"]]), og = { class: "pin-prompt__hint" }, sg = {
	class: "pin-prompt__label",
	for: "pin-prompt-field"
}, cg = [
	"disabled",
	"aria-describedby",
	"aria-invalid",
	"value"
], lg = ["id"], ug = { class: "pin-prompt__actions" }, dg = /*#__PURE__*/ G(/* @__PURE__ */ m({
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
		let n = e, r = t, i = _n(), { t: o } = W(), p = O(""), m = O(!1), h = O(""), g = O(null), _ = a(() => `pin-prompt-error-${n.profileId || "none"}`), v = a(() => p.value.length > 0 && !m.value);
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
		return (t, n) => (T(), s(na, {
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
				u("p", og, M(P(o)("profiles.pinHint", { name: e.profileName })), 1),
				u("label", sg, M(P(o)("profiles.pinLabel")), 1),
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
				}, null, 40, cg),
				h.value ? (T(), l("p", {
					key: 0,
					id: _.value,
					class: "pin-prompt__error",
					"data-testid": "pin-prompt-error",
					role: "alert",
					"aria-live": "assertive"
				}, M(h.value), 9, lg)) : c("", !0),
				u("div", ug, [f(X, {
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
}), [["__scopeId", "data-v-8e5e15e2"]]), fg = ["aria-label"], pg = { class: "whos__inner" }, mg = { class: "whos__title" }, hg = {
	key: 0,
	class: "whos__states",
	"data-testid": "whos-loading",
	"aria-live": "polite"
}, gg = { class: "whos__state-text" }, _g = {
	key: 1,
	class: "whos__states",
	"data-testid": "whos-error",
	role: "alert"
}, e_ = { class: "whos__state-text" }, t_ = {
	key: 2,
	class: "whos__grid"
}, n_ = [
	"disabled",
	"data-testid",
	"onClick"
], r_ = {
	class: "whos__avatar",
	"aria-hidden": "true"
}, i_ = ["src"], a_ = {
	key: 1,
	class: "whos__avatar-initials"
}, o_ = { class: "whos__name" }, s_ = {
	key: 0,
	class: "whos__active-badge"
}, c_ = {
	key: 3,
	class: "whos__inline-error",
	role: "alert"
}, l_ = /*#__PURE__*/ G(/* @__PURE__ */ m({
	__name: "WhoIsWatching",
	setup(e) {
		let n = _n(), r = Y(), i = ce(), { t: o } = W(), s = g("phlixConfig", null), d = a(() => {
			let e = n.error ?? "", t = n.errorCode;
			if (t === null) return e;
			if (sr(t)) return gr(t, s?.locale, e);
			let r = o(t);
			return r === t ? e : r;
		}), { imgSrc: p } = ir(), m = a(() => n.loading && !n.loaded), h = a(() => n.loaded === !1 && n.error !== null), _ = O(null), v = O(!0);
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
		}, [u("div", pg, [
			u("h1", mg, M(P(o)("profiles.whoIsWatching")), 1),
			m.value ? (T(), l("div", hg, [r[3] ||= u("span", {
				class: "whos__spinner",
				"aria-hidden": "true"
			}, null, -1), u("p", gg, M(P(o)("profiles.loading")), 1)])) : h.value ? (T(), l("div", _g, [
				u("p", e_, M(d.value), 1),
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
			])) : (T(), l("ul", t_, [(T(!0), l(t, null, k(P(n).profiles, (e) => (T(), l("li", {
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
				u("span", r_, [e.avatar_url ? (T(), l("img", {
					key: 0,
					src: P(p)(e.avatar_url),
					alt: "",
					class: "whos__avatar-img"
				}, null, 8, i_)) : (T(), l("span", a_, M(S(e.name)), 1))]),
				u("span", o_, M(e.name), 1),
				e.is_active ? (T(), l("span", s_, M(P(o)("profiles.active")), 1)) : c("", !0)
			], 10, n_)]))), 128))])),
			P(n).error && P(n).loaded ? (T(), l("p", c_, M(d.value), 1)) : c("", !0),
			f(dg, {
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
		])], 8, fg));
	}
}), [["__scopeId", "data-v-9d3b6003"]]), u_ = ["aria-label"], d_ = [
	"role",
	"onPointerenter",
	"onPointerleave",
	"onFocusin",
	"onFocusout"
], f_ = { class: "phlix-toast__content" }, p_ = {
	key: 0,
	class: "phlix-toast__title"
}, m_ = { class: "phlix-toast__message" }, h_ = ["onClick"], g_ = 0, __ = /*#__PURE__*/ G(/* @__PURE__ */ m({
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
			g_++;
		}), S(() => {
			g_--;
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
				u("div", f_, [e.title ? (T(), l("p", p_, M(e.title), 1)) : c("", !0), u("p", m_, M(e.message), 1)]),
				e.action ? (T(), l("button", {
					key: 0,
					type: "button",
					class: "phlix-toast__action",
					onClick: (t) => {
						e.action.onClick(), P(a).dismiss(e.id);
					}
				}, M(e.action.label), 9, h_)) : c("", !0),
				f(H, {
					name: "x",
					label: P(r)("common.dismiss"),
					size: "sm",
					class: "phlix-toast__close",
					onClick: (t) => P(a).dismiss(e.id)
				}, null, 8, ["label", "onClick"])
			], 42, d_))), 128))]),
			_: 1
		})], 10, u_)]));
	}
}), [["__scopeId", "data-v-835da51e"]]);
// src/composables/useCommandPaletteHotkey.ts
function e1() {
	let e = fo(), t = (t) => {
		!t.metaKey && !t.ctrlKey || t.altKey || t.key !== "k" && t.key !== "K" || (t.preventDefault(), e.togglePalette());
	};
	typeof document < "u" && typeof document.addEventListener == "function" && (document.addEventListener("keydown", t), w(() => document.removeEventListener("keydown", t)));
}
// src/composables/usePreconnect.ts
function t1(e, t) {
	let n = (e ?? "").trim(), r;
	if (!n) return null;
	try {
		r = t ? new URL(n, t) : new URL(n);
	} catch {
		return null;
	}
	return r.protocol === "http:" || r.protocol === "https:" ? r.origin : null;
}
function n1(e) {
	let t = t1(e.documentOrigin) ?? void 0, n = (e.imageOrigin ?? "").trim() || (e.apiBase ?? "").trim();
	if (!n) return null;
	let r = t1(n, t);
	return !r || t && r === t ? null : r;
}
function r1(e, t) {
	let n = document.head.querySelectorAll(`link[rel~="${e}"]`);
	for (let e of Array.from(n)) if (t1(e.href) === t) return !0;
	return !1;
}
function i1(e, t, n, r) {
	if (r1(e, t)) return;
	let i = document.createElement("link");
	i.rel = e, i.href = t, n && (i.crossOrigin = "anonymous"), document.head.appendChild(i), r.push(i);
}
function a1(e, t = {}) {
	if (typeof document > "u" || typeof window > "u") return;
	let n = t1(window.location?.origin), r = Array.isArray(e) ? e : e == null ? [] : [e], i = [], a = /* @__PURE__ */ new Set();
	for (let e of r) {
		let r = t1(e);
		r && (n && r === n || a.has(r) || (a.add(r), i1("preconnect", r, t.crossOrigin === !0, i), i1("dns-prefetch", r, !1, i)));
	}
	i.length && w(() => {
		for (let e of i) e.remove();
		i.length = 0;
	});
}
// src/composables/spatial-nav.ts
function o1(e) {
	return {
		x: (e.left + e.right) / 2,
		y: (e.top + e.bottom) / 2
	};
}
var s1 = .5, c1 = 2, l1 = 1e6;
function u1(e, t, n, r) {
	return e < r && n < t;
}
function d1(e, t, n) {
	let r = o1(e), i = null, a = 1e400;
	for (let o of n) {
		let n = o1(o.rect), s, c, l;
		switch (t) {
			case "right":
				if (n.x <= r.x + s1) continue;
				s = n.x - r.x, c = Math.abs(n.y - r.y), l = u1(e.top, e.bottom, o.rect.top, o.rect.bottom);
				break;
			case "left":
				if (n.x >= r.x - s1) continue;
				s = r.x - n.x, c = Math.abs(n.y - r.y), l = u1(e.top, e.bottom, o.rect.top, o.rect.bottom);
				break;
			case "down":
				if (n.y <= r.y + s1) continue;
				s = n.y - r.y, c = Math.abs(n.x - r.x), l = u1(e.left, e.right, o.rect.left, o.rect.right);
				break;
			case "up":
				if (n.y >= r.y - s1) continue;
				s = r.y - n.y, c = Math.abs(n.x - r.x), l = u1(e.left, e.right, o.rect.left, o.rect.right);
		}
		let u = s + c1 * c;
		l && (u -= l1), (u < a || u === a && (i === null || o.id < i.id)) && (a = u, i = o);
	}
	return i;
}
// src/composables/useSpatialNav.ts
var f1 = {
	up: ["ArrowUp"],
	down: ["ArrowDown"],
	left: ["ArrowLeft"],
	right: ["ArrowRight"]
};
function p1(e) {
	return {
		left: e.left,
		top: e.top,
		right: e.right,
		bottom: e.bottom
	};
}
function m1(e) {
	return e.width <= 0 && e.height <= 0;
}
function h1() {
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
function g1(e = {}) {
	let t = {
		...f1,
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
			if (m1(a)) continue;
			let o = String(n++);
			e.push({
				id: o,
				rect: p1(a)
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
			if (m1(t)) continue;
			let o = String(a++);
			n.push({
				id: o,
				rect: p1(t)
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
			if (!m1(e)) return p1(e);
		}
		if (t && Q.has(t)) {
			let e = i(t);
			if (!m1(e)) return p1(e);
		}
		if (t && t !== document.body && t !== document.documentElement) {
			let e = i(t);
			if (!m1(e) && function(e) {
				return typeof window > "u" ? !1 : e.left < window.innerWidth && e.right > 0 && e.top < window.innerHeight && e.bottom > 0;
			}(p1(e))) return p1(e);
		}
		return null;
	}
	function l(t, n = null) {
		let { candidates: r, byId: i } = n ? s(n) : o();
		if (r.length === 0) return e.onEdge?.(t), !1;
		let a = c(n);
		if (!a) return e.onEdge?.(t), !1;
		let l = typeof document < "u" ? document.activeElement : null, u = d1(a, t, l ? r.filter((e) => i.get(e.id) !== l) : r);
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
		if (!N(e.enabled ?? !1) || t.defaultPrevented || t.ctrlKey || t.metaKey || t.altKey || as(t.target)) return;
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
			h1()[0]?.focus();
		},
		layerDepth: () => ue.depth(),
		clearLayerFocus: () => ue.clear(),
		registry: Q
	};
}
var _1 = /^[A-Za-z][A-Za-z0-9_-]*$/, e0 = "data-focus-id", t0 = "a[href], button, input, select, textarea, [tabindex]:not([tabindex=\"-1\"])";
function n0(e) {
	for (let t = 0; t < e.length; t += 1) {
		let n = e.charCodeAt(t);
		if (n <= 31 || n === 127) return !0;
	}
	return !1;
}
function r0(e) {
	return e.trim() === "" || n0(e) ? null : `[${e0}="${e.replace(/\\/g, "\\\\").replace(/"/g, "\\\"")}"]`;
}
function i0(e) {
	let t = e.tagName.toLowerCase(), n = e.parentElement;
	if (!n) return t;
	let r = 0, i = 0;
	for (let t of n.children) t.tagName === e.tagName && (r += 1, t === e && (i = r));
	return r > 1 ? `${t}:nth-of-type(${i})` : t;
}
function a0() {
	if (typeof document > "u") return null;
	let e = document.activeElement;
	if (!(e instanceof HTMLElement) || e === document.body || e === document.documentElement) return null;
	let t = [], n = e;
	for (; n && n !== document.body;) {
		t.unshift(i0(n));
		let e = n.getAttribute(e0);
		if (e !== null) {
			let n = r0(e);
			if (n !== null) return n + (t.length > 1 ? " > " + t.slice(1).join(" > ") : "");
		}
		if (n.id && _1.test(n.id)) return "#" + n.id + (t.length > 1 ? " > " + t.slice(1).join(" > ") : "");
		n = n.parentElement;
	}
	return t.length > 0 ? t.join(" > ") : null;
}
function o0(e) {
	if (typeof document > "u") return !1;
	let t;
	try {
		t = document.querySelector(e);
	} catch {
		return !1;
	}
	if (!t) return !1;
	let n = (t.matches(t0) ? t : t.querySelector(t0)) ?? t;
	n.focus();
	let r = n;
	return typeof r.scrollIntoViewIfNeeded == "function" ? r.scrollIntoViewIfNeeded(!0) : typeof n.scrollIntoView == "function" && n.scrollIntoView({
		block: "nearest",
		inline: "nearest"
	}), !0;
}
// src/utils/commandPaletteChord.ts
var s0 = /Macintosh|Mac OS X|iPhone|iPad|iPod/;
function c0(e) {
	return function(e) {
		let t = e ?? (typeof navigator < "u" ? navigator.userAgent : "");
		return s0.test(t);
	}(e) ? "⌘K" : "Ctrl+K";
}
// src/app/PhlixApp.vue?vue&type=script&setup=true&lang.ts
var l0 = ["src", "alt"], u0 = { class: "brand-wordmark" }, d0 = {
	key: 1,
	class: "brand-tagline"
}, f0 = ["aria-expanded"], p0 = /*#__PURE__*/ G(/* @__PURE__ */ m({
	__name: "PhlixApp",
	setup(e) {
		aa();
		let n = fo(), r = ce(), i = se(), { t: o } = W(), m = Z(), _ = ee(null), v = null;
		L(() => i.meta?.fullBleed === !0, (e) => {
			e && (v || (v = import("./usePlayerUiStore-DhKUwoxd.js").then((e) => e.n).then((e) => e.usePlayerUiStore()), v.then((e) => {
				_.value = e;
			})));
		}, { immediate: !0 });
		let y = a(() => i.meta?.fullBleed === !0 && _.value?.theaterActive === !0);
		if (e1(), typeof window < "u") {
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
		let x = p(() => import("./CommandPalette-C3NG2g9s.js")), S = p(() => import("./MiniPlayer-Du5vchFv.js"));
		function C(e) {
			r.push({
				name: "player",
				params: { id: e }
			});
		}
		let D = g("phlixConfig", null), O = J(), A = D?.spatialNav;
		g1({
			enabled: A ? () => N(A.enabled ?? !0) : () => O.tv,
			keymap: A?.keymap,
			onEdge: A?.onEdge
		}), a1(n1({
			imageOrigin: D?.imageOrigin ?? null,
			apiBase: D?.apiBase ?? null,
			documentOrigin: typeof window < "u" ? window.location.origin : null
		}));
		let F = Y(), I = _n(), te = a(() => dh(D));
		L(() => F.isLoggedIn && te.value, (e) => {
			e && I.load();
		}, { immediate: !0 });
		let ne = h(), ie = null;
		function ae() {
			return ie ||= Promise.all([import("./useResumeSync-BZn-4qLj.js").then((e) => e.n), Promise.resolve().then(() => u3)]).then(([e, t]) => {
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
		let V = a(() => D?.branding ?? {}), le = a(() => V.value.wordmark ?? "Phlix"), ue = _o();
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
			let t = e.href ? cs(e.href) : void 0;
			t && (e.target === "_blank" ? window.open(t, "_blank", "noopener,noreferrer") : window.location.assign(t));
		}
		let G = a(() => {
			var e = D;
			return e?.home ?? fh(e);
		}), q = a(() => fh(D)), he = a(() => (D?.menu ?? []).some((e) => e.libraryLinks || e.requiresLibraryType || (e.children ?? []).some((e) => e.requiresLibraryType))), ge = os();
		return L(() => F.isLoggedIn && he.value ? ge.value : null, (e) => {
			e !== null && ue.load(e);
		}, { immediate: !0 }), (e, r) => (T(), s(ah, { class: b({ "shell--flush": y.value }) }, {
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
					}, null, 8, l0)) : c("", !0),
					u("span", u0, [d(M(le.value), 1), r[1] ||= u("span", { class: "brand-dot" }, ".", -1)]),
					V.value.tagline ? (T(), l("span", d0, M(V.value.tagline), 1)) : c("", !0)
				]),
				_: 1
			}, 8, ["to"])), [[P($)]])]),
			nav: R(() => [pe.value.length ? (T(!0), l(t, { key: 0 }, k(pe.value, (e) => (T(), l(t, { key: e.id }, [U(e).length ? (T(), s(ra, {
				key: 0,
				items: function(e) {
					return U(e).map((e) => ({
						key: e.id,
						label: e.label,
						disabled: !(e.to || e.href && cs(e.href)),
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
				}, null, 8, ["name"])) : c("", !0), d(" " + M(e.label), 1)], 10, f0)), [[P($)]])]),
				_: 2
			}, 1032, ["items"])) : function(e) {
				return !!e.children?.length;
			}(e) ? c("", !0) : (T(), l(t, { key: 1 }, [z((T(), s(j(e.href ? "a" : P(B)), {
				to: e.href ? void 0 : e.to,
				href: e.href ? P(cs)(e.href) : void 0,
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
					label: P(o)("shell.openCommandPalette", { chord: P(c0)() }),
					variant: "ghost",
					onClick: r[0] ||= (e) => P(n).openPalette()
				}, null, 8, ["label"]), [[P($)]]),
				f(uh),
				P(F).isAdmin ? (T(), s(ia, { key: 0 })) : c("", !0),
				f(ag)
			]),
			default: R(() => [
				y.value ? c("", !0) : (T(), s(ch, { key: 0 })),
				f(P(re)),
				P(I).gateOpen || P(I).arming && !P(I).loaded ? (T(), s(l_, { key: 1 })) : c("", !0),
				P(n).open ? (T(), s(P(x), { key: 2 })) : c("", !0),
				P(F).isLoggedIn ? (T(), s(P(S), {
					key: 3,
					onExpand: C
				})) : c("", !0),
				f(__)
			]),
			_: 1
		}, 8, ["class"]));
	}
}), [["__scopeId", "data-v-550ea9ef"]]), m0 = { class: "phlix-not-found" }, h0 = /*#__PURE__*/ G(/* @__PURE__ */ m({
	__name: "NotFoundPage",
	setup(e) {
		let { t } = W(), n = ce();
		function r() {
			n.hasRoute("browse") ? n.replace({ name: "browse" }) : n.replace("/");
		}
		return (e, n) => (T(), l("div", m0, [f(ls, {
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
}), [["__scopeId", "data-v-c6233715"]]), g0 = "1.1.2", _0 = null, ev = [
	"login",
	"signup",
	"connect"
], tv = /dynamically imported module|importing a module script failed|preload css|loading chunk|chunkloaderror/i;
function nv(e, t, n = !1, r = { name: "browse" }) {
	let i = typeof e.name == "string" ? e.name : "";
	return ev.includes(i) || e.meta?.public === !0 ? !0 : t ? e.meta?.requiresAdmin === !0 && !n ? r : !0 : {
		name: "login",
		query: e.fullPath ? { redirect: e.fullPath } : {}
	};
}
var rv = "mcp-tokens", iv = "mcp-tokens", av = "/app", ov = "/player/:id";
function sv(e = av, t) {
	return {
		id: rv,
		label: pc(t)("nav.mcpTokens"),
		icon: "key",
		to: `${e}/${iv}`
	};
}
var cv = "library", lv = "music", uv = "music";
function dv(e, t, n = !0) {
	return e.name === lv || e.name !== cv || !n || t !== uv ? null : { name: lv };
}
function fv(e, t) {
	var n;
	let r = e.meta?.title;
	if (typeof r == "string" && r) return t(r);
	let i = (n = typeof e.name == "string" ? e.name : "") ? _0?.(n) ?? null : null;
	return i ? t("shell.navAdminGroup", { label: i }) : null;
}
function pv(e, t) {
	if (e !== "hub" || t === null || t === "") return "";
	let n;
	try {
		n = new URL(t);
	} catch {
		return console.warn(`[phlix-ui] mediaDirectBaseFor: rejected currentServerUrl (${t}) — not an absolute URL (phlix-ui-shell-044); media falls back to the relay/api base.`), "";
	}
	return n.protocol !== "https:" && n.protocol !== "http:" ? (console.warn(`[phlix-ui] mediaDirectBaseFor: rejected currentServerUrl (${t}) — scheme ${n.protocol} is not https:/http: (phlix-ui-shell-044); media falls back to the relay/api base.`), "") : t.replace(/\/+$/, "");
}
function mv(e) {
	let t = e.routerBase ?? "/app", n = [
		{
			path: t === "" ? "/" : t,
			name: "browse",
			meta: { title: "shell.browse" },
			component: () => import("./BrowsePage-F6p5XgZs.js")
		},
		{
			path: `${t}/media/:id`,
			name: "media",
			component: () => import("./MediaDetailPage-D62s6jGu.js")
		},
		{
			path: `${t}/media/:id/season/:season`,
			name: "season",
			component: () => import("./SeasonPage-BRTyCk3X.js")
		},
		{
			path: `${t}/library/:id`,
			name: "library",
			component: () => import("./LibraryPage-B-sCXz9f.js")
		},
		{
			path: `${t}${ov}`,
			name: "player",
			meta: { fullBleed: !0 },
			component: () => import("./PlayerPage-D2cv7Smk.js")
		},
		{
			path: `${t}/login`,
			name: "login",
			meta: { title: "auth.loginTitle" },
			component: () => import("./LoginPage-CUanv6oX.js")
		},
		{
			path: `${t}/signup`,
			name: "signup",
			meta: { title: "auth.signupTitle" },
			component: () => import("./SignupPage-htBBHR1m.js")
		},
		{
			path: `${t}/connect`,
			name: "connect",
			meta: { title: "connect.title" },
			component: () => import("./ConnectPage-CV5tuZdY.js")
		},
		{
			path: `${t}/settings`,
			name: "settings",
			meta: { title: "settings.title" },
			component: () => import("./SettingsPage-BIG_4RGs.js")
		},
		{
			path: `${t}/explore`,
			name: "explore",
			meta: { title: "explore.title" },
			component: () => import("./ExplorePage-BDW8_jND.js")
		},
		{
			path: `${t}/recommendations`,
			name: "recommendations",
			meta: { title: "recommendations.title" },
			component: () => import("./RecommendationsPage-CGzt_eR7.js")
		},
		{
			path: `${t}/history`,
			name: "history",
			meta: { title: "history.title" },
			component: () => import("./WatchHistoryPage-CZ5zwEX8.js")
		},
		{
			path: `${t}/syncplay`,
			name: "syncplay",
			meta: { title: "syncplay.syncPlay" },
			component: () => import("./SyncPlayPage-Dnrwo2lR.js")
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
			component: () => import("./ParentalControlsPage-bZVd8x00.js")
		},
		{
			path: `${t}/profiles`,
			name: "profiles",
			meta: { title: "profiles.manageTitle" },
			component: () => import("./ProfilesPage-BBfGIDB8.js")
		},
		{
			path: `${t}/playlists`,
			name: "playlists",
			component: () => import("./PlaylistsPage-DE_JudoZ.js")
		},
		{
			path: `${t}/playlists/:id`,
			name: "playlist",
			component: () => import("./PlaylistDetailPage-DMvYiMEq.js")
		}
	];
	return e.app === "hub" && n.push({
		path: `${t}/${iv}`,
		name: rv,
		meta: { title: "mcpTokens.title" },
		component: () => import("./McpTokensPage-BgHvIzla.js")
	}), e.extraRoutes && n.push(...e.extraRoutes), n.push({
		path: `${t}/:pathMatch(.*)*`,
		name: "catchall",
		meta: { public: !0 },
		component: h0
	}), n;
}
function hv(e) {
	typeof window < "u" && (window.__PHLIX_UI_VERSION__ = g0);
	let t = typeof window < "u" ? window.__PHLIX__ : void 0, n = {
		...typeof window < "u" && window.__PHLIX__ ? window.__PHLIX__ : {
			app: "server",
			apiBase: "",
			routerBase: av,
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
	}), ii(n.deviceHeaders ?? {}), pi(n.tokenStore ?? null);
	try {
		r = (typeof window > "u" ? null : window.localStorage.getItem("phlix.connection.apiBase")) || n.apiBase || "";
	} catch {
		r = n.apiBase || "";
	}
	ct(r), oa(n.defaultTheme, n.defaultTv);
	let i = O(typeof document < "u" && document.documentElement.getAttribute("data-tv") === "true"), s = n.spatialNav !== void 0;
	i.value && n.spatialNav === void 0 && (n.spatialNav = { enabled: () => i.value });
	let c = /* @__PURE__ */ new Map();
	oc(n.branding?.wordmark), me(n.locale);
	let l = pc(n.messages), u = ne();
	if (!_t()) {
		let e = J(u);
		n.defaultTheme && (e.theme = n.defaultTheme), n.defaultTv !== void 0 && (e.tv = n.defaultTv);
	}
	let d = ie({
		history: ae(),
		routes: mv(n),
		scrollBehavior(e, t, n) {
			if (i.value && n !== null) {
				let t = c.get(e.fullPath);
				t !== void 0 && function(e) {
					return typeof requestAnimationFrame == "function" ? new Promise((t) => {
						requestAnimationFrame(() => t(o0(e)));
					}) : Promise.resolve(o0(e));
				}(t);
			}
			return n ?? { top: 0 };
		}
	}), f = n.home ? { path: n.home } : { name: "browse" }, p = gs(u);
	if (p.configure(n.onConnectionChange ?? null), n.hubRelay) try {
		mn(n.hubRelay);
	} catch (e) {
		console.warn("[phlix-ui] hub relay bootstrap failed — continuing without the relay.", e);
	}
	let m = () => p.apiBase || n.apiBase, h = ds(u), g = a(() => function(e, t, n) {
		return e === "hub" && n ? `${t}/api/v1/servers/${n}/proxy` : t;
	}(n.app, m(), h.currentServerId)), _ = a(() => pv(n.app, h.currentServerUrl));
	function v(e) {
		if (e.name !== cv) return !0;
		let t = e.params.id, n = Array.isArray(t) ? t[0] : t;
		if (!n) return !0;
		let r = _o(u);
		return r.loaded ? dv(e, r.byId(n)?.type, d.hasRoute(lv)) ?? !0 : (r.load(g.value).catch(() => void 0), !0);
	}
	d.beforeEach(async (e, t) => {
		if (i.value && t.matched.length > 0) {
			let e = a0();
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
		return e.meta?.requiresAdmin === !0 ? a.isLoggedIn === !0 && a.user === null ? (o = nv(e, !0, !0, f), a.init().then(() => {
			if (d.currentRoute.value.fullPath !== e.fullPath) return;
			let t = nv(e, a.isLoggedIn, a.isAdmin, f);
			t !== !0 && d.replace(t).catch(() => void 0);
		}).catch(() => void 0)) : (await a.init(), o = nv(e, a.isLoggedIn, a.isAdmin, f)) : a.isLoggedIn === !0 ? (a.init().catch(() => void 0), o = nv(e, !0, !1, f)) : (await a.init(), o = nv(e, a.isLoggedIn, a.isAdmin, f)), o === !0 ? v(e) : o;
	}), d.afterEach((e) => {
		sc(fv(e, l));
	});
	let y = !1, b = !1;
	d.onError((e) => {
		(typeof e == "string" ? tv.test(e) : e instanceof Error && tv.test(e.message)) && (y || (y = !0, console.warn("[phlix-ui] Route chunk failed to load — a reload fetches the current version.", e)), typeof window > "u" || b || (b = !0, Z(u).show({
			message: l("shell.chunkLoadFailed"),
			tone: "warning",
			duration: 0,
			action: {
				label: l("shell.reload"),
				onClick: () => window.location.reload()
			}
		})));
	});
	let x = o(p0);
	if (x.provide("apiBase", a(() => m())), x.provide("mediaApiBase", g), x.provide("mediaDirectBase", _), x.provide("loginPath", a(() => `${n.routerBase ?? "/app"}/login`)), x.provide(mo, n.commands ?? []), x.provide("phlixConfig", n), x.use(u), x.provide("auth", Y(u)), x.use(d), ns(x), ts(!!n.spatialNav), !s) {
		let e = J(u), t = L(() => e.tv, (e) => {
			i.value = e, ts(e), e || Q.clear();
		}), n = x.unmount;
		x.unmount = () => {
			t(), ts(!1), Q.clear(), n();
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
var gv = /*#__PURE__*/ G(/* @__PURE__ */ m({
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
}), [["__scopeId", "data-v-9ef4ad05"]]), _v = /*#__PURE__*/ G(/* @__PURE__ */ m({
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
}), [["__scopeId", "data-v-06639673"]]), ey = { class: "phlix-help-popover" }, ty = [
	"aria-expanded",
	"aria-controls",
	"aria-label"
], ny = { class: "phlix-help-popover__header" }, ry = { class: "phlix-help-popover__title" }, iy = { class: "phlix-help-popover__body" }, ay = /*#__PURE__*/ G(/* @__PURE__ */ m({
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
		let { t } = W(), i = e, o = `phlix-help-popover-${F()}`, d = a(() => i.fieldLabel ? t("common.helpFor", { field: i.fieldLabel }) : t("common.help")), p = I(e, "open"), m = O(null), h = O(null), { style: g, updatePosition: _ } = sm(m, h, {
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
		}), (i, a) => (T(), l("span", ey, [u("button", {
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
		}), a[0] ||= u("span", { class: "phlix-help-popover__badge" }, "?", -1)], 8, ty), (T(), s(n, { to: "body" }, [f(r, { name: "phlix-help-popover" }, {
			default: R(() => [p.value ? (T(), l("div", {
				key: 0,
				id: o,
				ref_key: "panelEl",
				ref: h,
				class: "phlix-help-popover__panel",
				style: x(P(g)),
				role: "dialog",
				"aria-modal": "false"
			}, [u("header", ny, [u("span", ry, M(e.title ?? P(t)("help.defaultTitle")), 1), f(H, v({
				name: "x",
				label: P(t)("common.close"),
				size: "sm",
				class: "phlix-help-popover__close"
			}, { [P(pe)]: "" }, { onClick: C }), null, 16, ["label"])]), u("div", iy, [f(om, {
				text: e.helpText,
				links: e.helpLinks
			}, null, 8, ["text", "links"])])], 4)) : c("", !0)]),
			_: 1
		})]))]));
	}
}), [["__scopeId", "data-v-4808feae"]]), oy = ["aria-label", "role"], sy = {
	key: 1,
	class: "rating-badge__no-rating"
}, cy = /*#__PURE__*/ G(/* @__PURE__ */ m({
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
		}, null, 8, ["class"]))), 128)) : (T(), l("span", sy, M(P(n)("rating.none")), 1))], 10, oy));
	}
}), [["__scopeId", "data-v-c160b8ff"]]), ly = { class: "user-rating-picker__signin" }, uy = [
	"disabled",
	"aria-label",
	"onMouseenter",
	"onClick"
], dy = /*#__PURE__*/ G(/* @__PURE__ */ m({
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
		let { t: r } = W(), i = e, o = n, d = Y(), p = Z(), m = O(null), h = O(!1), g = os();
		function _() {
			return new gi({ baseUrl: g.value });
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
		}, [f(K, { name: "star" })], 42, uy))), 128)), S.value ? (T(), s(K, {
			key: 0,
			name: "spinner",
			class: "user-rating-picker__spinner"
		})) : c("", !0)], 64)) : (T(), l(t, { key: 0 }, [f(K, {
			name: "lock",
			class: "user-rating-picker__lock"
		}), u("span", ly, M(P(r)("rating.signInToRate")), 1)], 64))], 34));
	}
}), [["__scopeId", "data-v-3b89fc61"]]), fy = {
	name: "admin-dashboard",
	path: "dashboard",
	label: "nav.dashboard",
	icon: "speed",
	component: () => import("./DashboardPage-kiGhDfZ5.js")
}, py = {
	name: "admin-users",
	path: "users",
	label: "nav.users",
	icon: "user",
	component: () => import("./UsersPage-B7wR0JqV.js")
}, my = {
	name: "admin-logs",
	path: "logs",
	label: "nav.logs",
	icon: "list",
	component: () => import("./LogsPage-DRYESCGn.js")
}, hy = {
	name: "admin-webhooks",
	path: "webhooks",
	label: "nav.webhooks",
	icon: "settings",
	component: () => import("./WebhooksPage-BEWOd7ol.js")
}, gy = {
	name: "admin-webhook-logs",
	path: "webhook-logs",
	label: "nav.webhookLogs",
	icon: "list",
	component: () => import("./WebhookLogsPage-BbIBNONz.js")
}, _y = {
	name: "admin-services",
	path: "services",
	label: "nav.services",
	icon: "star",
	component: () => import("./ServicesPage-Cx3zJ8pw.js")
}, e2 = {
	name: "admin-integrations",
	path: "integrations",
	label: "nav.integrations",
	icon: "settings",
	component: () => import("./IntegrationsPage-DkZflnAv.js")
}, t2 = {
	name: "admin-backup",
	path: "backup",
	label: "nav.backup",
	icon: "bookmark",
	component: () => import("./BackupPage-Dw_IBsP4.js")
}, n2 = {
	name: "admin-cast",
	path: "cast-devices",
	label: "nav.castDevices",
	icon: "cast",
	component: () => import("./CastDevicesPage-Bignt7AY.js")
}, r2 = {
	name: "admin-dlna",
	path: "dlna",
	label: "nav.dlnaServer",
	icon: "monitor",
	component: () => import("./DlnaServerPage-C40g8LmS.js")
}, i2 = {
	name: "admin-remote-access",
	path: "remote-access",
	label: "nav.remoteAccess",
	icon: "expand",
	component: () => import("./RemoteAccessPage-DDSLZX1h.js")
}, a2 = {
	name: "admin-livetv",
	path: "livetv",
	label: "nav.liveTv",
	icon: "tv",
	component: () => import("./LiveTvPage-ufctFdYw.js")
}, o2 = {
	name: "admin-collections",
	path: "collections",
	label: "nav.collections",
	icon: "list",
	component: () => import("./CollectionsPage-CreQ3g5z.js")
}, s2 = {
	name: "admin-history",
	path: "history",
	label: "nav.watchHistory",
	icon: "film",
	component: () => import("./HistoryPage-CG46Mah7.js")
}, c2 = {
	name: "admin-syncplay",
	path: "syncplay",
	label: "nav.syncPlay",
	icon: "play",
	component: () => import("./SyncPlayPage-DMS89_WI.js")
}, l2 = {
	name: "admin-libraries",
	path: "libraries",
	label: "nav.libraries",
	icon: "image",
	component: () => import("./LibrariesPage-k6AKdKnm.js")
}, u2 = {
	name: "admin-duplicates",
	path: "duplicates",
	label: "nav.duplicates",
	icon: "filter",
	component: () => import("./DuplicatesPage-BwWS-YKC.js")
}, d2 = {
	name: "admin-plugins",
	path: "plugins",
	label: "nav.plugins",
	icon: "settings",
	component: () => import("./PluginsPage-DG7ZmU7g.js")
}, f2 = {
	name: "admin-tasks",
	path: "tasks",
	label: "nav.tasks",
	icon: "refresh",
	component: () => import("./TasksPage-BguMFnel.js")
}, p2 = {
	name: "admin-transcoding",
	path: "transcoding",
	label: "nav.transcoding",
	icon: "play",
	component: () => import("./TranscodingSettingsPage-veHzAh-g.js")
}, m2 = {
	name: "admin-settings",
	path: "settings",
	label: "nav.settings",
	icon: "settings",
	component: () => import("./SettingsPage-BMpGgqUI.js")
}, h2 = {
	name: "admin-hub-dashboard",
	path: "dashboard",
	label: "nav.dashboard",
	icon: "speed",
	component: () => import("./HubDashboardPage-DMy6x6hd.js")
}, g2 = {
	name: "admin-metrics",
	path: "metrics",
	label: "nav.serverTraffic",
	icon: "speed",
	component: () => import("./MetricsPage-C8x5EwWf.js").then((e) => e.t)
}, _2 = {
	name: "admin-audit-logs",
	path: "audit-logs",
	label: "nav.auditLogs",
	icon: "eye",
	component: () => import("./AuditLogsPage-BJDUKoci.js")
}, e4 = {
	name: "admin-requests",
	path: "requests",
	label: "nav.requestQueue",
	icon: "list",
	component: () => import("./RequestsPage-aBDTgsf7.js")
}, t4 = [
	fy,
	g2,
	py,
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
	p2,
	f2,
	m2,
	h2,
	_2,
	e4
], n4 = null, r4 = null;
function i4(e, t) {
	return (t ? pc(t) : r4 ??= pc())(e);
}
function a4(e, t) {
	if (!e) return null;
	n4 ??= Object.fromEntries(t4.map((e) => [e.name, e.label]));
	let n = n4[e];
	return n === void 0 ? null : i4(n, t);
}
var o4 = [
	py,
	my,
	m2
], s4 = [
	fy,
	g2,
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
	p2,
	f2
], c4 = [
	h2,
	g2,
	_2,
	e4
], l4 = [
	fy,
	g2,
	py,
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
	p2,
	f2,
	m2
], u4 = [
	h2,
	g2,
	...o4,
	_2,
	e4
];
function d4(e = "/app", t = l4, n) {
	(function(e) {
		_0 = e;
	})((e) => a4(e, n));
	let r = `${e}/admin`, i = t.map((e) => ({
		...e,
		label: i4(e.label, n)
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
		component: () => import("./AdminLayout-uYq4puyt.js"),
		props: {
			base: e,
			pages: i
		},
		children: a
	}];
}
function f4(e = "/app", t) {
	return d4(e, l4, t);
}
function p4(e = "/app", t) {
	return d4(e, u4, t);
}
function m4(e = "/app", t = l4, n) {
	let r = `${e}/admin`;
	return [{
		id: "admin",
		label: i4("nav.admin", n),
		icon: "settings",
		children: t.map((e) => ({
			id: e.name,
			label: i4(e.label, n),
			icon: e.icon,
			to: `${r}/${e.path}`
		}))
	}];
}
// src/components/ProfileImageSettings.vue?vue&type=script&setup=true&lang.ts
var h4 = { class: "pis" }, g4 = { class: "pis__group" }, _4 = { class: "pis__avatar-wrap" }, e3 = { class: "pis__avatar" }, t3 = ["src"], n3 = {
	key: 1,
	class: "pis__avatar-initials",
	"aria-hidden": "true"
}, r3 = {
	key: 0,
	class: "pis__pending"
}, i3 = { class: "pis__pending-name" }, a3 = { class: "pis__pending-size" }, o3 = { class: "pis__actions" }, s3 = 5242880, c3 = /*#__PURE__*/ G(/* @__PURE__ */ m({
	__name: "ProfileImageSettings",
	setup(e) {
		let { imgSrc: t } = ir(), n = [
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
			t && (n.includes(t.type) ? t.size > s3 ? (i.error(s("profiles.avatarTooLarge")), x()) : (y(), m.value = t, h.value = URL.createObjectURL(t)) : (i.error(s("profiles.avatarInvalidType")), x()));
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
					i.error(_f(e, s("profiles.avatarUploadFailed"), o?.locale));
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
					i.error(_f(e, s("profiles.avatarRemoveFailed"), o?.locale));
				} finally {
					v.value = !1;
				}
			}
		}
		let j = a(() => _.value || v.value);
		return (e, n) => (T(), l("div", h4, [u("section", g4, [
			n[2] ||= u("h3", { class: "pis__title" }, "Profile Image", -1),
			u("div", _4, [u("div", e3, [w.value ? (T(), l("img", {
				key: 0,
				src: P(t)(w.value),
				alt: "Your profile image",
				class: "pis__avatar-img"
			}, null, 8, t3)) : (T(), l("span", n3, M(E.value), 1))]), m.value ? (T(), l("div", r3, [u("p", i3, M(m.value.name), 1), u("p", a3, M((m.value.size / 1024).toFixed(1)) + " KB", 1)])) : c("", !0)]),
			u("input", {
				ref_key: "fileInput",
				ref: p,
				type: "file",
				accept: "image/png,image/jpeg,image/webp",
				class: "pis__file-input",
				onChange: b
			}, null, 544),
			u("div", o3, [f(X, {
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
function l3(e, t) {
	let n = ep(), r = !1, i = e.currentRoute.value.name, a = e.currentRoute.value.path, o = () => {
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
var u3 = /* @__PURE__ */ e({
	S506_FINALPOS_TOKEN: () => d3,
	useResumeReporter: () => _3
}), d3 = "S506FINALPOSX9P4", f3 = "phlix.deviceId", p3 = 15e3;
function m3(e) {
	return e instanceof pr && (e.status === 401 || e.status === 404);
}
function h3(e, t) {
	if (typeof window > "u" || typeof navigator > "u" || typeof navigator.sendBeacon != "function" || ai(fi()) !== "cookie" || typeof e.resolveUrl != "function") return null;
	try {
		let n = e.resolveUrl(t);
		return new URL(n, window.location.href).origin === window.location.origin ? n : null;
	} catch {
		return null;
	}
}
function g3() {
	if (typeof localStorage > "u") return "web";
	try {
		let e = localStorage.getItem(f3);
		return e || (e = typeof crypto < "u" && typeof crypto.randomUUID == "function" ? crypto.randomUUID() : `web-${Date.now()}-${Math.random().toString(36).slice(2)}`, localStorage.setItem(f3, e)), e;
	} catch {
		return "web";
	}
}
function _3() {
	let e = gp(), t = Y(), n = g3(), r = null, i = 0, a = !1, o = null;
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
		if (!(a || !n && l - i < p3)) {
			a = !0;
			try {
				let n = await s();
				if (!n) return;
				await t.client.post(`/api/v1/sessions/${encodeURIComponent(n)}/progress`, {
					media_item_id: c.id,
					position_ticks: Math.floor(e.position * mp),
					duration_ticks: Math.floor(e.duration * mp),
					is_paused: !e.playing
				}), i = l;
			} catch (e) {
				m3(e) && (r = null);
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
			position_ticks: Math.floor(i.position * mp),
			duration_ticks: Math.floor(i.duration * mp),
			is_paused: !i.playing
		}, c = h3(t.client, a);
		if (c !== null) try {
			if (navigator.sendBeacon(c, new Blob([JSON.stringify(s)], { type: "application/json" }))) return;
		} catch {}
		try {
			await t.client.post(a, s);
		} catch (e) {
			m3(e) && (r = null);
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
				m3(e) && (r = null);
			}
		},
		reportFinal: l
	};
}
// src/index.ts
var e6 = p(() => import("./MediaDetail-Bfaxd2d1.js").then((e) => e.n)), t6 = p(() => import("./MetadataMatchModal-DBwwnxuN.js").then((e) => e.n)), n6 = p(() => import("./FilterBar-9IgoKSEC.js").then((e) => e.n)), r6 = p(() => import("./LibraryScanPage-CTkPcClC.js")), i6 = p(() => import("./MyServersPage-CYW3KXUn.js")), a6 = p(() => import("./ServerDetailPage-BmDbNiFY.js")), o6 = p(() => import("./FederationPage-Dcpb03DE.js")), s6 = p(() => import("./FederationSharesPage-BGNN1AlX.js")), c6 = p(() => import("./ManageSharesPage-BmdeYBOo.js")), l6 = p(() => import("./SharedWithMePage-Bq02dCRF.js")), u6 = p(() => import("./RequestsPage-BT4d31W7.js")), d6 = p(() => import("./InviteLinksPage-Ci-aLTCp.js")), f6 = p(() => import("./AcceptInvitePage-BOcymFJP.js")), p6 = p(() => import("./SearchPage-DBThZNuL.js")), m6 = p(() => import("./SecuritySettingsPage-CXlhFxYA.js").then((e) => e.n)), h6 = p(() => import("./DeviceSessionsPage-By8PfhS3.js").then((e) => e.n)), g6 = p(() => import("./MusicAlbumPage-Dvn1F0dx.js")), _6 = p(() => import("./MusicArtistsPage-CRP2gFG1.js")), eb = p(() => import("./MusicArtistPage-DeWwzt0K.js")), tb = p(() => import("./MusicTracksPage-S40iOCCC.js")), nb = p(() => import("./MusicPlayerPage-B-NY5P6z.js")), rb = p(() => import("./BooksPage-B5sG4vtr.js")), ib = p(() => import("./BookDetailPage-d__4oGFP.js")), ab = p(() => import("./BookReaderPage-CusdFkH5.js")), ob = p(() => import("./AudiobooksPage-CkIo1G32.js")), sb = p(() => import("./AudiobookDetailPage-Dd_H_7qk.js")), cb = p(() => import("./AudiobookPlayerPage-C4jS5GG6.js")), lb = p(() => import("./PhotoAlbumsPage-DoQzGDmV.js")), ub = p(() => import("./PhotoAlbumPage-D4CjulqW.js")), db = p(() => import("./PhotoViewPage-DnwVvUUO.js")), fb = p(() => import("./PhotoSlideshowPage-BW4vrULJ.js"));
export { er as ACTIVE_PROFILE_KEY, iu as ALL_LOGS, f6 as AcceptInvitePage, cd as AdminBackupApi, ld as AdminCastApi, pd as AdminCollectionsApi, au as AdminDashboardApi, ud as AdminDlnaServerApi, md as AdminHistoryApi, ff as AdminHubDashboardApi, sd as AdminIntegrationsApi, ef as AdminLibrariesApi, fd as AdminLiveTvApi, ru as AdminLogsApi, df as AdminMaintenanceApi, eu as AdminMetadataSourcesApi, cf as AdminPluginsApi, dd as AdminRemoteAccessApi, od as AdminServicesApi, tf as AdminSettingsApi, hd as AdminSyncPlayApi, td as AdminUsersApi, id as AdminWebhooksApi, gi as ApiClient, pr as ApiError, V as AppBackdrop, ah as AppLayout, sb as AudiobookDetailPage, cb as AudiobookPlayerPage, ob as AudiobooksPage, tn as BUILT_IN_THEME_IDS, sl as Badge, ib as BookDetailPage, ab as BookReaderPage, rb as BooksPage, X as Button, rc as CONNECTION_API_BASE_KEY, _s as CONNECTION_CONFIRMED_ORIGIN_KEY, fs as CURRENT_SERVER_ID_KEY, us as CURRENT_SERVER_NAME_KEY, nu as Card, ul as Chip, fl as Combobox, pl as ConfirmDialog, ui as CookieTokenStore, en as DEFAULT_CAPTION_STYLE, _c as DEFAULT_MESSAGES, gt as DEFAULT_PREFERENCES, mu as DEFAULT_THROTTLE_BPS, h6 as DeviceSessionsPage, ei as ERROR_CATALOG_CODES, _i as ERROR_CATALOG_LOADERS, ta as ERROR_MESSAGES, ti as ERROR_TITLES, ls as EmptyState, an as FOCUS_RING_MIN_CONTRAST, de as FOCUS_TRAP_ATTR, o6 as FederationPage, s6 as FederationSharesPage, n6 as FilterBar, ea as GENERIC_ERROR_MESSAGE, dn as HUB_SYNC_PLAY_PORT, ay as HelpPopover, om as HelpText, K as Icon, H as IconButton, tu as Input, d6 as InviteLinksPage, go as Kbd, gd as LIBRARY_TYPES, ci as LOCALE_CODES, ar as LOCALE_LOADERS, r6 as LibraryScanPage, oi as LocalStorageTokenStore, hf as LoginForm, lf as MAINTENANCE_ENDPOINTS, uf as MAINTENANCE_TASK_NAMES, ft as MAX_EXTENDS_DEPTH, rv as MCP_TOKENS_ROUTE_NAME, iv as MCP_TOKENS_ROUTE_PATH, rp as MEDIA_CACHE_TTL_MS, di as MUSIC_PAGE_SIZE, ao as MalformedCastEnvelopeError, c6 as ManageSharesPage, rl as MediaCard, e6 as MediaDetail, al as MediaGrid, hl as MediaHomeRow, ol as MediaRow, ra as Menu, t6 as MetadataMatchModal, na as Modal, g6 as MusicAlbumPage, eb as MusicArtistPage, _6 as MusicArtistsPage, nb as MusicPlayerPage, tb as MusicTracksPage, i6 as MyServersPage, im as NOW_TICK_MS, hr as NetworkError, pe as OVERLAY_CLOSE_ATTR, ov as PLAYER_ROUTE_PATH, of as PLUGIN_SECRET_MASK, dc as PLURAL_CATEGORIES, _u as PROFILE_LAST_ERROR_CODE, du as PROFILE_LAST_ERROR_TEXT, tl as PageHint, _v as PageTransition, p0 as PhlixApp, ub as PhotoAlbumPage, lb as PhotoAlbumsPage, fb as PhotoSlideshowPage, db as PhotoViewPage, c3 as ProfileImageSettings, ou as RATING_LABELS, hu as RATING_MAX, ed as RATING_OPTIONS, su as RATING_RANKS, fu as RATING_WRITE_ORDER, pp as REQUEST_SEARCH_DEBOUNCE_MS, hp as RESUME_MAX_RATIO, _p as RESUME_MIN_SECONDS, rn as RING_GROUND_KEYS, av as ROUTER_BASE_DEFAULT, cy as RatingBadge, u6 as RequestsPage, gv as Reveal, _d as SCAN_JOB_TYPES, nf as SETTINGS_SECRET_MASK, up as SORT_TITLE_ARTICLES, ad as SUBSCRIBABLE_EVENTS, p6 as SearchPage, m6 as SecuritySettingsPage, dl as Select, a6 as ServerDetailPage, l6 as SharedWithMePage, pm as Sheet, gf as SignupForm, ml as Skeleton, cl as Slider, _l as SourcePriorityEditor, is as Spinner, ll as Switch, la as SyncPlayControls, lt as THEME_CACHE_KEY, ge as THEME_TOKEN_ALLOWLIST, lo as THEME_TV_ATTR, nd as THROTTLE_BPS_LEVELS, cu as THROTTLE_BPS_OPTIONS, mi as TMDB_UNCONFIGURED_CODE, gl as Tabs, il as ThumbRating, lr as TimeoutError, __ as ToastHost, rs as Tooltip, dy as UserRatingPicker, rd as WEBHOOK_EVENT_CATEGORIES, gn as activeProfileStorageKey, nn as activeThemeStyle, m4 as adminMenu, oa as applyStoredThemeEarly, ut as applyThemeTokens, d1 as bestCandidate, l3 as bindMediaStoreToRouter, d4 as buildAdminRoutes, p4 as buildHubAdminRoutes, pn as buildHubRelayUrl, mf as buildMediaQuery, pf as buildMediaUrl, f4 as buildServerAdminRoutes, ap as cacheMediaItem, np as clearMediaItemCache, et as clearThemeTokens, ln as closeHubRelayConnection, o4 as commonAdminPages, cp as compareByStrippedTitle, _e as compositedContrastOver, hv as createPhlixApp, pc as createTranslator, fp as debounce, co as deriveAccentVars, ur as errMessage, gr as errorCodeMessage, or as errorCodeTitle, dp as fetchLibraries, em as fetchThemes, ot as focusRingLawViolation, $ as focusable, Q as focusableRegistry, cc as formatPageTitle, ho as fuzzyScore, hi as getApi, ni as getDefaultApiHeaders, sn as getHubRelaySocket, tp as getMediaItemCacheEntry, _t as hasStoredPreferences, c4 as hubAdminPages, ns as installFocusable, tc as isAllowedBase, ht as isAllowedThemeToken, q as isBuiltInThemeId, _r as isErrorCatalogLoaded, fn as isHubRelayCustodyStarved, ip as isMediaItemCacheFresh, dr as isOffline, cr as isPhlixErrorLocaleCode, si as isPhlixLocaleCode, hs as isPlaintextPublic, lc as isPluralTemplate, ps as isPrivateHost, sr as isRegisteredErrorCode, nr as isRewritableImagePath, mt as isSafeThemeTokenValue, li as isTmdbUnconfigured, eo as listAirPlayDevices, ro as listCastDevices, ha as listDlnaRenderers, ca as listRokuDevices, mr as loadErrorCatalog, fr as loadLocaleMessages, po as matchCommand, sv as mcpTokensMenuItem, hc as mergeMessages, ec as normalizeBase, lu as normalizeRatingCode, it as normalizeServerTheme, mn as openHubRelayConnection, nc as originOf, cn as parsePendingCommandFrame, at as parseThemeColor, to as pauseAirPlay, io as pauseCast, ua as pauseDlna, g0 as phlixUiVersion, ga as playAirPlay, oo as playCast, sf as pluginErrorCode, af as pluginValidationErrors, mc as plural, gc as pluralCategory, uc as pluralCount, fc as pluralize, ms as probeServer, gu as ratingDisplayLabel, pu as ratingWriteIndex, st as readCachedTheme, pt as readStoredPreferences, o1 as rectCenter, ri as resetCookieSessionProbe, rr as resolveImageSrc, tr as resolveImageSrcset, fe as resolveOverlayLanding, uu as resolveRatingCode, tt as resolveThemeBase, nt as resolveThemeTokens, ai as resolveTokenStoreMode, cs as safeHref, rt as sanitizeThemeTokens, da as seekCast, fa as seekDlna, el as selectPluralTemplate, no as sendToRoku, s4 as serverAdminPages, oc as setAppName, ii as setDefaultApiHeaders, pi as setDefaultTokenStore, un as setHubRelayCustodyStarveListener, sc as setPageTitle, ts as setSpatialStampsEnabled, ct as setThemeCacheOrigin, lp as sortLibraries, es as spatialStampsEnabled, _a as startAirPlay, ma as startDlna, pa as stopAirPlay, sa as stopCast, so as stopDlna, sp as stripLeadingArticle, uo as takeOverCast, on as themeCacheKey, he as themeCacheScopeFor, ss as useApiBase, Y as useAuthStore, e1 as useCommandPaletteHotkey, fo as useCommandStore, gs as useConnectionStore, U as useFocusTrap, ir as useImageSrc, _o as useLibrariesStore, os as useMediaApiBase, ep as useMediaStore, W as useMessages, rm as useNow, nm as useOnline, ac as usePageTitle, gp as usePlayerStore, a1 as usePreconnect, J as usePreferencesStore, nl as usePrefetch, _n as useProfileStore, _3 as useResumeReporter, am as useResumeSync, ds as useServerStore, rf as useSettingsPrefsStore, g1 as useSpatialNav, aa as useTheme, tm as useThemesStore, Z as useToastStore, op as useUserItemDataStore, ic as withScheme, dt as writeCachedTheme };

//# sourceMappingURL=phlix-ui.js.map