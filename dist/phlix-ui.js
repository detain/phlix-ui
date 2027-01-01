import { t as e } from "./rolldown-runtime-BMBA7GOT.js";
import { Fragment as t, Teleport as n, Transition as r, TransitionGroup as i, computed as a, createApp as o, createBlock as s, createCommentVNode as c, createElementBlock as l, createElementVNode as u, createTextVNode as d, createVNode as f, defineAsyncComponent as p, defineComponent as m, getCurrentScope as h, inject as g, mergeModels as _, mergeProps as v, nextTick as y, normalizeClass as b, normalizeStyle as x, onBeforeUnmount as S, onMounted as C, onScopeDispose as w, openBlock as T, provide as E, readonly as D, ref as O, renderList as k, renderSlot as A, resolveDynamicComponent as j, shallowRef as ee, toDisplayString as M, toValue as N, unref as P, useId as F, useModel as I, watch as L, withCtx as R, withDirectives as z, withModifiers as te } from "vue";
import { createPinia as ne } from "pinia";
import { RouterLink as B, RouterView as re, createRouter as ie, createWebHistory as ae, routerKey as oe, useRoute as se, useRouter as ce } from "vue-router";
import { i as V } from "./safeRedirect-Qjppurba.js";
import { t as H } from "./IconButton-MY9-2Fnv.js";
import { i as le, l as ue, n as de, o as fe, r as pe, s as U } from "./useFocusTrap-Ckdbygze.js";
import { n as W, t as me } from "./useMessages-CcIAZYvI.js";
import { n as G, t as K } from "./Icon-CkPyiVbe.js";
import { A as q, B as he, C as ge, D as _e, E as et, F as tt, I as nt, L as rt, M as it, N as at, O as ot, P as st, R as ct, S as lt, T as ut, _ as dt, a as J, b as ft, i as pt, j as mt, k as ht, n as gt, r as _t, t as en, v as tn, w as nn, x as rn, y as an, z as on } from "./usePreferencesStore-BFGGFj-4.js";
import { a as sn, c as cn, i as ln, l as un, n as dn, o as fn, r as pn, s as mn, t as hn } from "./useSyncPlayStore-BYMCZmeW.js";
import { t as Y } from "./useAuthStore-L8MWtMsa.js";
import { n as gn, r as _n, t as er } from "./useProfileStore-kmZxMb9R.js";
import { i as tr, n as nr, r as rr, t as ir } from "./useImageSrc-CaP_4WBe.js";
import { A as ar, C as or, D as sr, E as cr, F as lr, I as ur, L as dr, M as fr, N as pr, O as mr, P as hr, S as gr, T as _r, _ as ei, b as ti, c as ni, d as ri, f as ii, g as ai, h as oi, j as si, k as ci, l as li, m as ui, n as di, p as fi, r as pi, s as mi, t as hi, v as gi, x as _i, y as ea } from "./client-CV4M6f86.js";
import { t as ta } from "./Modal-BrG1waNt.js";
import { t as X } from "./Button-D2q2A-Hr.js";
import { t as na } from "./Menu-DYqe7Wo8.js";
import { t as ra } from "./NetworkHealthIndicator-CO2IhKJJ.js";
import { t as Z } from "./useToastStore-C-q9iRWV.js";
import { C as ia, S as aa, _ as oa, a as sa, b as ca, c as la, d as ua, f as da, g as fa, h as pa, i as ma, l as ha, m as ga, n as _a, o as eo, p as to, r as no, s as ro, t as io, u as ao, v as oo, w as so, x as co, y as lo } from "./cast-BAw5pb5j.js";
import { a as uo, i as fo, n as po, r as mo, t as ho } from "./Kbd-DG61sq9i.js";
import { t as go } from "./useLibrariesStore-BA_uHP3x.js";
import { a as _o, i as es, n as Q, r as ts, t as $ } from "./focusable-ZipMrs2x.js";
import { t as ns } from "./Tooltip-uv16aRZb.js";
import { t as rs } from "./Spinner-__rUFi3w.js";
import { a as is } from "./shortcuts-CC4wpQJF.js";
import { n as as, t as os } from "./useApiBase-BXD5Hbq6.js";
import { t as ss } from "./safeHref-DBJvnC9v.js";
import { t as cs } from "./EmptyState-CWbF6ybR.js";
import { n as ls, r as us, t as ds } from "./useServerStore-XMDpISqo.js";
import { a as fs, c as ps, i as ms, l as hs, n as gs, o as _s, r as ec, s as tc, t as nc, u as rc } from "./useConnectionStore-Bp5S0PX_.js";
import { i as ic, n as ac, r as oc, t as sc } from "./usePageTitle-B0s_b3Ed.js";
import { a as cc, c as lc, i as uc, l as dc, n as fc, o as pc, r as mc, s as hc, t as gc, u as _c } from "./messages-BbPq1LZ-.js";
import { t as el } from "./PageHint-9JqyR3Tn.js";
import { o as tl, t as nl } from "./MediaCard-DLqVPMjy.js";
import { t as rl } from "./ThumbRating-CQwdZhcf.js";
import { t as il } from "./MediaGrid-D_k5C_iQ.js";
import { t as al } from "./MediaRow-wOzcOdF4.js";
import { t as ol } from "./Badge-D8IkWnLr.js";
import { t as sl } from "./Slider-BA6AddqP.js";
import { t as cl } from "./Switch-RTIBUGAG.js";
import { t as ll } from "./Chip-UqAAibkC.js";
import { t as ul } from "./Select-CvEjXLO_.js";
import { t as dl } from "./Combobox-CkYu_rBE.js";
import { t as fl } from "./ConfirmDialog-Lc-fd7rX.js";
import { t as pl } from "./Skeleton-C0xAhLqP.js";
import { t as ml } from "./HomeRow-y07DvkAR.js";
import { t as hl } from "./Tabs-6NGZDQpF.js";
import { n as gl, t as _l } from "./metadata-sources-CktDxMKy.js";
import { t as eu } from "./Input-BHyVgND6.js";
import { t as tu } from "./Card-BtgoThuz.js";
import { n as nu, t as ru } from "./logs-DI1camO5.js";
import { t as iu } from "./dashboard-DyyN7qcA.js";
import { a as au, c as ou, d as su, f as cu, h as lu, i as uu, l as du, m as fu, n as pu, o as mu, p as hu, r as gu, s as _u, t as ed, u as td } from "./users-kZtnIm74.js";
import { i as nd, n as rd, r as id } from "./webhooks-Dtod-tiP.js";
import { t as ad } from "./services-C958-NQP.js";
import { t as od } from "./integrations-Btdsz3bM.js";
import { t as sd } from "./backup-BqNZuORb.js";
import { t as cd } from "./cast-DV81iL0R.js";
import { t as ld } from "./dlnaServer-Czvg_-yY.js";
import { t as ud } from "./remoteAccess-Cj5ADAcV.js";
import { t as dd } from "./liveTv-BjS8el7C.js";
import { t as fd } from "./collections-CBp7DCDg.js";
import { t as pd } from "./history-DlLqRrfq.js";
import { t as md } from "./syncPlay-2EQHy7YP.js";
import { n as hd, r as gd, t as _d } from "./libraries-4_nW7Z8V.js";
import { n as ef, r as tf, t as nf } from "./useSettingsPrefs-BOWRTWqQ.js";
import { i as rf, n as af, r as of, t as sf } from "./plugins-gB0mVVaj.js";
import { n as cf, r as lf, t as uf } from "./maintenance-Dmqiz09r.js";
import { t as df } from "./hubDashboard-DV0aheYg.js";
import { n as ff, t as pf } from "./media-query-BSZV7EI8.js";
import { t as mf } from "./LoginForm-BpGNuNvn.js";
import { t as hf } from "./SignupForm-DWWf9RJe.js";
import { r as gf } from "./wireErrors-Cm6rYI1z.js";
import { t as _f } from "./useMediaStore-CPGAorl4.js";
import { a as ep, i as tp, n as np, o as rp, r as ip, t as ap } from "./useUserItemDataStore-DkkxQIzJ.js";
import { a as op, i as sp, n as cp, r as lp, t as up } from "./libraries-CvkNmEh6.js";
import { n as dp, t as fp } from "./debounce-Cz3OzTuk.js";
import { a as pp, i as mp, n as hp, r as gp } from "./usePlayerStore-BDgKNGi9.js";
import { n as _p, t as em } from "./useThemesStore-CX-WFSPS.js";
import { t as tm } from "./useOnline-BNl9otos.js";
import { n as nm, t as rm } from "./useNow-rr-491h2.js";
import { t as im } from "./useResumeSync-CzEbJXPe.js";
import { t as am } from "./HelpText-8bUh1rWb.js";
import { t as om } from "./useAnchoredPlacement-BQatBxmG.js";
// src/components/ui/Sheet.vue?vue&type=script&setup=true&lang.ts
var sm = ["aria-labelledby"], cm = {
	key: 0,
	class: "phlix-sheet__header"
}, lm = ["id"], um = { class: "phlix-sheet__body" }, dm = {
	key: 1,
	class: "phlix-sheet__footer"
}, fm = /*#__PURE__*/ G(/* @__PURE__ */ m({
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
				e.title || !e.hideClose ? (T(), l("header", cm, [e.title ? (T(), l("h2", {
					key: 0,
					id: P(h),
					class: "phlix-sheet__title"
				}, M(e.title), 9, lm)) : c("", !0), e.hideClose ? c("", !0) : (T(), s(H, v({
					key: 1,
					name: "x",
					label: P(i)("common.close"),
					size: "sm"
				}, { [P(pe)]: "" }, { onClick: g }), null, 16, ["label"]))])) : c("", !0),
				u("div", um, [A(t.$slots, "default", {}, void 0, !0)]),
				t.$slots.footer ? (T(), l("footer", dm, [A(t.$slots, "footer", {}, void 0, !0)])) : c("", !0)
			], 8, sm)], 34)) : c("", !0)]),
			_: 3
		}, 8, ["name"])]));
	}
}), [["__scopeId", "data-v-dfaa54e2"]]);
// src/composables/useHeaderHideOnScroll.ts
function pm(e) {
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
var mm = { class: "shell" }, hm = {
	class: "shell__skip",
	href: "#main"
}, gm = { class: "shell__inner" }, _m = { class: "shell__brand" }, eh = ["aria-label"], th = { class: "shell__actions" }, nh = {
	id: "main",
	tabindex: "-1",
	class: "shell__main"
}, rh = {
	key: 0,
	class: "shell__footer"
}, ih = /*#__PURE__*/ G(/* @__PURE__ */ m({
	__name: "AppLayout",
	setup(e) {
		let t = J(), n = O(!1), r = O(null), { t: i } = W(), { isHidden: a } = pm(r);
		return (e, o) => (T(), l("div", mm, [
			u("a", hm, M(P(i)("shell.skipToContent")), 1),
			f(V, { enabled: P(t).atmosphere }, null, 8, ["enabled"]),
			u("header", {
				ref_key: "barRef",
				ref: r,
				class: b(["shell__bar", { "is-hidden": P(a) }])
			}, [u("div", gm, [
				u("div", _m, [A(e.$slots, "logo", {}, () => [o[3] ||= u("span", { class: "shell__wordmark" }, [d("Phlix"), u("span", { class: "shell__dot" }, ".")], -1)], !0)]),
				u("nav", {
					class: "shell__nav",
					"aria-label": P(i)("shell.primaryNav")
				}, [A(e.$slots, "nav", {}, void 0, !0)], 8, eh),
				o[4] ||= u("span", { class: "shell__spacer" }, null, -1),
				u("div", th, [A(e.$slots, "actions", {}, void 0, !0)]),
				e.$slots.nav ? (T(), s(H, {
					key: 0,
					class: "shell__hamburger",
					name: "menu",
					label: P(i)("shell.openMenu"),
					variant: "ghost",
					onClick: o[0] ||= (e) => n.value = !0
				}, null, 8, ["label"])) : c("", !0)
			])], 2),
			u("main", nh, [A(e.$slots, "default", {}, void 0, !0)]),
			e.$slots.footer ? (T(), l("footer", rh, [A(e.$slots, "footer", {}, void 0, !0)])) : c("", !0),
			f(fm, {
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
}), [["__scopeId", "data-v-d852cbda"]]), ah = {
	key: 0,
	class: "custody-starve",
	role: "status",
	"aria-live": "polite"
}, oh = { class: "custody-starve__copy" }, sh = /*#__PURE__*/ G(/* @__PURE__ */ m({
	__name: "CustodyStarveBanner",
	setup(e) {
		let t = hn(), { t: n } = W(), r = a(() => t.syncPlayCustodyStarved || t.hubRelayCustodyStarved), i = O(!1);
		L(r, (e, t) => {
			e && !t && (i.value = !1);
		});
		let o = a(() => r.value && !i.value);
		return (e, t) => o.value ? (T(), l("div", ah, [
			f(K, {
				name: "alert",
				class: "custody-starve__icon"
			}),
			u("span", oh, M(P(n)("shell.custodyStarveBanner")), 1),
			u("button", {
				type: "button",
				class: "custody-starve__dismiss",
				onClick: t[0] ||= (e) => i.value = !0
			}, M(P(n)("common.dismiss")), 1)
		])) : c("", !0);
	}
}), [["__scopeId", "data-v-78f27d2e"]]), ch = ["aria-label", "title"], lh = /*#__PURE__*/ G(/* @__PURE__ */ m({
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
		}, [f(K, { name: m.value }, null, 8, ["name"])], 8, ch));
	}
}), [["__scopeId", "data-v-bfefba1b"]]);
function uh(e) {
	return e?.features?.profiles ?? e?.app !== "hub";
}
// src/app/shellPaths.ts
function dh(e) {
	return e?.routerBase ?? "/app";
}
// src/app/UserMenu.vue?vue&type=script&setup=true&lang.ts
var fh = ["aria-label", "aria-expanded"], ph = {
	key: 0,
	class: "usermenu__avatar"
}, mh = ["src", "alt"], hh = ["data-initials"], gh = ["aria-label"], _h = { class: "usermenu__head" }, eg = { class: "usermenu__avatar usermenu__avatar--lg" }, tg = ["src", "alt"], ng = ["data-initials"], rg = { class: "usermenu__name" }, ig = /*#__PURE__*/ G(/* @__PURE__ */ m({
	__name: "UserMenu",
	setup(e) {
		let n = Y(), r = _n(), i = ce(), o = g("phlixConfig", null), p = a(() => dh(o)), m = a(() => uh(o)), { t: h } = W(), { imgSrc: _ } = ir(), v = O(!1), y = O(null), b = O(null), x = a(() => n.user?.username || n.user?.name || n.user?.email || h("shell.account")), C = O(!1);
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
		}, [P(n).isLoggedIn ? (T(), l("span", ph, [P(n).user?.avatar_url && !C.value ? (T(), l("img", {
			key: 0,
			src: P(_)(P(n).user.avatar_url),
			alt: x.value,
			class: "usermenu__avatar-img",
			onError: r[0] ||= (e) => C.value = !0
		}, null, 40, mh)) : (T(), l("span", {
			key: 1,
			class: "usermenu__avatar-initials",
			"data-initials": w(x.value),
			"aria-hidden": "true"
		}, null, 8, hh))])) : (T(), s(K, {
			key: 1,
			name: "user"
		}))], 8, fh), v.value ? (T(), l("div", {
			key: 0,
			ref_key: "panelEl",
			ref: b,
			class: "usermenu__panel",
			role: "menu",
			"aria-label": P(h)("shell.account"),
			tabindex: "-1",
			onKeydown: R
		}, [P(n).isLoggedIn ? (T(), l(t, { key: 0 }, [
			u("div", _h, [u("span", eg, [P(n).user?.avatar_url && !C.value ? (T(), l("img", {
				key: 0,
				src: P(_)(P(n).user.avatar_url),
				alt: x.value,
				class: "usermenu__avatar-img",
				onError: r[2] ||= (e) => C.value = !0
			}, null, 40, tg)) : (T(), l("span", {
				key: 1,
				class: "usermenu__avatar-initials",
				"data-initials": w(x.value),
				"aria-hidden": "true"
			}, null, 8, ng))]), u("span", rg, M(x.value), 1)]),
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
		}, [f(K, { name: "user" }), d(" " + M(P(h)("shell.signIn")), 1)]))], 40, gh)) : c("", !0)], 512));
	}
}), [["__scopeId", "data-v-a7848e73"]]), ag = { class: "pin-prompt__hint" }, og = {
	class: "pin-prompt__label",
	for: "pin-prompt-field"
}, sg = [
	"disabled",
	"aria-describedby",
	"aria-invalid",
	"value"
], cg = ["id"], lg = { class: "pin-prompt__actions" }, ug = /*#__PURE__*/ G(/* @__PURE__ */ m({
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
		return (t, n) => (T(), s(ta, {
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
				u("p", ag, M(P(o)("profiles.pinHint", { name: e.profileName })), 1),
				u("label", og, M(P(o)("profiles.pinLabel")), 1),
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
				}, null, 40, sg),
				h.value ? (T(), l("p", {
					key: 0,
					id: _.value,
					class: "pin-prompt__error",
					"data-testid": "pin-prompt-error",
					role: "alert",
					"aria-live": "assertive"
				}, M(h.value), 9, cg)) : c("", !0),
				u("div", lg, [f(X, {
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
}), [["__scopeId", "data-v-8e5e15e2"]]), dg = ["aria-label"], fg = { class: "whos__inner" }, pg = { class: "whos__title" }, mg = {
	key: 0,
	class: "whos__states",
	"data-testid": "whos-loading",
	"aria-live": "polite"
}, hg = { class: "whos__state-text" }, gg = {
	key: 1,
	class: "whos__states",
	"data-testid": "whos-error",
	role: "alert"
}, _g = { class: "whos__state-text" }, e_ = {
	key: 2,
	class: "whos__grid"
}, t_ = [
	"disabled",
	"data-testid",
	"onClick"
], n_ = {
	class: "whos__avatar",
	"aria-hidden": "true"
}, r_ = ["src"], i_ = {
	key: 1,
	class: "whos__avatar-initials"
}, a_ = { class: "whos__name" }, o_ = {
	key: 0,
	class: "whos__active-badge"
}, s_ = {
	key: 3,
	class: "whos__inline-error",
	role: "alert"
}, c_ = /*#__PURE__*/ G(/* @__PURE__ */ m({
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
		}, [u("div", fg, [
			u("h1", pg, M(P(o)("profiles.whoIsWatching")), 1),
			m.value ? (T(), l("div", mg, [r[3] ||= u("span", {
				class: "whos__spinner",
				"aria-hidden": "true"
			}, null, -1), u("p", hg, M(P(o)("profiles.loading")), 1)])) : h.value ? (T(), l("div", gg, [
				u("p", _g, M(d.value), 1),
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
			])) : (T(), l("ul", e_, [(T(!0), l(t, null, k(P(n).profiles, (e) => (T(), l("li", {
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
				u("span", n_, [e.avatar_url ? (T(), l("img", {
					key: 0,
					src: P(p)(e.avatar_url),
					alt: "",
					class: "whos__avatar-img"
				}, null, 8, r_)) : (T(), l("span", i_, M(S(e.name)), 1))]),
				u("span", a_, M(e.name), 1),
				e.is_active ? (T(), l("span", o_, M(P(o)("profiles.active")), 1)) : c("", !0)
			], 10, t_)]))), 128))])),
			P(n).error && P(n).loaded ? (T(), l("p", s_, M(d.value), 1)) : c("", !0),
			f(ug, {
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
		])], 8, dg));
	}
}), [["__scopeId", "data-v-9d3b6003"]]), l_ = ["aria-label"], u_ = [
	"role",
	"onPointerenter",
	"onPointerleave",
	"onFocusin",
	"onFocusout"
], d_ = { class: "phlix-toast__content" }, f_ = {
	key: 0,
	class: "phlix-toast__title"
}, p_ = { class: "phlix-toast__message" }, m_ = ["onClick"], h_ = 0, g_ = /*#__PURE__*/ G(/* @__PURE__ */ m({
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
			h_++;
		}), S(() => {
			h_--;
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
				u("div", d_, [e.title ? (T(), l("p", f_, M(e.title), 1)) : c("", !0), u("p", p_, M(e.message), 1)]),
				e.action ? (T(), l("button", {
					key: 0,
					type: "button",
					class: "phlix-toast__action",
					onClick: (t) => {
						e.action.onClick(), P(a).dismiss(e.id);
					}
				}, M(e.action.label), 9, m_)) : c("", !0),
				f(H, {
					name: "x",
					label: P(r)("common.dismiss"),
					size: "sm",
					class: "phlix-toast__close",
					onClick: (t) => P(a).dismiss(e.id)
				}, null, 8, ["label", "onClick"])
			], 42, u_))), 128))]),
			_: 1
		})], 10, l_)]));
	}
}), [["__scopeId", "data-v-835da51e"]]);
// src/composables/useCommandPaletteHotkey.ts
function __() {
	let e = uo(), t = (t) => {
		!t.metaKey && !t.ctrlKey || t.altKey || t.key !== "k" && t.key !== "K" || (t.preventDefault(), e.togglePalette());
	};
	typeof document < "u" && typeof document.addEventListener == "function" && (document.addEventListener("keydown", t), w(() => document.removeEventListener("keydown", t)));
}
// src/composables/usePreconnect.ts
function e1(e, t) {
	let n = (e ?? "").trim(), r;
	if (!n) return null;
	try {
		r = t ? new URL(n, t) : new URL(n);
	} catch {
		return null;
	}
	return r.protocol === "http:" || r.protocol === "https:" ? r.origin : null;
}
function t1(e) {
	let t = e1(e.documentOrigin) ?? void 0, n = (e.imageOrigin ?? "").trim() || (e.apiBase ?? "").trim();
	if (!n) return null;
	let r = e1(n, t);
	return !r || t && r === t ? null : r;
}
function n1(e, t) {
	let n = document.head.querySelectorAll(`link[rel~="${e}"]`);
	for (let e of Array.from(n)) if (e1(e.href) === t) return !0;
	return !1;
}
function r1(e, t, n, r) {
	if (n1(e, t)) return;
	let i = document.createElement("link");
	i.rel = e, i.href = t, n && (i.crossOrigin = "anonymous"), document.head.appendChild(i), r.push(i);
}
function i1(e, t = {}) {
	if (typeof document > "u" || typeof window > "u") return;
	let n = e1(window.location?.origin), r = Array.isArray(e) ? e : e == null ? [] : [e], i = [], a = /* @__PURE__ */ new Set();
	for (let e of r) {
		let r = e1(e);
		r && (n && r === n || a.has(r) || (a.add(r), r1("preconnect", r, t.crossOrigin === !0, i), r1("dns-prefetch", r, !1, i)));
	}
	i.length && w(() => {
		for (let e of i) e.remove();
		i.length = 0;
	});
}
// src/composables/spatial-nav.ts
function a1(e) {
	return {
		x: (e.left + e.right) / 2,
		y: (e.top + e.bottom) / 2
	};
}
var o1 = .5, s1 = 2, c1 = 1e6;
function l1(e, t, n, r) {
	return e < r && n < t;
}
function u1(e, t, n) {
	let r = a1(e), i = null, a = 1e400;
	for (let o of n) {
		let n = a1(o.rect), s, c, l;
		switch (t) {
			case "right":
				if (n.x <= r.x + o1) continue;
				s = n.x - r.x, c = Math.abs(n.y - r.y), l = l1(e.top, e.bottom, o.rect.top, o.rect.bottom);
				break;
			case "left":
				if (n.x >= r.x - o1) continue;
				s = r.x - n.x, c = Math.abs(n.y - r.y), l = l1(e.top, e.bottom, o.rect.top, o.rect.bottom);
				break;
			case "down":
				if (n.y <= r.y + o1) continue;
				s = n.y - r.y, c = Math.abs(n.x - r.x), l = l1(e.left, e.right, o.rect.left, o.rect.right);
				break;
			case "up":
				if (n.y >= r.y - o1) continue;
				s = r.y - n.y, c = Math.abs(n.x - r.x), l = l1(e.left, e.right, o.rect.left, o.rect.right);
		}
		let u = s + s1 * c;
		l && (u -= c1), (u < a || u === a && (i === null || o.id < i.id)) && (a = u, i = o);
	}
	return i;
}
// src/composables/useSpatialNav.ts
var d1 = {
	up: ["ArrowUp"],
	down: ["ArrowDown"],
	left: ["ArrowLeft"],
	right: ["ArrowRight"]
};
function f1(e) {
	return {
		left: e.left,
		top: e.top,
		right: e.right,
		bottom: e.bottom
	};
}
function p1(e) {
	return e.width <= 0 && e.height <= 0;
}
function m1() {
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
function h1(e = {}) {
	let t = {
		...d1,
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
			if (p1(a)) continue;
			let o = String(n++);
			e.push({
				id: o,
				rect: f1(a)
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
			if (p1(t)) continue;
			let o = String(a++);
			n.push({
				id: o,
				rect: f1(t)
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
			if (!p1(e)) return f1(e);
		}
		if (t && Q.has(t)) {
			let e = i(t);
			if (!p1(e)) return f1(e);
		}
		if (t && t !== document.body && t !== document.documentElement) {
			let e = i(t);
			if (!p1(e) && function(e) {
				return typeof window > "u" ? !1 : e.left < window.innerWidth && e.right > 0 && e.top < window.innerHeight && e.bottom > 0;
			}(f1(e))) return f1(e);
		}
		return null;
	}
	function l(t, n = null) {
		let { candidates: r, byId: i } = n ? s(n) : o();
		if (r.length === 0) return e.onEdge?.(t), !1;
		let a = c(n);
		if (!a) return e.onEdge?.(t), !1;
		let l = typeof document < "u" ? document.activeElement : null, u = u1(a, t, l ? r.filter((e) => i.get(e.id) !== l) : r);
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
		if (!N(e.enabled ?? !1) || t.defaultPrevented || t.ctrlKey || t.metaKey || t.altKey || is(t.target)) return;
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
			m1()[0]?.focus();
		},
		layerDepth: () => ue.depth(),
		clearLayerFocus: () => ue.clear(),
		registry: Q
	};
}
var g1 = /^[A-Za-z][A-Za-z0-9_-]*$/;
function _1(e) {
	let t = e.tagName.toLowerCase(), n = e.parentElement;
	if (!n) return t;
	let r = 0, i = 0;
	for (let t of n.children) t.tagName === e.tagName && (r += 1, t === e && (i = r));
	return r > 1 ? `${t}:nth-of-type(${i})` : t;
}
function e0() {
	if (typeof document > "u") return null;
	let e = document.activeElement;
	if (!(e instanceof HTMLElement) || e === document.body || e === document.documentElement) return null;
	if (e.id && g1.test(e.id)) return `#${e.id}`;
	let t = [], n = e;
	for (; n && n !== document.body;) {
		if (t.unshift(_1(n)), n.id && g1.test(n.id)) return "#" + n.id + (t.length > 1 ? " > " + t.slice(1).join(" > ") : "");
		n = n.parentElement;
	}
	return t.length > 0 ? t.join(" > ") : null;
}
function t0(e) {
	if (typeof document > "u") return !1;
	let t;
	try {
		t = document.querySelector(e);
	} catch {
		return !1;
	}
	if (!t) return !1;
	t.focus();
	let n = t;
	return typeof n.scrollIntoViewIfNeeded == "function" ? n.scrollIntoViewIfNeeded(!0) : typeof t.scrollIntoView == "function" && t.scrollIntoView({
		block: "nearest",
		inline: "nearest"
	}), !0;
}
// src/utils/commandPaletteChord.ts
var n0 = /Macintosh|Mac OS X|iPhone|iPad|iPod/;
function r0(e) {
	return function(e) {
		let t = e ?? (typeof navigator < "u" ? navigator.userAgent : "");
		return n0.test(t);
	}(e) ? "⌘K" : "Ctrl+K";
}
// src/app/PhlixApp.vue?vue&type=script&setup=true&lang.ts
var i0 = ["src", "alt"], a0 = { class: "brand-wordmark" }, o0 = {
	key: 1,
	class: "brand-tagline"
}, s0 = ["aria-expanded"], c0 = /*#__PURE__*/ G(/* @__PURE__ */ m({
	__name: "PhlixApp",
	setup(e) {
		ia();
		let n = uo(), r = ce(), i = se(), { t: o } = W(), m = Z(), _ = ee(null), v = null;
		L(() => i.meta?.fullBleed === !0, (e) => {
			e && (v || (v = import("./usePlayerUiStore-DhKUwoxd.js").then((e) => e.n).then((e) => e.usePlayerUiStore()), v.then((e) => {
				_.value = e;
			})));
		}, { immediate: !0 });
		let y = a(() => i.meta?.fullBleed === !0 && _.value?.theaterActive === !0);
		if (__(), typeof window < "u") {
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
		let x = p(() => import("./CommandPalette-CrfCledO.js")), S = p(() => import("./MiniPlayer-Djhys5Ka.js"));
		function C(e) {
			r.push({
				name: "player",
				params: { id: e }
			});
		}
		let D = g("phlixConfig", null), O = J(), A = D?.spatialNav;
		h1({
			enabled: A ? () => N(A.enabled ?? !0) : () => O.tv,
			keymap: A?.keymap,
			onEdge: A?.onEdge
		}), i1(t1({
			imageOrigin: D?.imageOrigin ?? null,
			apiBase: D?.apiBase ?? null,
			documentOrigin: typeof window < "u" ? window.location.origin : null
		}));
		let F = Y(), I = _n(), te = a(() => uh(D));
		L(() => F.isLoggedIn && te.value, (e) => {
			e && I.load();
		}, { immediate: !0 });
		let ne = h(), ie = null;
		function ae() {
			return ie ||= Promise.all([import("./useResumeSync-CzEbJXPe.js").then((e) => e.n), Promise.resolve().then(() => a3)]).then(([e, t]) => {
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
		let V = a(() => D?.branding ?? {}), le = a(() => V.value.wordmark ?? "Phlix"), ue = go();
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
			let t = e.href ? ss(e.href) : void 0;
			t && (e.target === "_blank" ? window.open(t, "_blank", "noopener,noreferrer") : window.location.assign(t));
		}
		let G = a(() => {
			var e = D;
			return e?.home ?? dh(e);
		}), q = a(() => dh(D)), he = a(() => (D?.menu ?? []).some((e) => e.libraryLinks || e.requiresLibraryType || (e.children ?? []).some((e) => e.requiresLibraryType))), ge = as();
		return L(() => F.isLoggedIn && he.value ? ge.value : null, (e) => {
			e !== null && ue.load(e);
		}, { immediate: !0 }), (e, r) => (T(), s(ih, { class: b({ "shell--flush": y.value }) }, {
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
					}, null, 8, i0)) : c("", !0),
					u("span", a0, [d(M(le.value), 1), r[1] ||= u("span", { class: "brand-dot" }, ".", -1)]),
					V.value.tagline ? (T(), l("span", o0, M(V.value.tagline), 1)) : c("", !0)
				]),
				_: 1
			}, 8, ["to"])), [[P($)]])]),
			nav: R(() => [pe.value.length ? (T(!0), l(t, { key: 0 }, k(pe.value, (e) => (T(), l(t, { key: e.id }, [U(e).length ? (T(), s(na, {
				key: 0,
				items: function(e) {
					return U(e).map((e) => ({
						key: e.id,
						label: e.label,
						disabled: !(e.to || e.href && ss(e.href)),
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
				}, null, 8, ["name"])) : c("", !0), d(" " + M(e.label), 1)], 10, s0)), [[P($)]])]),
				_: 2
			}, 1032, ["items"])) : function(e) {
				return !!e.children?.length;
			}(e) ? c("", !0) : (T(), l(t, { key: 1 }, [z((T(), s(j(e.href ? "a" : P(B)), {
				to: e.href ? void 0 : e.to,
				href: e.href ? P(ss)(e.href) : void 0,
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
					label: P(o)("shell.openCommandPalette", { chord: P(r0)() }),
					variant: "ghost",
					onClick: r[0] ||= (e) => P(n).openPalette()
				}, null, 8, ["label"]), [[P($)]]),
				f(lh),
				P(F).isAdmin ? (T(), s(ra, { key: 0 })) : c("", !0),
				f(ig)
			]),
			default: R(() => [
				y.value ? c("", !0) : (T(), s(sh, { key: 0 })),
				f(P(re)),
				P(I).gateOpen || P(I).arming && !P(I).loaded ? (T(), s(c_, { key: 1 })) : c("", !0),
				P(n).open ? (T(), s(P(x), { key: 2 })) : c("", !0),
				P(F).isLoggedIn ? (T(), s(P(S), {
					key: 3,
					onExpand: C
				})) : c("", !0),
				f(g_)
			]),
			_: 1
		}, 8, ["class"]));
	}
}), [["__scopeId", "data-v-550ea9ef"]]), l0 = { class: "phlix-not-found" }, u0 = /*#__PURE__*/ G(/* @__PURE__ */ m({
	__name: "NotFoundPage",
	setup(e) {
		let { t } = W(), n = ce();
		function r() {
			n.hasRoute("browse") ? n.replace({ name: "browse" }) : n.replace("/");
		}
		return (e, n) => (T(), l("div", l0, [f(cs, {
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
}), [["__scopeId", "data-v-c6233715"]]), d0 = "1.1.2", f0 = null, p0 = [
	"login",
	"signup",
	"connect"
], m0 = /dynamically imported module|importing a module script failed|preload css|loading chunk|chunkloaderror/i;
function h0(e, t, n = !1, r = { name: "browse" }) {
	let i = typeof e.name == "string" ? e.name : "";
	return p0.includes(i) || e.meta?.public === !0 ? !0 : t ? e.meta?.requiresAdmin === !0 && !n ? r : !0 : {
		name: "login",
		query: e.fullPath ? { redirect: e.fullPath } : {}
	};
}
var g0 = "mcp-tokens", _0 = "mcp-tokens", ev = "/app", tv = "/player/:id";
function nv(e = ev, t) {
	return {
		id: g0,
		label: fc(t)("nav.mcpTokens"),
		icon: "key",
		to: `${e}/${_0}`
	};
}
var rv = "library", iv = "music", av = "music";
function ov(e, t, n = !0) {
	return e.name === iv || e.name !== rv || !n || t !== av ? null : { name: iv };
}
function sv(e, t) {
	var n;
	let r = e.meta?.title;
	if (typeof r == "string" && r) return t(r);
	let i = (n = typeof e.name == "string" ? e.name : "") ? f0?.(n) ?? null : null;
	return i ? t("shell.navAdminGroup", { label: i }) : null;
}
function cv(e, t) {
	if (e !== "hub" || t === null || t === "") return "";
	let n;
	try {
		n = new URL(t);
	} catch {
		return console.warn(`[phlix-ui] mediaDirectBaseFor: rejected currentServerUrl (${t}) — not an absolute URL (phlix-ui-shell-044); media falls back to the relay/api base.`), "";
	}
	return n.protocol !== "https:" && n.protocol !== "http:" ? (console.warn(`[phlix-ui] mediaDirectBaseFor: rejected currentServerUrl (${t}) — scheme ${n.protocol} is not https:/http: (phlix-ui-shell-044); media falls back to the relay/api base.`), "") : t.replace(/\/+$/, "");
}
function lv(e) {
	let t = e.routerBase ?? "/app", n = [
		{
			path: t === "" ? "/" : t,
			name: "browse",
			meta: { title: "shell.browse" },
			component: () => import("./BrowsePage-DwNZFH4Z.js")
		},
		{
			path: `${t}/media/:id`,
			name: "media",
			component: () => import("./MediaDetailPage-CqYlqCmD.js")
		},
		{
			path: `${t}/media/:id/season/:season`,
			name: "season",
			component: () => import("./SeasonPage-DbrxsjxQ.js")
		},
		{
			path: `${t}/library/:id`,
			name: "library",
			component: () => import("./LibraryPage-DG-Am9Ng.js")
		},
		{
			path: `${t}${tv}`,
			name: "player",
			meta: { fullBleed: !0 },
			component: () => import("./PlayerPage-DcEsA8pK.js")
		},
		{
			path: `${t}/login`,
			name: "login",
			meta: { title: "auth.loginTitle" },
			component: () => import("./LoginPage-lDZSx2Eu.js")
		},
		{
			path: `${t}/signup`,
			name: "signup",
			meta: { title: "auth.signupTitle" },
			component: () => import("./SignupPage-HdsND6cn.js")
		},
		{
			path: `${t}/connect`,
			name: "connect",
			meta: { title: "connect.title" },
			component: () => import("./ConnectPage-22Sf1Hc2.js")
		},
		{
			path: `${t}/settings`,
			name: "settings",
			meta: { title: "settings.title" },
			component: () => import("./SettingsPage-CwIWMCRX.js")
		},
		{
			path: `${t}/explore`,
			name: "explore",
			meta: { title: "explore.title" },
			component: () => import("./ExplorePage-BYXjuASA.js")
		},
		{
			path: `${t}/recommendations`,
			name: "recommendations",
			meta: { title: "recommendations.title" },
			component: () => import("./RecommendationsPage-B2pZNEmM.js")
		},
		{
			path: `${t}/history`,
			name: "history",
			meta: { title: "history.title" },
			component: () => import("./WatchHistoryPage-BcXL-5-9.js")
		},
		{
			path: `${t}/syncplay`,
			name: "syncplay",
			meta: { title: "syncplay.syncPlay" },
			component: () => import("./SyncPlayPage-CYeHwXr8.js")
		},
		{
			path: `${t}/music`,
			name: "music",
			meta: { title: "music.title" },
			component: () => import("./MusicLibraryPage-3kZYXTjG.js")
		},
		{
			path: `${t}/parental`,
			name: "parental",
			meta: { title: "parental.title" },
			component: () => import("./ParentalControlsPage-B0kl0_3h.js")
		},
		{
			path: `${t}/profiles`,
			name: "profiles",
			meta: { title: "profiles.manageTitle" },
			component: () => import("./ProfilesPage-C6Bf1cNG.js")
		},
		{
			path: `${t}/playlists`,
			name: "playlists",
			component: () => import("./PlaylistsPage-BXkUy9BI.js")
		},
		{
			path: `${t}/playlists/:id`,
			name: "playlist",
			component: () => import("./PlaylistDetailPage-D4MLSMXm.js")
		}
	];
	return e.app === "hub" && n.push({
		path: `${t}/${_0}`,
		name: g0,
		meta: { title: "mcpTokens.title" },
		component: () => import("./McpTokensPage-B4n7byt1.js")
	}), e.extraRoutes && n.push(...e.extraRoutes), n.push({
		path: `${t}/:pathMatch(.*)*`,
		name: "catchall",
		meta: { public: !0 },
		component: u0
	}), n;
}
function uv(e) {
	typeof window < "u" && (window.__PHLIX_UI_VERSION__ = d0);
	let t = typeof window < "u" ? window.__PHLIX__ : void 0, n = {
		...typeof window < "u" && window.__PHLIX__ ? window.__PHLIX__ : {
			app: "server",
			apiBase: "",
			routerBase: ev,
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
	}), ii(n.deviceHeaders ?? {}), fi(n.tokenStore ?? null);
	try {
		r = (typeof window > "u" ? null : window.localStorage.getItem("phlix.connection.apiBase")) || n.apiBase || "";
	} catch {
		r = n.apiBase || "";
	}
	rt(r), aa(n.defaultTheme, n.defaultTv);
	let i = O(typeof document < "u" && document.documentElement.getAttribute("data-tv") === "true"), s = n.spatialNav !== void 0;
	i.value && n.spatialNav === void 0 && (n.spatialNav = { enabled: () => i.value });
	let c = /* @__PURE__ */ new Map();
	ac(n.branding?.wordmark), me(n.locale);
	let l = fc(n.messages), u = ne();
	if (!_t()) {
		let e = J(u);
		n.defaultTheme && (e.theme = n.defaultTheme), n.defaultTv !== void 0 && (e.tv = n.defaultTv);
	}
	let d = ie({
		history: ae(),
		routes: lv(n),
		scrollBehavior(e, t, n) {
			if (i.value && n !== null) {
				let t = c.get(e.fullPath);
				t !== void 0 && t0(t);
			}
			return n ?? { top: 0 };
		}
	}), f = n.home ? { path: n.home } : { name: "browse" }, p = hs(u);
	if (p.configure(n.onConnectionChange ?? null), n.hubRelay) try {
		mn(n.hubRelay);
	} catch (e) {
		console.warn("[phlix-ui] hub relay bootstrap failed — continuing without the relay.", e);
	}
	let m = () => p.apiBase || n.apiBase, h = us(u), g = a(() => function(e, t, n) {
		return e === "hub" && n ? `${t}/api/v1/servers/${n}/proxy` : t;
	}(n.app, m(), h.currentServerId)), _ = a(() => cv(n.app, h.currentServerUrl));
	function v(e) {
		if (e.name !== rv) return !0;
		let t = e.params.id, n = Array.isArray(t) ? t[0] : t;
		if (!n) return !0;
		let r = go(u);
		return r.loaded ? ov(e, r.byId(n)?.type, d.hasRoute(iv)) ?? !0 : (r.load(g.value).catch(() => void 0), !0);
	}
	d.beforeEach(async (e, t) => {
		if (i.value && t.matched.length > 0) {
			let e = e0();
			if (e !== null) {
				if (!c.has(t.fullPath) && c.size >= 50) {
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
		return e.meta?.requiresAdmin === !0 ? a.isLoggedIn === !0 && a.user === null ? (o = h0(e, !0, !0, f), a.init().then(() => {
			if (d.currentRoute.value.fullPath !== e.fullPath) return;
			let t = h0(e, a.isLoggedIn, a.isAdmin, f);
			t !== !0 && d.replace(t).catch(() => void 0);
		}).catch(() => void 0)) : (await a.init(), o = h0(e, a.isLoggedIn, a.isAdmin, f)) : a.isLoggedIn === !0 ? (a.init().catch(() => void 0), o = h0(e, !0, !1, f)) : (await a.init(), o = h0(e, a.isLoggedIn, a.isAdmin, f)), o === !0 ? v(e) : o;
	}), d.afterEach((e) => {
		oc(sv(e, l));
	});
	let y = !1, b = !1;
	d.onError((e) => {
		(typeof e == "string" ? m0.test(e) : e instanceof Error && m0.test(e.message)) && (y || (y = !0, console.warn("[phlix-ui] Route chunk failed to load — a reload fetches the current version.", e)), typeof window > "u" || b || (b = !0, Z(u).show({
			message: l("shell.chunkLoadFailed"),
			tone: "warning",
			duration: 0,
			action: {
				label: l("shell.reload"),
				onClick: () => window.location.reload()
			}
		})));
	});
	let x = o(c0);
	if (x.provide("apiBase", a(() => m())), x.provide("mediaApiBase", g), x.provide("mediaDirectBase", _), x.provide("loginPath", a(() => `${n.routerBase ?? "/app"}/login`)), x.provide(po, n.commands ?? []), x.provide("phlixConfig", n), x.use(u), x.provide("auth", Y(u)), x.use(d), ts(x), es(!!n.spatialNav), !s) {
		let e = J(u), t = L(() => e.tv, (e) => {
			i.value = e, es(e), e || Q.clear();
		}), n = x.unmount;
		x.unmount = () => {
			t(), es(!1), Q.clear(), n();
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
	let C = L(() => p.apiBase, () => rt(m())), w = x.unmount;
	return x.unmount = () => {
		C(), w();
	}, x;
}
// src/components/ui/Reveal.vue
var dv = /*#__PURE__*/ G(/* @__PURE__ */ m({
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
}), [["__scopeId", "data-v-9ef4ad05"]]), fv = /*#__PURE__*/ G(/* @__PURE__ */ m({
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
}), [["__scopeId", "data-v-06639673"]]), pv = { class: "phlix-help-popover" }, mv = [
	"aria-expanded",
	"aria-controls",
	"aria-label"
], hv = { class: "phlix-help-popover__header" }, gv = { class: "phlix-help-popover__title" }, _v = { class: "phlix-help-popover__body" }, ey = /*#__PURE__*/ G(/* @__PURE__ */ m({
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
		let { t } = W(), i = e, o = `phlix-help-popover-${F()}`, d = a(() => i.fieldLabel ? t("common.helpFor", { field: i.fieldLabel }) : t("common.help")), p = I(e, "open"), m = O(null), h = O(null), { style: g, updatePosition: _ } = om(m, h, {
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
		}), (i, a) => (T(), l("span", pv, [u("button", {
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
		}), a[0] ||= u("span", { class: "phlix-help-popover__badge" }, "?", -1)], 8, mv), (T(), s(n, { to: "body" }, [f(r, { name: "phlix-help-popover" }, {
			default: R(() => [p.value ? (T(), l("div", {
				key: 0,
				id: o,
				ref_key: "panelEl",
				ref: h,
				class: "phlix-help-popover__panel",
				style: x(P(g)),
				role: "dialog",
				"aria-modal": "false"
			}, [u("header", hv, [u("span", gv, M(e.title ?? P(t)("help.defaultTitle")), 1), f(H, v({
				name: "x",
				label: P(t)("common.close"),
				size: "sm",
				class: "phlix-help-popover__close"
			}, { [P(pe)]: "" }, { onClick: C }), null, 16, ["label"])]), u("div", _v, [f(am, {
				text: e.helpText,
				links: e.helpLinks
			}, null, 8, ["text", "links"])])], 4)) : c("", !0)]),
			_: 1
		})]))]));
	}
}), [["__scopeId", "data-v-4808feae"]]), ty = ["aria-label", "role"], ny = {
	key: 1,
	class: "rating-badge__no-rating"
}, ry = /*#__PURE__*/ G(/* @__PURE__ */ m({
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
		}, null, 8, ["class"]))), 128)) : (T(), l("span", ny, M(P(n)("rating.none")), 1))], 10, ty));
	}
}), [["__scopeId", "data-v-c160b8ff"]]), iy = { class: "user-rating-picker__signin" }, ay = [
	"disabled",
	"aria-label",
	"onMouseenter",
	"onClick"
], oy = /*#__PURE__*/ G(/* @__PURE__ */ m({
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
		let { t: r } = W(), i = e, o = n, d = Y(), p = Z(), m = O(null), h = O(!1), g = as();
		function _() {
			return new hi({ baseUrl: g.value });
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
		}, [f(K, { name: "star" })], 42, ay))), 128)), S.value ? (T(), s(K, {
			key: 0,
			name: "spinner",
			class: "user-rating-picker__spinner"
		})) : c("", !0)], 64)) : (T(), l(t, { key: 0 }, [f(K, {
			name: "lock",
			class: "user-rating-picker__lock"
		}), u("span", iy, M(P(r)("rating.signInToRate")), 1)], 64))], 34));
	}
}), [["__scopeId", "data-v-3b89fc61"]]), sy = {
	name: "admin-dashboard",
	path: "dashboard",
	label: "nav.dashboard",
	icon: "speed",
	component: () => import("./DashboardPage-D62-vEC3.js")
}, cy = {
	name: "admin-users",
	path: "users",
	label: "nav.users",
	icon: "user",
	component: () => import("./UsersPage-DgzHKBSs.js")
}, ly = {
	name: "admin-logs",
	path: "logs",
	label: "nav.logs",
	icon: "list",
	component: () => import("./LogsPage-Ct-mMOaJ.js")
}, uy = {
	name: "admin-webhooks",
	path: "webhooks",
	label: "nav.webhooks",
	icon: "settings",
	component: () => import("./WebhooksPage-De3YnYrw.js")
}, dy = {
	name: "admin-webhook-logs",
	path: "webhook-logs",
	label: "nav.webhookLogs",
	icon: "list",
	component: () => import("./WebhookLogsPage-CVgpFSgc.js")
}, fy = {
	name: "admin-services",
	path: "services",
	label: "nav.services",
	icon: "star",
	component: () => import("./ServicesPage-Cx3zJ8pw.js")
}, py = {
	name: "admin-integrations",
	path: "integrations",
	label: "nav.integrations",
	icon: "settings",
	component: () => import("./IntegrationsPage-BpSGEfFA.js")
}, my = {
	name: "admin-backup",
	path: "backup",
	label: "nav.backup",
	icon: "bookmark",
	component: () => import("./BackupPage-YMw4x8gB.js")
}, hy = {
	name: "admin-cast",
	path: "cast-devices",
	label: "nav.castDevices",
	icon: "cast",
	component: () => import("./CastDevicesPage-CqduXBos.js")
}, gy = {
	name: "admin-dlna",
	path: "dlna",
	label: "nav.dlnaServer",
	icon: "monitor",
	component: () => import("./DlnaServerPage-C40g8LmS.js")
}, _y = {
	name: "admin-remote-access",
	path: "remote-access",
	label: "nav.remoteAccess",
	icon: "expand",
	component: () => import("./RemoteAccessPage-BuiAkGUO.js")
}, e2 = {
	name: "admin-livetv",
	path: "livetv",
	label: "nav.liveTv",
	icon: "tv",
	component: () => import("./LiveTvPage-DSDwyU2P.js")
}, t2 = {
	name: "admin-collections",
	path: "collections",
	label: "nav.collections",
	icon: "list",
	component: () => import("./CollectionsPage-CspkzMKe.js")
}, n2 = {
	name: "admin-history",
	path: "history",
	label: "nav.watchHistory",
	icon: "film",
	component: () => import("./HistoryPage-CG46Mah7.js")
}, r2 = {
	name: "admin-syncplay",
	path: "syncplay",
	label: "nav.syncPlay",
	icon: "play",
	component: () => import("./SyncPlayPage-CMktTL2g.js")
}, i2 = {
	name: "admin-libraries",
	path: "libraries",
	label: "nav.libraries",
	icon: "image",
	component: () => import("./LibrariesPage-BROfhENC.js")
}, a2 = {
	name: "admin-duplicates",
	path: "duplicates",
	label: "nav.duplicates",
	icon: "filter",
	component: () => import("./DuplicatesPage-BQyXEyHo.js")
}, o2 = {
	name: "admin-plugins",
	path: "plugins",
	label: "nav.plugins",
	icon: "settings",
	component: () => import("./PluginsPage-CTktn-Qm.js")
}, s2 = {
	name: "admin-tasks",
	path: "tasks",
	label: "nav.tasks",
	icon: "refresh",
	component: () => import("./TasksPage-Dt438YT-.js")
}, c2 = {
	name: "admin-transcoding",
	path: "transcoding",
	label: "nav.transcoding",
	icon: "play",
	component: () => import("./TranscodingSettingsPage-Cr5GutIZ.js")
}, l2 = {
	name: "admin-settings",
	path: "settings",
	label: "nav.settings",
	icon: "settings",
	component: () => import("./SettingsPage-B8mfnxpt.js")
}, u2 = {
	name: "admin-hub-dashboard",
	path: "dashboard",
	label: "nav.dashboard",
	icon: "speed",
	component: () => import("./HubDashboardPage-DMy6x6hd.js")
}, d2 = {
	name: "admin-metrics",
	path: "metrics",
	label: "nav.serverTraffic",
	icon: "speed",
	component: () => import("./MetricsPage-CYQ0QtLB.js").then((e) => e.t)
}, f2 = {
	name: "admin-audit-logs",
	path: "audit-logs",
	label: "nav.auditLogs",
	icon: "eye",
	component: () => import("./AuditLogsPage-BJDUKoci.js")
}, p2 = {
	name: "admin-requests",
	path: "requests",
	label: "nav.requestQueue",
	icon: "list",
	component: () => import("./RequestsPage-DVTtDTSt.js")
}, m2 = [
	sy,
	d2,
	cy,
	ly,
	uy,
	dy,
	fy,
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
	c2,
	s2,
	l2,
	u2,
	f2,
	p2
], h2 = null, g2 = null;
function _2(e, t) {
	return (t ? fc(t) : g2 ??= fc())(e);
}
function e4(e, t) {
	if (!e) return null;
	h2 ??= Object.fromEntries(m2.map((e) => [e.name, e.label]));
	let n = h2[e];
	return n === void 0 ? null : _2(n, t);
}
var t4 = [
	cy,
	ly,
	l2
], n4 = [
	sy,
	d2,
	uy,
	dy,
	fy,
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
	c2,
	s2
], r4 = [
	u2,
	d2,
	f2,
	p2
], i4 = [
	sy,
	d2,
	cy,
	ly,
	uy,
	dy,
	fy,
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
	c2,
	s2,
	l2
], a4 = [
	u2,
	d2,
	...t4,
	f2,
	p2
];
function o4(e = "/app", t = i4, n) {
	(function(e) {
		f0 = e;
	})((e) => e4(e, n));
	let r = `${e}/admin`, i = t.map((e) => ({
		...e,
		label: _2(e.label, n)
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
function s4(e = "/app", t) {
	return o4(e, i4, t);
}
function c4(e = "/app", t) {
	return o4(e, a4, t);
}
function l4(e = "/app", t = i4, n) {
	let r = `${e}/admin`;
	return [{
		id: "admin",
		label: _2("nav.admin", n),
		icon: "settings",
		children: t.map((e) => ({
			id: e.name,
			label: _2(e.label, n),
			icon: e.icon,
			to: `${r}/${e.path}`
		}))
	}];
}
// src/components/ProfileImageSettings.vue?vue&type=script&setup=true&lang.ts
var u4 = { class: "pis" }, d4 = { class: "pis__group" }, f4 = { class: "pis__avatar-wrap" }, p4 = { class: "pis__avatar" }, m4 = ["src"], h4 = {
	key: 1,
	class: "pis__avatar-initials",
	"aria-hidden": "true"
}, g4 = {
	key: 0,
	class: "pis__pending"
}, _4 = { class: "pis__pending-name" }, e3 = { class: "pis__pending-size" }, t3 = { class: "pis__actions" }, n3 = 5242880, r3 = /*#__PURE__*/ G(/* @__PURE__ */ m({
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
			t && (n.includes(t.type) ? t.size > n3 ? (i.error(s("profiles.avatarTooLarge")), x()) : (y(), m.value = t, h.value = URL.createObjectURL(t)) : (i.error(s("profiles.avatarInvalidType")), x()));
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
					i.error(gf(e, s("profiles.avatarUploadFailed"), o?.locale));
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
					i.error(gf(e, s("profiles.avatarRemoveFailed"), o?.locale));
				} finally {
					v.value = !1;
				}
			}
		}
		let j = a(() => _.value || v.value);
		return (e, n) => (T(), l("div", u4, [u("section", d4, [
			n[2] ||= u("h3", { class: "pis__title" }, "Profile Image", -1),
			u("div", f4, [u("div", p4, [w.value ? (T(), l("img", {
				key: 0,
				src: P(t)(w.value),
				alt: "Your profile image",
				class: "pis__avatar-img"
			}, null, 8, m4)) : (T(), l("span", h4, M(E.value), 1))]), m.value ? (T(), l("div", g4, [u("p", _4, M(m.value.name), 1), u("p", e3, M((m.value.size / 1024).toFixed(1)) + " KB", 1)])) : c("", !0)]),
			u("input", {
				ref_key: "fileInput",
				ref: p,
				type: "file",
				accept: "image/png,image/jpeg,image/webp",
				class: "pis__file-input",
				onChange: b
			}, null, 544),
			u("div", t3, [f(X, {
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
function i3(e, t) {
	let n = _f(), r = !1, i = e.currentRoute.value.name, a = e.currentRoute.value.path, o = () => {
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
var a3 = /* @__PURE__ */ e({
	S506_FINALPOS_TOKEN: () => o3,
	useResumeReporter: () => d3
}), o3 = "S506FINALPOSX9P4", s3 = "phlix.deviceId", c3 = 15e3;
function l3(e) {
	return e instanceof pr && (e.status === 401 || e.status === 404);
}
function u3() {
	if (typeof localStorage > "u") return "web";
	try {
		let e = localStorage.getItem(s3);
		return e || (e = typeof crypto < "u" && typeof crypto.randomUUID == "function" ? crypto.randomUUID() : `web-${Date.now()}-${Math.random().toString(36).slice(2)}`, localStorage.setItem(s3, e)), e;
	} catch {
		return "web";
	}
}
function d3() {
	let e = pp(), t = Y(), n = u3(), r = null, i = 0, a = !1, o = null;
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
		if (!(a || !n && l - i < c3)) {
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
				l3(e) && (r = null);
			} finally {
				a = !1;
			}
		}
	}
	let l = L(() => Math.floor(e.position), () => void c()), u = L(() => e.playing, () => void c(!0)), d = L(() => t.isLoggedIn, (e) => {
		e || (r = null);
	});
	return h() && w(() => {
		l(), u(), d();
	}), {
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
				l3(e) && (r = null);
			}
		},
		reportFinal: async function() {
			let n = e.current;
			t.isLoggedIn && n && e.duration > 0 && e.position > 30 && (o = {
				mediaId: n.id,
				position: e.position,
				duration: e.duration,
				playing: e.playing
			});
			let i = o;
			if (!t.isLoggedIn || !r || !i) return;
			let a = r;
			try {
				await t.client.post(`/api/v1/sessions/${encodeURIComponent(a)}/progress`, {
					media_item_id: i.mediaId,
					position_ticks: Math.floor(i.position * mp),
					duration_ticks: Math.floor(i.duration * mp),
					is_paused: !i.playing
				});
			} catch (e) {
				l3(e) && (r = null);
			}
		}
	};
}
// src/index.ts
var f3 = p(() => import("./MediaDetail-C0-Hibrb.js").then((e) => e.n)), p3 = p(() => import("./MetadataMatchModal-CDaObMoZ.js").then((e) => e.n)), m3 = p(() => import("./FilterBar-BxEOYIGz.js").then((e) => e.n)), h3 = p(() => import("./LibraryScanPage-CTkPcClC.js")), g3 = p(() => import("./MyServersPage-DV0J8Sgw.js")), _3 = p(() => import("./ServerDetailPage-BmDbNiFY.js")), e6 = p(() => import("./FederationPage-S-nEzByh.js")), t6 = p(() => import("./FederationSharesPage-BGNN1AlX.js")), n6 = p(() => import("./ManageSharesPage-CI5HTRWp.js")), r6 = p(() => import("./SharedWithMePage-Bq02dCRF.js")), i6 = p(() => import("./RequestsPage-wC4Ow58n.js")), a6 = p(() => import("./InviteLinksPage-DYgyrIud.js")), o6 = p(() => import("./AcceptInvitePage-BOcymFJP.js")), s6 = p(() => import("./SearchPage-Bq9Svo0U.js")), c6 = p(() => import("./SecuritySettingsPage-CHiBb3fb.js").then((e) => e.n)), l6 = p(() => import("./DeviceSessionsPage-DpyJA6dn.js").then((e) => e.n)), u6 = p(() => import("./MusicAlbumPage-B2E-WT-6.js")), d6 = p(() => import("./MusicArtistsPage-CRP2gFG1.js")), f6 = p(() => import("./MusicArtistPage-DeWwzt0K.js")), p6 = p(() => import("./MusicTracksPage-COjwg7ew.js")), m6 = p(() => import("./MusicPlayerPage-Bf5boHH-.js")), h6 = p(() => import("./BooksPage-B5sG4vtr.js")), g6 = p(() => import("./BookDetailPage-d__4oGFP.js")), _6 = p(() => import("./BookReaderPage-CusdFkH5.js")), eb = p(() => import("./AudiobooksPage-CkIo1G32.js")), tb = p(() => import("./AudiobookDetailPage-Dd_H_7qk.js")), nb = p(() => import("./AudiobookPlayerPage-CudPm55R.js")), rb = p(() => import("./PhotoAlbumsPage-BDJYDVe5.js")), ib = p(() => import("./PhotoAlbumPage-Cfe8uvxs.js")), ab = p(() => import("./PhotoViewPage-DtKDvVCY.js")), ob = p(() => import("./PhotoSlideshowPage-BdRBRAnE.js"));
export { er as ACTIVE_PROFILE_KEY, ru as ALL_LOGS, o6 as AcceptInvitePage, sd as AdminBackupApi, cd as AdminCastApi, fd as AdminCollectionsApi, iu as AdminDashboardApi, ld as AdminDlnaServerApi, pd as AdminHistoryApi, df as AdminHubDashboardApi, od as AdminIntegrationsApi, _d as AdminLibrariesApi, dd as AdminLiveTvApi, nu as AdminLogsApi, uf as AdminMaintenanceApi, _l as AdminMetadataSourcesApi, sf as AdminPluginsApi, ud as AdminRemoteAccessApi, ad as AdminServicesApi, ef as AdminSettingsApi, md as AdminSyncPlayApi, ed as AdminUsersApi, rd as AdminWebhooksApi, hi as ApiClient, pr as ApiError, V as AppBackdrop, ih as AppLayout, tb as AudiobookDetailPage, nb as AudiobookPlayerPage, eb as AudiobooksPage, dt as BUILT_IN_THEME_IDS, ol as Badge, g6 as BookDetailPage, _6 as BookReaderPage, h6 as BooksPage, X as Button, nc as CONNECTION_API_BASE_KEY, gs as CONNECTION_CONFIRMED_ORIGIN_KEY, ds as CURRENT_SERVER_ID_KEY, ls as CURRENT_SERVER_NAME_KEY, tu as Card, ll as Chip, dl as Combobox, fl as ConfirmDialog, ui as CookieTokenStore, en as DEFAULT_CAPTION_STYLE, gc as DEFAULT_MESSAGES, gt as DEFAULT_PREFERENCES, pu as DEFAULT_THROTTLE_BPS, l6 as DeviceSessionsPage, ei as ERROR_CATALOG_CODES, gi as ERROR_CATALOG_LOADERS, ea as ERROR_MESSAGES, ti as ERROR_TITLES, cs as EmptyState, tn as FOCUS_RING_MIN_CONTRAST, de as FOCUS_TRAP_ATTR, e6 as FederationPage, t6 as FederationSharesPage, m3 as FilterBar, _i as GENERIC_ERROR_MESSAGE, dn as HUB_SYNC_PLAY_PORT, ey as HelpPopover, am as HelpText, K as Icon, H as IconButton, eu as Input, a6 as InviteLinksPage, ho as Kbd, hd as LIBRARY_TYPES, ci as LOCALE_CODES, ar as LOCALE_LOADERS, h3 as LibraryScanPage, oi as LocalStorageTokenStore, mf as LoginForm, cf as MAINTENANCE_ENDPOINTS, lf as MAINTENANCE_TASK_NAMES, an as MAX_EXTENDS_DEPTH, g0 as MCP_TOKENS_ROUTE_NAME, _0 as MCP_TOKENS_ROUTE_PATH, np as MEDIA_CACHE_TTL_MS, di as MUSIC_PAGE_SIZE, io as MalformedCastEnvelopeError, n6 as ManageSharesPage, nl as MediaCard, f3 as MediaDetail, il as MediaGrid, ml as MediaHomeRow, al as MediaRow, na as Menu, p3 as MetadataMatchModal, ta as Modal, u6 as MusicAlbumPage, f6 as MusicArtistPage, d6 as MusicArtistsPage, m6 as MusicPlayerPage, p6 as MusicTracksPage, g3 as MyServersPage, rm as NOW_TICK_MS, hr as NetworkError, pe as OVERLAY_CLOSE_ATTR, tv as PLAYER_ROUTE_PATH, af as PLUGIN_SECRET_MASK, uc as PLURAL_CATEGORIES, gu as PROFILE_LAST_ERROR_CODE, uu as PROFILE_LAST_ERROR_TEXT, el as PageHint, fv as PageTransition, c0 as PhlixApp, ib as PhotoAlbumPage, rb as PhotoAlbumsPage, ob as PhotoSlideshowPage, ab as PhotoViewPage, r3 as ProfileImageSettings, au as RATING_LABELS, mu as RATING_MAX, _u as RATING_OPTIONS, ou as RATING_RANKS, du as RATING_WRITE_ORDER, fp as REQUEST_SEARCH_DEBOUNCE_MS, hp as RESUME_MAX_RATIO, gp as RESUME_MIN_SECONDS, ft as RING_GROUND_KEYS, ev as ROUTER_BASE_DEFAULT, ry as RatingBadge, i6 as RequestsPage, dv as Reveal, gd as SCAN_JOB_TYPES, tf as SETTINGS_SECRET_MASK, lp as SORT_TITLE_ARTICLES, id as SUBSCRIBABLE_EVENTS, s6 as SearchPage, c6 as SecuritySettingsPage, ul as Select, _3 as ServerDetailPage, r6 as SharedWithMePage, fm as Sheet, hf as SignupForm, pl as Skeleton, sl as Slider, gl as SourcePriorityEditor, rs as Spinner, cl as Switch, ca as SyncPlayControls, rn as THEME_CACHE_KEY, lt as THEME_TOKEN_ALLOWLIST, co as THEME_TV_ATTR, td as THROTTLE_BPS_LEVELS, su as THROTTLE_BPS_OPTIONS, pi as TMDB_UNCONFIGURED_CODE, hl as Tabs, rl as ThumbRating, lr as TimeoutError, g_ as ToastHost, ns as Tooltip, oy as UserRatingPicker, nd as WEBHOOK_EVENT_CATEGORIES, gn as activeProfileStorageKey, ge as activeThemeStyle, l4 as adminMenu, aa as applyStoredThemeEarly, nn as applyThemeTokens, u1 as bestCandidate, i3 as bindMediaStoreToRouter, o4 as buildAdminRoutes, c4 as buildHubAdminRoutes, pn as buildHubRelayUrl, pf as buildMediaQuery, ff as buildMediaUrl, s4 as buildServerAdminRoutes, ip as cacheMediaItem, tp as clearMediaItemCache, ut as clearThemeTokens, ln as closeHubRelayConnection, t4 as commonAdminPages, sp as compareByStrippedTitle, et as compositedContrastOver, uv as createPhlixApp, fc as createTranslator, dp as debounce, so as deriveAccentVars, ur as errMessage, gr as errorCodeMessage, or as errorCodeTitle, up as fetchLibraries, _p as fetchThemes, _e as focusRingLawViolation, $ as focusable, Q as focusableRegistry, sc as formatPageTitle, mo as fuzzyScore, mi as getApi, ni as getDefaultApiHeaders, sn as getHubRelaySocket, ep as getMediaItemCacheEntry, _t as hasStoredPreferences, r4 as hubAdminPages, ts as installFocusable, ec as isAllowedBase, ot as isAllowedThemeToken, ht as isBuiltInThemeId, _r as isErrorCatalogLoaded, fn as isHubRelayCustodyStarved, rp as isMediaItemCacheFresh, dr as isOffline, cr as isPhlixErrorLocaleCode, si as isPhlixLocaleCode, ms as isPlaintextPublic, cc as isPluralTemplate, fs as isPrivateHost, sr as isRegisteredErrorCode, nr as isRewritableImagePath, q as isSafeThemeTokenValue, li as isTmdbUnconfigured, _a as listAirPlayDevices, no as listCastDevices, ma as listDlnaRenderers, sa as listRokuDevices, mr as loadErrorCatalog, fr as loadLocaleMessages, fo as matchCommand, nv as mcpTokensMenuItem, mc as mergeMessages, _s as normalizeBase, cu as normalizeRatingCode, mt as normalizeServerTheme, mn as openHubRelayConnection, tc as originOf, cn as parsePendingCommandFrame, it as parseThemeColor, eo as pauseAirPlay, ro as pauseCast, la as pauseDlna, d0 as phlixUiVersion, ha as playAirPlay, ao as playCast, of as pluginErrorCode, rf as pluginValidationErrors, pc as plural, hc as pluralCategory, lc as pluralCount, dc as pluralize, ps as probeServer, hu as ratingDisplayLabel, fu as ratingWriteIndex, at as readCachedTheme, pt as readStoredPreferences, a1 as rectCenter, ri as resetCookieSessionProbe, rr as resolveImageSrc, tr as resolveImageSrcset, fe as resolveOverlayLanding, lu as resolveRatingCode, st as resolveThemeBase, tt as resolveThemeTokens, ai as resolveTokenStoreMode, ss as safeHref, nt as sanitizeThemeTokens, ua as seekCast, da as seekDlna, _c as selectPluralTemplate, to as sendToRoku, n4 as serverAdminPages, ac as setAppName, ii as setDefaultApiHeaders, fi as setDefaultTokenStore, un as setHubRelayCustodyStarveListener, oc as setPageTitle, es as setSpatialStampsEnabled, rt as setThemeCacheOrigin, cp as sortLibraries, _o as spatialStampsEnabled, ga as startAirPlay, pa as startDlna, fa as stopAirPlay, oa as stopCast, oo as stopDlna, op as stripLeadingArticle, lo as takeOverCast, ct as themeCacheKey, on as themeCacheScopeFor, os as useApiBase, Y as useAuthStore, __ as useCommandPaletteHotkey, uo as useCommandStore, hs as useConnectionStore, U as useFocusTrap, ir as useImageSrc, go as useLibrariesStore, as as useMediaApiBase, _f as useMediaStore, W as useMessages, nm as useNow, tm as useOnline, ic as usePageTitle, pp as usePlayerStore, i1 as usePreconnect, J as usePreferencesStore, tl as usePrefetch, _n as useProfileStore, d3 as useResumeReporter, im as useResumeSync, us as useServerStore, nf as useSettingsPrefsStore, h1 as useSpatialNav, ia as useTheme, em as useThemesStore, Z as useToastStore, ap as useUserItemDataStore, rc as withScheme, he as writeCachedTheme };

//# sourceMappingURL=phlix-ui.js.map