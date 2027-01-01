import { t as e } from "./rolldown-runtime-BMBA7GOT.js";
import { Fragment as t, Teleport as n, Transition as r, TransitionGroup as i, computed as a, createApp as o, createBlock as s, createCommentVNode as c, createElementBlock as l, createElementVNode as u, createTextVNode as d, createVNode as f, defineAsyncComponent as p, defineComponent as m, getCurrentScope as h, inject as g, mergeModels as _, mergeProps as v, nextTick as y, normalizeClass as b, normalizeStyle as x, onBeforeUnmount as S, onMounted as C, onScopeDispose as w, openBlock as T, provide as E, readonly as D, ref as O, renderList as k, renderSlot as A, resolveDynamicComponent as j, shallowRef as ee, toDisplayString as M, toValue as N, unref as P, useId as F, useModel as te, watch as I, withCtx as L, withDirectives as R, withModifiers as z } from "vue";
import { createPinia as B } from "pinia";
import { RouterLink as V, RouterView as ne, createRouter as re, createWebHistory as ie, routerKey as ae, useRoute as oe, useRouter as se } from "vue-router";
import { i as ce } from "./safeRedirect-DzRUeSNg.js";
import { t as H } from "./IconButton-8aotsTxz.js";
import { a as le, i as ue, l as U, n as de, o as W, r as fe, s as G } from "./useFocusTrap-P4kHjTIV.js";
import { n as K, t as pe } from "./useMessages-DQ3mfOpP.js";
import { t as q } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
import { A as me, B as he, C as J, D as ge, E as _e, F as et, I as tt, L as nt, M as rt, N as it, O as at, P as ot, R as st, S as ct, T as lt, V as ut, a as Y, b as dt, i as ft, j as pt, k as mt, n as ht, r as gt, t as _t, v as en, w as tn, x as nn, y as rn, z as an } from "./usePreferencesStore-D5Y4DAKX.js";
import { t as X } from "./Icon-CW9FfPUX.js";
import { a as on, c as sn, i as cn, l as ln, n as un, o as dn, r as fn, s as pn, t as mn } from "./useSyncPlayStore-tofkKbTK.js";
import { n as hn, r as Z } from "./useAuthStore-DePrAjea.js";
import { n as gn, r as _n, t as er } from "./useProfileStore-shQ9t3HO.js";
import { i as tr, n as nr, r as rr, t as ir } from "./useImageSrc-CaP_4WBe.js";
import { A as ar, C as or, D as sr, E as cr, F as lr, I as ur, L as dr, M as fr, N as pr, O as mr, P as hr, S as gr, T as _r, _ as ei, b as ti, c as ni, d as ri, f as ii, g as ai, h as oi, j as si, k as ci, l as li, m as ui, n as di, o as fi, p as pi, r as mi, s as hi, t as gi, v as _i, x as ea, y as ta } from "./client-8Rvw_Gil.js";
import { t as na } from "./Modal-BLKec4Vt.js";
import { t as ra } from "./Button-CvISsL1K.js";
import { t as ia } from "./Menu-DYhvkAKu.js";
import { t as aa } from "./NetworkHealthIndicator-BSJI9_jG.js";
import { t as oa } from "./useToastStore-C-q9iRWV.js";
import { C as sa, S as ca, _ as la, a as ua, b as da, c as fa, d as pa, f as ma, g as ha, h as ga, i as _a, l as eo, m as to, n as no, o as ro, p as io, r as ao, s as oo, t as so, u as co, v as lo, w as uo, x as fo, y as po } from "./cast-DLEPnTye.js";
import { a as mo, i as ho, n as go, r as _o, t as es } from "./Kbd-BjDSkVk_.js";
import { t as ts } from "./useLibrariesStore-BMvSvRbG.js";
import { a as ns, c as rs, d as is, f as as, h as os, i as ss, l as cs, m as ls, n as us, o as ds, p as fs, r as ps, s as ms, t as hs, u as gs } from "./idle-BPmkqdDI.js";
import { t as _s } from "./Tooltip-Im3-qjdB.js";
import { t as ec } from "./Spinner-CoXmt1Qo.js";
import { a as tc, i as nc, n as Q, r as rc, t as $ } from "./focusable-ZipMrs2x.js";
import { a as ic } from "./shortcuts-Dq537MQy.js";
import { n as ac, t as oc } from "./useApiBase-BXD5Hbq6.js";
import { t as sc } from "./safeHref-DBJvnC9v.js";
import { t as cc } from "./EmptyState-C0b6xKuh.js";
import { n as lc, r as uc, t as dc } from "./useServerStore-XMDpISqo.js";
import { a as fc, c as pc, i as mc, l as hc, n as gc, o as _c, r as el, s as tl, t as nl, u as rl } from "./useConnectionStore-Bp5S0PX_.js";
import { i as il, n as al, r as ol, t as sl } from "./usePageTitle-B0s_b3Ed.js";
import { a as cl, c as ll, i as ul, l as dl, n as fl, o as pl, r as ml, s as hl, t as gl, u as _l } from "./messages-RxH5gpln.js";
import { t as eu } from "./PageHint-BbbBoHH9.js";
import { o as tu, t as nu } from "./MediaCard-BiGAUY58.js";
import { t as ru } from "./ThumbRating-C_39LtJE.js";
import { t as iu } from "./MediaGrid-CpCyMhrR.js";
import { t as au } from "./MediaRow-BtkQC7nb.js";
import { t as ou } from "./Badge-CU4oiu5A.js";
import { t as su } from "./Slider-CRZ9GCKw.js";
import { t as cu } from "./Switch-VowvPqLp.js";
import { t as lu } from "./Chip-CDyZvclI.js";
import { t as uu } from "./Select-Bs2Mnt7E.js";
import { t as du } from "./Combobox-CnTx0uRi.js";
import { t as fu } from "./ConfirmDialog-DqzM_oMm.js";
import { t as pu } from "./Skeleton-BYvmo4Wh.js";
import { t as mu } from "./HomeRow-CYpAsqwx.js";
import { t as hu } from "./Tabs-DyPDj964.js";
import { n as gu, t as _u } from "./metadata-sources-DYTkUNbU.js";
import { t as ed } from "./Input-BVLaI22y.js";
import { t as td } from "./Card-oOVf7Pm-.js";
import { n as nd, t as rd } from "./logs-uR_csGRQ.js";
import { t as id } from "./dashboard-D_AptK1X.js";
import { a as ad, c as od, d as sd, f as cd, h as ld, i as ud, l as dd, m as fd, n as pd, o as md, p as hd, r as gd, s as _d, t as ef, u as tf } from "./users-CqYbJiXs.js";
import { i as nf, n as rf, r as af } from "./webhooks-BOQkII_8.js";
import { t as of } from "./services-BZh55bvn.js";
import { t as sf } from "./integrations-DczV7XGs.js";
import { t as cf } from "./backup-BiARfS1L.js";
import { t as lf } from "./cast-OE8CyKP8.js";
import { t as uf } from "./dlnaServer-D5gKT0Cr.js";
import { t as df } from "./remoteAccess-kpiP22X6.js";
import { t as ff } from "./liveTv-BX8keT5i.js";
import { t as pf } from "./collections-DgotWqZw.js";
import { t as mf } from "./history-B4SkUPHs.js";
import { t as hf } from "./syncPlay-DryjoJP1.js";
import { n as gf, r as _f, t as ep } from "./libraries-7VJ8c8Zc.js";
import { n as tp, r as np, t as rp } from "./useSettingsPrefs-Aokv17N9.js";
import { i as ip, n as ap, r as op, t as sp } from "./plugins-Dhvo9RZr.js";
import { n as cp, r as lp, t as up } from "./maintenance-BdHOJS9Z.js";
import { t as dp } from "./hubDashboard-7G8I-wLy.js";
import { n as fp, t as pp } from "./media-query-BSZV7EI8.js";
import { t as mp } from "./LoginForm-CxpdfFbp.js";
import { t as hp } from "./SignupForm-C9cSj22O.js";
import { r as gp } from "./wireErrors-5kOR09Rr.js";
import { t as _p } from "./useMediaStore-Ce_GCQrP.js";
import { a as em, i as tm, n as nm, o as rm, r as im, t as am } from "./useUserItemDataStore-ClS2Xnsg.js";
import { a as om, i as sm, n as cm, r as lm, t as um } from "./libraries-BuJY9iaX.js";
import { n as dm, t as fm } from "./debounce-Cz3OzTuk.js";
import { i as pm, n as mm, o as hm, r as gm } from "./usePlayerStore-C6VYyGem.js";
import { n as _m, t as eh } from "./useThemesStore-DdU8vZG4.js";
import { t as th } from "./useOnline-BNl9otos.js";
import { n as nh, t as rh } from "./useNow-rr-491h2.js";
import { t as ih } from "./useResumeSync-HJO9IDYz.js";
import { t as ah } from "./HelpText-B9nGcGQs.js";
import { t as oh } from "./useAnchoredPlacement-BQatBxmG.js";
// src/components/ui/Sheet.vue?vue&type=script&setup=true&lang.ts
var sh = ["aria-labelledby"], ch = {
	key: 0,
	class: "phlix-sheet__header"
}, lh = ["id"], uh = { class: "phlix-sheet__body" }, dh = {
	key: 1,
	class: "phlix-sheet__footer"
}, fh = /*#__PURE__*/ q(/* @__PURE__ */ m({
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
		let { t: i } = K(), o = e, d = t, p = a(() => o.modelValue), m = O(null), h = F();
		function g() {
			d("update:modelValue", !1), d("close");
		}
		function _() {
			o.dismissible && g();
		}
		return G(m, p, {
			onEscape: () => o.dismissible ? (g(), !0) : !1,
			initialFocus: () => o.initialFocus
		}), (t, a) => (T(), s(n, { to: "body" }, [f(r, { name: `phlix-sheet-${e.side}` }, {
			default: L(() => [e.modelValue ? (T(), l("div", {
				key: 0,
				class: b(["phlix-sheet", `phlix-sheet--${e.side}`]),
				onPointerdown: z(_, ["self"])
			}, [u("aside", {
				ref_key: "panelEl",
				ref: m,
				class: "phlix-sheet__panel",
				role: "dialog",
				"aria-modal": "true",
				"aria-labelledby": e.title ? P(h) : void 0,
				tabindex: "-1"
			}, [
				e.title || !e.hideClose ? (T(), l("header", ch, [e.title ? (T(), l("h2", {
					key: 0,
					id: P(h),
					class: "phlix-sheet__title"
				}, M(e.title), 9, lh)) : c("", !0), e.hideClose ? c("", !0) : (T(), s(H, v({
					key: 1,
					name: "x",
					label: P(i)("common.close"),
					size: "sm"
				}, { [P(fe)]: "" }, { onClick: g }), null, 16, ["label"]))])) : c("", !0),
				u("div", uh, [A(t.$slots, "default", {}, void 0, !0)]),
				t.$slots.footer ? (T(), l("footer", dh, [A(t.$slots, "footer", {}, void 0, !0)])) : c("", !0)
			], 8, sh)], 34)) : c("", !0)]),
			_: 3
		}, 8, ["name"])]));
	}
}), [["__scopeId", "data-v-dfaa54e2"]]);
// src/composables/useHeaderHideOnScroll.ts
function ph(e) {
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
			}, n = null, i = I(e, (e) => {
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
var mh = { class: "shell" }, hh = {
	class: "shell__skip",
	href: "#main"
}, gh = { class: "shell__inner" }, _h = { class: "shell__brand" }, eg = ["aria-label"], tg = { class: "shell__actions" }, ng = {
	id: "main",
	tabindex: "-1",
	class: "shell__main"
}, rg = {
	key: 0,
	class: "shell__footer"
}, ig = /*#__PURE__*/ q(/* @__PURE__ */ m({
	__name: "AppLayout",
	setup(e) {
		let t = Y(), n = O(!1), r = O(null), { t: i } = K(), { isHidden: a } = ph(r);
		return (e, o) => (T(), l("div", mh, [
			u("a", hh, M(P(i)("shell.skipToContent")), 1),
			f(ce, { enabled: P(t).atmosphere }, null, 8, ["enabled"]),
			u("header", {
				ref_key: "barRef",
				ref: r,
				class: b(["shell__bar", { "is-hidden": P(a) }])
			}, [u("div", gh, [
				u("div", _h, [A(e.$slots, "logo", {}, () => [o[3] ||= u("span", { class: "shell__wordmark" }, [d("Phlix"), u("span", { class: "shell__dot" }, ".")], -1)], !0)]),
				u("nav", {
					class: "shell__nav",
					"aria-label": P(i)("shell.primaryNav")
				}, [A(e.$slots, "nav", {}, void 0, !0)], 8, eg),
				o[4] ||= u("span", { class: "shell__spacer" }, null, -1),
				u("div", tg, [A(e.$slots, "actions", {}, void 0, !0)]),
				e.$slots.nav ? (T(), s(H, {
					key: 0,
					class: "shell__hamburger",
					name: "menu",
					label: P(i)("shell.openMenu"),
					variant: "ghost",
					onClick: o[0] ||= (e) => n.value = !0
				}, null, 8, ["label"])) : c("", !0)
			])], 2),
			u("main", ng, [A(e.$slots, "default", {}, void 0, !0)]),
			e.$slots.footer ? (T(), l("footer", rg, [A(e.$slots, "footer", {}, void 0, !0)])) : c("", !0),
			f(fh, {
				modelValue: n.value,
				"onUpdate:modelValue": o[2] ||= (e) => n.value = e,
				side: "left",
				title: P(i)("shell.menu")
			}, {
				default: L(() => [u("nav", {
					class: "shell__drawer",
					onClick: o[1] ||= (e) => n.value = !1
				}, [A(e.$slots, "nav", {}, void 0, !0)])]),
				_: 3
			}, 8, ["modelValue", "title"])
		]));
	}
}), [["__scopeId", "data-v-d852cbda"]]), ag = {
	key: 0,
	class: "custody-starve",
	role: "status",
	"aria-live": "polite"
}, og = { class: "custody-starve__copy" }, sg = /*#__PURE__*/ q(/* @__PURE__ */ m({
	__name: "CustodyStarveBanner",
	setup(e) {
		let t = mn(), { t: n } = K(), r = a(() => t.syncPlayCustodyStarved || t.hubRelayCustodyStarved), i = O(!1);
		I(r, (e, t) => {
			e && !t && (i.value = !1);
		});
		let o = a(() => r.value && !i.value);
		return (e, t) => o.value ? (T(), l("div", ag, [
			f(X, {
				name: "alert",
				class: "custody-starve__icon"
			}),
			u("span", og, M(P(n)("shell.custodyStarveBanner")), 1),
			u("button", {
				type: "button",
				class: "custody-starve__dismiss",
				onClick: t[0] ||= (e) => i.value = !0
			}, M(P(n)("common.dismiss")), 1)
		])) : c("", !0);
	}
}), [["__scopeId", "data-v-78f27d2e"]]), cg = ["aria-label", "title"], lg = /*#__PURE__*/ q(/* @__PURE__ */ m({
	__name: "ThemeToggle",
	setup(e) {
		let t = Y(), { t: n } = K(), r = g(ae, null), i = [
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
		}, null, 8, ["name", "label"])) : d.value ? (T(), s(P(V), {
			key: 1,
			to: { name: "settings" },
			class: "phlix-themetoggle phlix-themetoggle--link",
			"aria-label": h.value,
			title: h.value
		}, {
			default: L(() => [f(X, { name: m.value }, null, 8, ["name"])]),
			_: 1
		}, 8, ["aria-label", "title"])) : (T(), l("span", {
			key: 2,
			class: "phlix-themetoggle phlix-themetoggle--inert",
			role: "button",
			tabindex: "0",
			"aria-disabled": "true",
			"aria-label": h.value,
			title: h.value
		}, [f(X, { name: m.value }, null, 8, ["name"])], 8, cg));
	}
}), [["__scopeId", "data-v-bfefba1b"]]);
function ug(e) {
	return e?.features?.profiles ?? e?.app !== "hub";
}
// src/app/shellPaths.ts
function dg(e) {
	return e?.routerBase ?? "/app";
}
// src/app/UserMenu.vue?vue&type=script&setup=true&lang.ts
var fg = ["aria-label", "aria-expanded"], pg = {
	key: 0,
	class: "usermenu__avatar"
}, mg = ["src", "alt"], hg = ["data-initials"], gg = ["aria-label"], _g = { class: "usermenu__head" }, e_ = { class: "usermenu__avatar usermenu__avatar--lg" }, t_ = ["src", "alt"], n_ = ["data-initials"], r_ = { class: "usermenu__name" }, i_ = /*#__PURE__*/ q(/* @__PURE__ */ m({
	__name: "UserMenu",
	setup(e) {
		let n = Z(), r = _n(), i = se(), o = g("phlixConfig", null), p = a(() => dg(o)), m = a(() => ug(o)), { t: h } = K(), { imgSrc: _ } = ir(), v = O(!1), y = O(null), b = O(null), x = a(() => n.user?.username || n.user?.name || n.user?.email || h("shell.account")), C = O(!1);
		function w(e) {
			let t = e.trim().split(/\s+/).filter(Boolean);
			return t.length === 0 ? "?" : t.length === 1 ? t[0].slice(0, 2).toUpperCase() : (t[0][0] + t[t.length - 1][0]).toUpperCase();
		}
		I(() => n.user?.avatar_url, () => {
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
		G(b, v, {
			lockScroll: !1,
			onEscape: () => (E(), !0)
		});
		function te(e, t) {
			e[(t + e.length) % e.length]?.focus();
		}
		function L(e) {
			let t = Array.from(b.value?.querySelectorAll("[role=\"menuitem\"]:not([disabled])") ?? []);
			if (t.length === 0) return;
			let n = t.indexOf(document.activeElement);
			switch (e.key) {
				case "ArrowDown":
					e.preventDefault(), te(t, n + 1);
					break;
				case "ArrowUp":
					e.preventDefault(), te(t, n === -1 ? -1 : n - 1);
					break;
				case "Home":
					e.preventDefault(), t[0]?.focus();
					break;
				case "End": e.preventDefault(), t[t.length - 1]?.focus();
			}
		}
		function R(e) {
			y.value && !y.value.contains(e.target) && E();
		}
		return I(v, (e) => {
			typeof document < "u" && (e ? document.addEventListener("pointerdown", R, !0) : document.removeEventListener("pointerdown", R, !0));
		}), S(() => {
			typeof document < "u" && document.removeEventListener("pointerdown", R, !0);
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
		}, [P(n).isLoggedIn ? (T(), l("span", pg, [P(n).user?.avatar_url && !C.value ? (T(), l("img", {
			key: 0,
			src: P(_)(P(n).user.avatar_url),
			alt: x.value,
			class: "usermenu__avatar-img",
			onError: r[0] ||= (e) => C.value = !0
		}, null, 40, mg)) : (T(), l("span", {
			key: 1,
			class: "usermenu__avatar-initials",
			"data-initials": w(x.value),
			"aria-hidden": "true"
		}, null, 8, hg))])) : (T(), s(X, {
			key: 1,
			name: "user"
		}))], 8, fg), v.value ? (T(), l("div", {
			key: 0,
			ref_key: "panelEl",
			ref: b,
			class: "usermenu__panel",
			role: "menu",
			"aria-label": P(h)("shell.account"),
			tabindex: "-1",
			onKeydown: L
		}, [P(n).isLoggedIn ? (T(), l(t, { key: 0 }, [
			u("div", _g, [u("span", e_, [P(n).user?.avatar_url && !C.value ? (T(), l("img", {
				key: 0,
				src: P(_)(P(n).user.avatar_url),
				alt: x.value,
				class: "usermenu__avatar-img",
				onError: r[2] ||= (e) => C.value = !0
			}, null, 40, t_)) : (T(), l("span", {
				key: 1,
				class: "usermenu__avatar-initials",
				"data-initials": w(x.value),
				"aria-hidden": "true"
			}, null, 8, n_))]), u("span", r_, M(x.value), 1)]),
			u("button", {
				type: "button",
				class: "usermenu__item",
				role: "menuitem",
				onClick: r[3] ||= (e) => D(`${p.value}/history`)
			}, [f(X, { name: "film" }), d(" " + M(P(h)("shell.watchHistory")), 1)]),
			u("button", {
				type: "button",
				class: "usermenu__item",
				role: "menuitem",
				"data-testid": "usermenu-playlists",
				onClick: r[4] ||= (e) => D(`${p.value}/playlists`)
			}, [f(X, { name: "list" }), d(" " + M(P(h)("shell.playlists")), 1)]),
			m.value ? (T(), l(t, { key: 0 }, [
				j.value ? (T(), l("button", {
					key: 0,
					type: "button",
					class: "usermenu__item",
					role: "menuitem",
					"data-testid": "usermenu-switch-profile",
					onClick: A
				}, [f(X, { name: "users" }), d(" " + M(P(h)("shell.switchProfile")), 1)])) : c("", !0),
				u("button", {
					type: "button",
					class: "usermenu__item",
					role: "menuitem",
					"data-testid": "usermenu-manage-profiles",
					onClick: r[5] ||= (e) => D(`${p.value}/profiles`)
				}, [f(X, { name: "settings" }), d(" " + M(P(h)("shell.manageProfiles")), 1)]),
				N.value ? (T(), l("button", {
					key: 1,
					type: "button",
					class: "usermenu__item",
					role: "menuitem",
					"data-testid": "usermenu-parental",
					onClick: F
				}, [f(X, { name: "lock" }), d(" " + M(P(h)("shell.parentalControls")), 1)])) : c("", !0)
			], 64)) : c("", !0),
			u("button", {
				type: "button",
				class: "usermenu__item",
				role: "menuitem",
				onClick: r[6] ||= (e) => D(`${p.value}/settings`)
			}, [f(X, { name: "settings" }), d(" " + M(P(h)("shell.settings")), 1)]),
			u("button", {
				type: "button",
				class: "usermenu__item",
				role: "menuitem",
				onClick: k
			}, [f(X, { name: "log-out" }), d(" " + M(P(h)("shell.signOut")), 1)])
		], 64)) : (T(), l("button", {
			key: 1,
			type: "button",
			class: "usermenu__item",
			role: "menuitem",
			onClick: r[7] ||= (e) => D(`${p.value}/login`)
		}, [f(X, { name: "user" }), d(" " + M(P(h)("shell.signIn")), 1)]))], 40, gg)) : c("", !0)], 512));
	}
}), [["__scopeId", "data-v-a7848e73"]]), a_ = { class: "pin-prompt__hint" }, o_ = {
	class: "pin-prompt__label",
	for: "pin-prompt-field"
}, s_ = [
	"disabled",
	"aria-describedby",
	"aria-invalid",
	"value"
], c_ = ["id"], l_ = { class: "pin-prompt__actions" }, u_ = /*#__PURE__*/ q(/* @__PURE__ */ m({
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
		let n = e, r = t, i = _n(), { t: o } = K(), p = O(""), m = O(!1), h = O(""), g = O(null), _ = a(() => `pin-prompt-error-${n.profileId || "none"}`), v = a(() => p.value.length > 0 && !m.value);
		I(() => n.modelValue, (e) => {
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
			default: L(() => [u("form", {
				class: "pin-prompt",
				onSubmit: z(b, ["prevent"])
			}, [
				u("p", a_, M(P(o)("profiles.pinHint", { name: e.profileName })), 1),
				u("label", o_, M(P(o)("profiles.pinLabel")), 1),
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
				}, null, 40, s_),
				h.value ? (T(), l("p", {
					key: 0,
					id: _.value,
					class: "pin-prompt__error",
					"data-testid": "pin-prompt-error",
					role: "alert",
					"aria-live": "assertive"
				}, M(h.value), 9, c_)) : c("", !0),
				u("div", l_, [f(ra, {
					variant: "ghost",
					type: "button",
					disabled: m.value,
					onClick: x
				}, {
					default: L(() => [d(M(P(o)("profiles.cancel")), 1)]),
					_: 1
				}, 8, ["disabled"]), f(ra, {
					type: "submit",
					variant: "solid",
					loading: m.value,
					disabled: !v.value
				}, {
					default: L(() => [d(M(P(o)("profiles.pinUnlock")), 1)]),
					_: 1
				}, 8, ["loading", "disabled"])])
			], 32)]),
			_: 1
		}, 8, ["model-value", "title"]));
	}
}), [["__scopeId", "data-v-8e5e15e2"]]), d_ = ["aria-label"], f_ = { class: "whos__inner" }, p_ = { class: "whos__title" }, m_ = {
	key: 0,
	class: "whos__states",
	"data-testid": "whos-loading",
	"aria-live": "polite"
}, h_ = { class: "whos__state-text" }, g_ = {
	key: 1,
	class: "whos__states",
	"data-testid": "whos-error",
	role: "alert"
}, __ = { class: "whos__state-text" }, e1 = {
	key: 2,
	class: "whos__grid"
}, t1 = [
	"disabled",
	"data-testid",
	"onClick"
], n1 = {
	class: "whos__avatar",
	"aria-hidden": "true"
}, r1 = ["src"], i1 = {
	key: 1,
	class: "whos__avatar-initials"
}, a1 = { class: "whos__name" }, o1 = {
	key: 0,
	class: "whos__active-badge"
}, s1 = {
	key: 3,
	class: "whos__inline-error",
	role: "alert"
}, c1 = /*#__PURE__*/ q(/* @__PURE__ */ m({
	__name: "WhoIsWatching",
	setup(e) {
		let n = _n(), r = Z(), i = se(), { t: o } = K(), s = g("phlixConfig", null), d = a(() => {
			let e = n.error ?? "", t = n.errorCode;
			if (t === null) return e;
			if (sr(t)) return gr(t, s?.locale, e);
			let r = o(t);
			return r === t ? e : r;
		}), { imgSrc: p } = ir(), m = a(() => n.loading && !n.loaded), h = a(() => n.loaded === !1 && n.error !== null), _ = O(null), v = O(!0);
		function x() {
			r.logout();
		}
		G(_, v, { onEscape: () => h.value ? (x(), !0) : !1 }), I(() => n.loaded, (e) => {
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
		}, [u("div", f_, [
			u("h1", p_, M(P(o)("profiles.whoIsWatching")), 1),
			m.value ? (T(), l("div", m_, [r[3] ||= u("span", {
				class: "whos__spinner",
				"aria-hidden": "true"
			}, null, -1), u("p", h_, M(P(o)("profiles.loading")), 1)])) : h.value ? (T(), l("div", g_, [
				u("p", __, M(d.value), 1),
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
			])) : (T(), l("ul", e1, [(T(!0), l(t, null, k(P(n).profiles, (e) => (T(), l("li", {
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
				u("span", n1, [e.avatar_url ? (T(), l("img", {
					key: 0,
					src: P(p)(e.avatar_url),
					alt: "",
					class: "whos__avatar-img"
				}, null, 8, r1)) : (T(), l("span", i1, M(S(e.name)), 1))]),
				u("span", a1, M(e.name), 1),
				e.is_active ? (T(), l("span", o1, M(P(o)("profiles.active")), 1)) : c("", !0)
			], 10, t1)]))), 128))])),
			P(n).error && P(n).loaded ? (T(), l("p", s1, M(d.value), 1)) : c("", !0),
			f(u_, {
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
		])], 8, d_));
	}
}), [["__scopeId", "data-v-9d3b6003"]]), l1 = ["aria-label"], u1 = [
	"role",
	"onPointerenter",
	"onPointerleave",
	"onFocusin",
	"onFocusout"
], d1 = { class: "phlix-toast__content" }, f1 = {
	key: 0,
	class: "phlix-toast__title"
}, p1 = { class: "phlix-toast__message" }, m1 = ["onClick"], h1 = 0, g1 = /*#__PURE__*/ q(/* @__PURE__ */ m({
	__name: "ToastHost",
	props: { position: { default: "bottom" } },
	setup(e) {
		let { t: r } = K(), a = oa(), o = {
			neutral: "info",
			success: "success",
			warning: "alert",
			error: "error",
			info: "info"
		}, d = (e) => e.icon ?? o[e.tone];
		return C(() => {
			h1++;
		}), S(() => {
			h1--;
		}), (o, p) => (T(), s(n, { to: "body" }, [u("div", {
			class: b(["phlix-toasts", `phlix-toasts--${e.position}`]),
			role: "region",
			"aria-label": P(r)("common.notifications")
		}, [f(i, { name: "phlix-toast" }, {
			default: L(() => [(T(!0), l(t, null, k(P(a).toasts, (e) => (T(), l("div", {
				key: e.id,
				class: b(["phlix-toast", `phlix-toast--${e.tone}`]),
				role: e.tone === "error" ? "alert" : "status",
				onPointerenter: (t) => P(a).hold(e.id, "pointer"),
				onPointerleave: (t) => P(a).release(e.id, "pointer"),
				onFocusin: (t) => P(a).hold(e.id, "focus"),
				onFocusout: (t) => P(a).release(e.id, "focus")
			}, [
				f(X, {
					name: d(e),
					class: "phlix-toast__icon"
				}, null, 8, ["name"]),
				u("div", d1, [e.title ? (T(), l("p", f1, M(e.title), 1)) : c("", !0), u("p", p1, M(e.message), 1)]),
				e.action ? (T(), l("button", {
					key: 0,
					type: "button",
					class: "phlix-toast__action",
					onClick: (t) => {
						e.action.onClick(), P(a).dismiss(e.id);
					}
				}, M(e.action.label), 9, m1)) : c("", !0),
				f(H, {
					name: "x",
					label: P(r)("common.dismiss"),
					size: "sm",
					class: "phlix-toast__close",
					onClick: (t) => P(a).dismiss(e.id)
				}, null, 8, ["label", "onClick"])
			], 42, u1))), 128))]),
			_: 1
		})], 10, l1)]));
	}
}), [["__scopeId", "data-v-835da51e"]]);
// src/composables/useCommandPaletteHotkey.ts
function _1() {
	let e = mo(), t = (t) => {
		!t.metaKey && !t.ctrlKey || t.altKey || t.key !== "k" && t.key !== "K" || (t.preventDefault(), e.togglePalette());
	};
	typeof document < "u" && typeof document.addEventListener == "function" && (document.addEventListener("keydown", t), w(() => document.removeEventListener("keydown", t)));
}
// src/composables/useIdleScreensaver.ts
function e0() {
	let e = Y(), t = g("phlixConfig", null), n = O(!1), r = Date.now(), i = a(() => ms(e.screensaverDelaySeconds));
	function o() {
		r = Date.now();
	}
	if (typeof window < "u") {
		let a = (e) => {
			r = Date.now(), n.value && (e.type === "keydown" ? (e.stopImmediatePropagation(), e.preventDefault(), n.value = !1) : e.type === "pointermove" && (n.value = !1));
		};
		for (let e of hs) window.addEventListener(e, a, {
			capture: !0,
			passive: !1
		});
		let s = () => {
			document.visibilityState === "visible" && o();
		};
		document.addEventListener("visibilitychange", s);
		let c = setInterval(() => {
			n.value = ls({
				enabled: fs(t?.features) && e.screensaver === !0,
				visible: document.hidden !== !0,
				mediaPlaying: gs(document),
				layerDepth: le(),
				fieldFocused: is(document.activeElement),
				elapsedMs: rs(Date.now(), r),
				delayMs: i.value * 1e3
			});
		}, ns);
		w(() => {
			clearInterval(c), document.removeEventListener("visibilitychange", s);
			for (let e of hs) window.removeEventListener(e, a, { capture: !0 });
		});
	}
	return {
		active: D(n),
		delaySeconds: D(i),
		touch: o,
		dismiss: function() {
			n.value = !1, o();
		}
	};
}
// src/composables/usePreconnect.ts
function t0(e, t) {
	let n = (e ?? "").trim(), r;
	if (!n) return null;
	try {
		r = t ? new URL(n, t) : new URL(n);
	} catch {
		return null;
	}
	return r.protocol === "http:" || r.protocol === "https:" ? r.origin : null;
}
function n0(e) {
	let t = t0(e.documentOrigin) ?? void 0, n = (e.imageOrigin ?? "").trim() || (e.apiBase ?? "").trim();
	if (!n) return null;
	let r = t0(n, t);
	return !r || t && r === t ? null : r;
}
function r0(e, t) {
	let n = document.head.querySelectorAll(`link[rel~="${e}"]`);
	for (let e of Array.from(n)) if (t0(e.href) === t) return !0;
	return !1;
}
function i0(e, t, n, r) {
	if (r0(e, t)) return;
	let i = document.createElement("link");
	i.rel = e, i.href = t, n && (i.crossOrigin = "anonymous"), document.head.appendChild(i), r.push(i);
}
function a0(e, t = {}) {
	if (typeof document > "u" || typeof window > "u") return;
	let n = t0(window.location?.origin), r = Array.isArray(e) ? e : e == null ? [] : [e], i = [], a = /* @__PURE__ */ new Set();
	for (let e of r) {
		let r = t0(e);
		r && (n && r === n || a.has(r) || (a.add(r), i0("preconnect", r, t.crossOrigin === !0, i), i0("dns-prefetch", r, !1, i)));
	}
	i.length && w(() => {
		for (let e of i) e.remove();
		i.length = 0;
	});
}
// src/composables/spatial-nav.ts
function o0(e) {
	return {
		x: (e.left + e.right) / 2,
		y: (e.top + e.bottom) / 2
	};
}
var s0 = .5, c0 = 2, l0 = 1e6;
function u0(e, t, n, r) {
	return e < r && n < t;
}
function d0(e, t, n) {
	let r = o0(e), i = null, a = 1e400;
	for (let o of n) {
		let n = o0(o.rect), s, c, l;
		switch (t) {
			case "right":
				if (n.x <= r.x + s0) continue;
				s = n.x - r.x, c = Math.abs(n.y - r.y), l = u0(e.top, e.bottom, o.rect.top, o.rect.bottom);
				break;
			case "left":
				if (n.x >= r.x - s0) continue;
				s = r.x - n.x, c = Math.abs(n.y - r.y), l = u0(e.top, e.bottom, o.rect.top, o.rect.bottom);
				break;
			case "down":
				if (n.y <= r.y + s0) continue;
				s = n.y - r.y, c = Math.abs(n.x - r.x), l = u0(e.left, e.right, o.rect.left, o.rect.right);
				break;
			case "up":
				if (n.y >= r.y - s0) continue;
				s = r.y - n.y, c = Math.abs(n.x - r.x), l = u0(e.left, e.right, o.rect.left, o.rect.right);
		}
		let u = s + c0 * c;
		l && (u -= l0), (u < a || u === a && (i === null || o.id < i.id)) && (a = u, i = o);
	}
	return i;
}
// src/composables/useSpatialNav.ts
var f0 = {
	up: ["ArrowUp"],
	down: ["ArrowDown"],
	left: ["ArrowLeft"],
	right: ["ArrowRight"]
};
function p0(e) {
	return {
		left: e.left,
		top: e.top,
		right: e.right,
		bottom: e.bottom
	};
}
function m0(e) {
	return e.width <= 0 && e.height <= 0;
}
function h0() {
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
function g0(e = {}) {
	let t = {
		...f0,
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
			if (m0(a)) continue;
			let o = String(n++);
			e.push({
				id: o,
				rect: p0(a)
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
		for (let n of ue(e)) t.add(n);
		let n = [], r = /* @__PURE__ */ new Map(), a = 0;
		for (let e of t) {
			let t = i(e);
			if (m0(t)) continue;
			let o = String(a++);
			n.push({
				id: o,
				rect: p0(t)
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
			if (!m0(e)) return p0(e);
		}
		if (t && Q.has(t)) {
			let e = i(t);
			if (!m0(e)) return p0(e);
		}
		if (t && t !== document.body && t !== document.documentElement) {
			let e = i(t);
			if (!m0(e) && function(e) {
				return typeof window > "u" ? !1 : e.left < window.innerWidth && e.right > 0 && e.top < window.innerHeight && e.bottom > 0;
			}(p0(e))) return p0(e);
		}
		return null;
	}
	function l(t, n = null) {
		let { candidates: r, byId: i } = n ? s(n) : o();
		if (r.length === 0) return e.onEdge?.(t), !1;
		let a = c(n);
		if (!a) return e.onEdge?.(t), !1;
		let l = typeof document < "u" ? document.activeElement : null, u = d0(a, t, l ? r.filter((e) => i.get(e.id) !== l) : r);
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
		if (!N(e.enabled ?? !1) || t.defaultPrevented || t.ctrlKey || t.metaKey || t.altKey || ic(t.target)) return;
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
			h0()[0]?.focus();
		},
		layerDepth: () => U.depth(),
		clearLayerFocus: () => U.clear(),
		registry: Q
	};
}
var _0 = /^[A-Za-z][A-Za-z0-9_-]*$/, ev = "data-focus-id", tv = "a[href], button, input, select, textarea, [tabindex]:not([tabindex=\"-1\"])";
function nv(e) {
	for (let t = 0; t < e.length; t += 1) {
		let n = e.charCodeAt(t);
		if (n <= 31 || n === 127) return !0;
	}
	return !1;
}
function rv(e) {
	return e.trim() === "" || nv(e) ? null : `[${ev}="${e.replace(/\\/g, "\\\\").replace(/"/g, "\\\"")}"]`;
}
function iv(e) {
	let t = e.tagName.toLowerCase(), n = e.parentElement;
	if (!n) return t;
	let r = 0, i = 0;
	for (let t of n.children) t.tagName === e.tagName && (r += 1, t === e && (i = r));
	return r > 1 ? `${t}:nth-of-type(${i})` : t;
}
function av() {
	if (typeof document > "u") return null;
	let e = document.activeElement;
	if (!(e instanceof HTMLElement) || e === document.body || e === document.documentElement) return null;
	let t = [], n = e;
	for (; n && n !== document.body;) {
		t.unshift(iv(n));
		let e = n.getAttribute(ev);
		if (e !== null) {
			let n = rv(e);
			if (n !== null) return n + (t.length > 1 ? " > " + t.slice(1).join(" > ") : "");
		}
		if (n.id && _0.test(n.id)) return "#" + n.id + (t.length > 1 ? " > " + t.slice(1).join(" > ") : "");
		n = n.parentElement;
	}
	return t.length > 0 ? t.join(" > ") : null;
}
function ov(e) {
	if (typeof document > "u") return !1;
	let t;
	try {
		t = document.querySelector(e);
	} catch {
		return !1;
	}
	if (!t) return !1;
	let n = (t.matches(tv) ? t : t.querySelector(tv)) ?? t;
	n.focus();
	let r = n;
	return typeof r.scrollIntoViewIfNeeded == "function" ? r.scrollIntoViewIfNeeded(!0) : typeof n.scrollIntoView == "function" && n.scrollIntoView({
		block: "nearest",
		inline: "nearest"
	}), !0;
}
// src/utils/commandPaletteChord.ts
var sv = /Macintosh|Mac OS X|iPhone|iPad|iPod/;
function cv(e) {
	return function(e) {
		let t = e ?? (typeof navigator < "u" ? navigator.userAgent : "");
		return sv.test(t);
	}(e) ? "⌘K" : "Ctrl+K";
}
// src/app/PhlixApp.vue?vue&type=script&setup=true&lang.ts
var lv = ["src", "alt"], uv = { class: "brand-wordmark" }, dv = {
	key: 1,
	class: "brand-tagline"
}, fv = ["aria-expanded"], pv = /*#__PURE__*/ q(/* @__PURE__ */ m({
	__name: "PhlixApp",
	setup(e) {
		sa();
		let n = mo(), r = se(), i = oe(), { t: o } = K(), m = oa(), _ = ee(null), v = null;
		I(() => i.meta?.fullBleed === !0, (e) => {
			e && (v || (v = import("./usePlayerUiStore-DhKUwoxd.js").then((e) => e.n).then((e) => e.usePlayerUiStore()), v.then((e) => {
				_.value = e;
			})));
		}, { immediate: !0 });
		let y = a(() => i.meta?.fullBleed === !0 && _.value?.theaterActive === !0);
		if (_1(), typeof window < "u") {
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
		let x = p(() => import("./CommandPalette-BdIjBqmd.js")), S = p(() => import("./MiniPlayer-CkMnDGYT.js")), C = p(() => import("./ScreensaverOverlay-Be_yJbKp.js")), { active: D, dismiss: O } = e0();
		function A(e) {
			r.push({
				name: "player",
				params: { id: e }
			});
		}
		let F = g("phlixConfig", null), te = Y(), z = F?.spatialNav;
		g0({
			enabled: z ? () => N(z.enabled ?? !0) : () => te.tv,
			keymap: z?.keymap,
			onEdge: z?.onEdge
		}), a0(n0({
			imageOrigin: F?.imageOrigin ?? null,
			apiBase: F?.apiBase ?? null,
			documentOrigin: typeof window < "u" ? window.location.origin : null
		}));
		let B = Z(), re = _n(), ie = a(() => ug(F));
		I(() => B.isLoggedIn && ie.value, (e) => {
			e && re.load();
		}, { immediate: !0 });
		let ae = h(), ce = null;
		function le() {
			return ce ||= Promise.all([import("./useResumeSync-HJO9IDYz.js").then((e) => e.n), Promise.resolve().then(() => u6)]).then(([e, t]) => {
				let n = () => ({
					syncResume: e.useResumeSync().syncResume,
					reporter: t.useResumeReporter()
				});
				if (ae?.active) {
					let e = ae.run(n);
					if (e) return e;
				}
				return n();
			});
		}
		let ue = F?.features?.resumeSync ?? F?.app !== "hub";
		I(() => B.isLoggedIn, (e) => {
			e && le().then((e) => {
				ue && e.syncResume();
			});
		}, { immediate: !0 }), E("resumeReporter", {
			report: (e) => le().then((t) => t.reporter.report(e)),
			finish: () => le().then((e) => e.reporter.finish()),
			reportFinal: () => le().then((e) => e.reporter.reportFinal())
		});
		let U = a(() => F?.branding ?? {}), de = a(() => U.value.wordmark ?? "Phlix"), W = ts();
		function fe(e) {
			if (!W.loaded) return !1;
			let t = Array.isArray(e) ? e : [e];
			return W.items.some((e) => t.includes(e.type));
		}
		function G(e) {
			return (!e.requiresAdmin || B.isAdmin) && (!e.requiresLibraryType || fe(e.requiresLibraryType));
		}
		let pe = a(() => (F?.menu ?? []).filter((e) => G(e)));
		function q(e) {
			return (e.children ?? []).filter((e) => G(e));
		}
		function me(e) {
			if (e.to) {
				r.push(e.to);
				return;
			}
			let t = e.href ? sc(e.href) : void 0;
			t && (e.target === "_blank" ? window.open(t, "_blank", "noopener,noreferrer") : window.location.assign(t));
		}
		let he = a(() => {
			var e = F;
			return e?.home ?? dg(e);
		}), J = a(() => dg(F)), ge = a(() => (F?.menu ?? []).some((e) => e.libraryLinks || e.requiresLibraryType || (e.children ?? []).some((e) => e.requiresLibraryType))), _e = ac();
		return I(() => B.isLoggedIn && ge.value ? _e.value : null, (e) => {
			e !== null && W.load(e);
		}, { immediate: !0 }), (e, r) => (T(), s(ig, { class: b({ "shell--flush": y.value }) }, {
			logo: L(() => [R((T(), s(P(V), {
				to: he.value,
				class: "brand"
			}, {
				default: L(() => [
					U.value.logoSrc ? (T(), l("img", {
						key: 0,
						src: U.value.logoSrc,
						alt: U.value.logoAlt ?? de.value,
						class: "brand-logo"
					}, null, 8, lv)) : c("", !0),
					u("span", uv, [d(M(de.value), 1), r[1] ||= u("span", { class: "brand-dot" }, ".", -1)]),
					U.value.tagline ? (T(), l("span", dv, M(U.value.tagline), 1)) : c("", !0)
				]),
				_: 1
			}, 8, ["to"])), [[P($)]])]),
			nav: L(() => [pe.value.length ? (T(!0), l(t, { key: 0 }, k(pe.value, (e) => (T(), l(t, { key: e.id }, [q(e).length ? (T(), s(ia, {
				key: 0,
				items: function(e) {
					return q(e).map((e) => ({
						key: e.id,
						label: e.label,
						disabled: !(e.to || e.href && sc(e.href)),
						onClick: () => me(e)
					}));
				}(e)
			}, {
				default: L(({ open: t }) => [R((T(), l("button", {
					type: "button",
					class: b(["nav-link nav-link--group", { "nav-link--group-open": t }]),
					"aria-haspopup": "menu",
					"aria-expanded": t ? "true" : "false"
				}, [e.icon ? (T(), s(X, {
					key: 0,
					name: e.icon,
					class: "nav-link-icon"
				}, null, 8, ["name"])) : c("", !0), d(" " + M(e.label), 1)], 10, fv)), [[P($)]])]),
				_: 2
			}, 1032, ["items"])) : function(e) {
				return !!e.children?.length;
			}(e) ? c("", !0) : (T(), l(t, { key: 1 }, [R((T(), s(j(e.href ? "a" : P(V)), {
				to: e.href ? void 0 : e.to,
				href: e.href ? P(sc)(e.href) : void 0,
				target: e.href ? e.target : void 0,
				rel: e.href && e.target === "_blank" ? "noopener noreferrer" : void 0,
				class: "nav-link"
			}, {
				default: L(() => [e.icon ? (T(), s(X, {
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
			])), [[P($)]]), (T(!0), l(t, null, k(e.libraryLinks ? P(W).items : [], (t) => R((T(), s(P(V), {
				key: `${e.id}-${t.id}`,
				to: {
					name: "library",
					params: { id: t.id }
				},
				class: "nav-link nav-link--sub"
			}, {
				default: L(() => [d(M(t.name), 1)]),
				_: 2
			}, 1032, ["to"])), [[P($)]])), 128))], 64))], 64))), 128)) : (T(), l(t, { key: 1 }, [
				R((T(), s(P(V), {
					to: he.value,
					class: "nav-link"
				}, {
					default: L(() => [d(M(P(o)("shell.browse")), 1)]),
					_: 1
				}, 8, ["to"])), [[P($)]]),
				R((T(), s(P(V), {
					to: `${J.value}/recommendations`,
					class: "nav-link"
				}, {
					default: L(() => [d(M(P(o)("shell.recommendations")), 1)]),
					_: 1
				}, 8, ["to"])), [[P($)]]),
				R((T(), s(P(V), {
					to: `${J.value}/explore`,
					class: "nav-link"
				}, {
					default: L(() => [d(M(P(o)("shell.explore")), 1)]),
					_: 1
				}, 8, ["to"])), [[P($)]]),
				R((T(), s(P(V), {
					to: `${J.value}/syncplay`,
					class: "nav-link"
				}, {
					default: L(() => [d(M(P(o)("syncplay.syncPlay")), 1)]),
					_: 1
				}, 8, ["to"])), [[P($)]]),
				R((T(), s(P(V), {
					to: `${J.value}/music`,
					class: "nav-link"
				}, {
					default: L(() => [d(M(P(o)("music.nav")), 1)]),
					_: 1
				}, 8, ["to"])), [[P($)]]),
				R((T(), s(P(V), {
					to: `${J.value}/playlists`,
					class: "nav-link"
				}, {
					default: L(() => [d(M(P(o)("shell.playlists")), 1)]),
					_: 1
				}, 8, ["to"])), [[P($)]]),
				R((T(), s(P(V), {
					to: `${J.value}/settings`,
					class: "nav-link"
				}, {
					default: L(() => [d(M(P(o)("shell.settings")), 1)]),
					_: 1
				}, 8, ["to"])), [[P($)]])
			], 64))]),
			actions: L(() => [
				R(f(H, {
					name: "search",
					label: P(o)("shell.openCommandPalette", { chord: P(cv)() }),
					variant: "ghost",
					onClick: r[0] ||= (e) => P(n).openPalette()
				}, null, 8, ["label"]), [[P($)]]),
				f(lg),
				P(B).isAdmin ? (T(), s(aa, { key: 0 })) : c("", !0),
				f(i_)
			]),
			default: L(() => [
				y.value ? c("", !0) : (T(), s(sg, { key: 0 })),
				f(P(ne)),
				P(re).gateOpen || P(re).arming && !P(re).loaded ? (T(), s(c1, { key: 1 })) : c("", !0),
				P(n).open ? (T(), s(P(x), { key: 2 })) : c("", !0),
				P(B).isLoggedIn ? (T(), s(P(S), {
					key: 3,
					onExpand: A
				})) : c("", !0),
				f(g1),
				P(D) ? (T(), s(P(C), {
					key: 4,
					onDismiss: P(O)
				}, null, 8, ["onDismiss"])) : c("", !0)
			]),
			_: 1
		}, 8, ["class"]));
	}
}), [["__scopeId", "data-v-63964d0c"]]), mv = { class: "phlix-not-found" }, hv = /*#__PURE__*/ q(/* @__PURE__ */ m({
	__name: "NotFoundPage",
	setup(e) {
		let { t } = K(), n = se();
		function r() {
			n.hasRoute("browse") ? n.replace({ name: "browse" }) : n.replace("/");
		}
		return (e, n) => (T(), l("div", mv, [f(cc, {
			icon: "search",
			title: P(t)("notFound.title"),
			description: P(t)("notFound.description")
		}, {
			actions: L(() => [f(ra, {
				variant: "solid",
				size: "sm",
				onClick: r
			}, {
				default: L(() => [d(M(P(t)("notFound.goHome")), 1)]),
				_: 1
			})]),
			_: 1
		}, 8, ["title", "description"])]));
	}
}), [["__scopeId", "data-v-c6233715"]]), gv = "1.1.2", _v = null, ey = [
	"login",
	"signup",
	"connect"
], ty = /dynamically imported module|importing a module script failed|preload css|loading chunk|chunkloaderror/i;
function ny(e, t, n = !1, r = { name: "browse" }) {
	let i = typeof e.name == "string" ? e.name : "";
	return ey.includes(i) || e.meta?.public === !0 ? !0 : t ? e.meta?.requiresAdmin === !0 && !n ? r : !0 : {
		name: "login",
		query: e.fullPath ? { redirect: e.fullPath } : {}
	};
}
var ry = "mcp-tokens", iy = "mcp-tokens", ay = "/app", oy = "/player/:id";
function sy(e = ay, t) {
	return {
		id: ry,
		label: fl(t)("nav.mcpTokens"),
		icon: "key",
		to: `${e}/${iy}`
	};
}
var cy = "library", ly = "music", uy = "music";
function dy(e, t, n = !0) {
	return e.name === ly || e.name !== cy || !n || t !== uy ? null : { name: ly };
}
function fy(e, t) {
	var n;
	let r = e.meta?.title;
	if (typeof r == "string" && r) return t(r);
	let i = (n = typeof e.name == "string" ? e.name : "") ? _v?.(n) ?? null : null;
	return i ? t("shell.navAdminGroup", { label: i }) : null;
}
function py(e, t) {
	if (e !== "hub" || t === null || t === "") return "";
	let n;
	try {
		n = new URL(t);
	} catch {
		return console.warn(`[phlix-ui] mediaDirectBaseFor: rejected currentServerUrl (${t}) — not an absolute URL (phlix-ui-shell-044); media falls back to the relay/api base.`), "";
	}
	return n.protocol !== "https:" && n.protocol !== "http:" ? (console.warn(`[phlix-ui] mediaDirectBaseFor: rejected currentServerUrl (${t}) — scheme ${n.protocol} is not https:/http: (phlix-ui-shell-044); media falls back to the relay/api base.`), "") : t.replace(/\/+$/, "");
}
function my(e) {
	let t = e.routerBase ?? "/app", n = [
		{
			path: t === "" ? "/" : t,
			name: "browse",
			meta: { title: "shell.browse" },
			component: () => import("./BrowsePage-BueNNcpm.js")
		},
		{
			path: `${t}/media/:id`,
			name: "media",
			component: () => import("./MediaDetailPage-1eAVcTcj.js")
		},
		{
			path: `${t}/media/:id/season/:season`,
			name: "season",
			component: () => import("./SeasonPage-LzCYeP_X.js")
		},
		{
			path: `${t}/library/:id`,
			name: "library",
			component: () => import("./LibraryPage-Dgt0xgVr.js")
		},
		{
			path: `${t}${oy}`,
			name: "player",
			meta: { fullBleed: !0 },
			component: () => import("./PlayerPage-C810HDXa.js")
		},
		{
			path: `${t}/login`,
			name: "login",
			meta: { title: "auth.loginTitle" },
			component: () => import("./LoginPage-9zCn-W0L.js")
		},
		{
			path: `${t}/signup`,
			name: "signup",
			meta: { title: "auth.signupTitle" },
			component: () => import("./SignupPage-TNC9fbTL.js")
		},
		{
			path: `${t}/connect`,
			name: "connect",
			meta: { title: "connect.title" },
			component: () => import("./ConnectPage-C0eF7uQS.js")
		},
		{
			path: `${t}/settings`,
			name: "settings",
			meta: { title: "settings.title" },
			component: () => import("./SettingsPage-DYYX0XBi.js")
		},
		{
			path: `${t}/explore`,
			name: "explore",
			meta: { title: "explore.title" },
			component: () => import("./ExplorePage-CzGInC7K.js")
		},
		{
			path: `${t}/recommendations`,
			name: "recommendations",
			meta: { title: "recommendations.title" },
			component: () => import("./RecommendationsPage-BX9VmTt2.js")
		},
		{
			path: `${t}/history`,
			name: "history",
			meta: { title: "history.title" },
			component: () => import("./WatchHistoryPage-D2NzFEYW.js")
		},
		{
			path: `${t}/syncplay`,
			name: "syncplay",
			meta: { title: "syncplay.syncPlay" },
			component: () => import("./SyncPlayPage-C3psgKV0.js")
		},
		{
			path: `${t}/music`,
			name: "music",
			meta: { title: "music.title" },
			component: () => import("./MusicLibraryPage-BUxTgzDW.js")
		},
		{
			path: `${t}/parental`,
			name: "parental",
			meta: { title: "parental.title" },
			component: () => import("./ParentalControlsPage-D6pQzh7I.js")
		},
		{
			path: `${t}/profiles`,
			name: "profiles",
			meta: { title: "profiles.manageTitle" },
			component: () => import("./ProfilesPage-BEVe5wKt.js")
		},
		{
			path: `${t}/playlists`,
			name: "playlists",
			component: () => import("./PlaylistsPage-DnoBbp_s.js")
		},
		{
			path: `${t}/playlists/:id`,
			name: "playlist",
			component: () => import("./PlaylistDetailPage-C_7kDksG.js")
		}
	];
	return e.app === "hub" && n.push({
		path: `${t}/${iy}`,
		name: ry,
		meta: { title: "mcpTokens.title" },
		component: () => import("./McpTokensPage-3XQCoYNC.js")
	}), e.extraRoutes && n.push(...e.extraRoutes), n.push({
		path: `${t}/:pathMatch(.*)*`,
		name: "catchall",
		meta: { public: !0 },
		component: hv
	}), n;
}
function hy(e) {
	typeof window < "u" && (window.__PHLIX_UI_VERSION__ = gv);
	let t = typeof window < "u" ? window.__PHLIX__ : void 0, n = {
		...typeof window < "u" && window.__PHLIX__ ? window.__PHLIX__ : {
			app: "server",
			apiBase: "",
			routerBase: ay,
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
	st(r), ca(n.defaultTheme, n.defaultTv);
	let i = O(typeof document < "u" && document.documentElement.getAttribute("data-tv") === "true"), s = n.spatialNav !== void 0;
	i.value && n.spatialNav === void 0 && (n.spatialNav = { enabled: () => i.value });
	let c = /* @__PURE__ */ new Map();
	al(n.branding?.wordmark), pe(n.locale);
	let l = fl(n.messages), u = B();
	if (!gt()) {
		let e = Y(u);
		n.defaultTheme && (e.theme = n.defaultTheme), n.defaultTv !== void 0 && (e.tv = n.defaultTv);
	}
	let d = re({
		history: ie(),
		routes: my(n),
		scrollBehavior(e, t, n) {
			if (i.value && n !== null) {
				let t = c.get(e.fullPath);
				t !== void 0 && function(e) {
					return typeof requestAnimationFrame == "function" ? new Promise((t) => {
						requestAnimationFrame(() => t(ov(e)));
					}) : Promise.resolve(ov(e));
				}(t);
			}
			return n ?? { top: 0 };
		}
	}), f = n.home ? { path: n.home } : { name: "browse" }, p = hc(u);
	if (p.configure(n.onConnectionChange ?? null), n.hubRelay) try {
		pn(n.hubRelay);
	} catch (e) {
		console.warn("[phlix-ui] hub relay bootstrap failed — continuing without the relay.", e);
	}
	let m = () => p.apiBase || n.apiBase, h = uc(u), g = a(() => function(e, t, n) {
		return e === "hub" && n ? `${t}/api/v1/servers/${n}/proxy` : t;
	}(n.app, m(), h.currentServerId)), _ = a(() => py(n.app, h.currentServerUrl));
	function v(e) {
		if (e.name !== cy) return !0;
		let t = e.params.id, n = Array.isArray(t) ? t[0] : t;
		if (!n) return !0;
		let r = ts(u);
		return r.loaded ? dy(e, r.byId(n)?.type, d.hasRoute(ly)) ?? !0 : (r.load(g.value).catch(() => void 0), !0);
	}
	d.beforeEach(async (e, t) => {
		if (i.value && t.matched.length > 0) {
			let e = av();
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
		let a = Z(u), o;
		return e.meta?.requiresAdmin === !0 ? a.isLoggedIn === !0 && a.user === null ? (o = ny(e, !0, !0, f), a.init().then(() => {
			if (d.currentRoute.value.fullPath !== e.fullPath) return;
			let t = ny(e, a.isLoggedIn, a.isAdmin, f);
			t !== !0 && d.replace(t).catch(() => void 0);
		}).catch(() => void 0)) : (await a.init(), o = ny(e, a.isLoggedIn, a.isAdmin, f)) : a.isLoggedIn === !0 ? (a.init().catch(() => void 0), o = ny(e, !0, !1, f)) : (await a.init(), o = ny(e, a.isLoggedIn, a.isAdmin, f)), o === !0 ? v(e) : o;
	}), d.afterEach((e) => {
		ol(fy(e, l));
	});
	let y = !1, b = !1;
	d.onError((e) => {
		(typeof e == "string" ? ty.test(e) : e instanceof Error && ty.test(e.message)) && (y || (y = !0, console.warn("[phlix-ui] Route chunk failed to load — a reload fetches the current version.", e)), typeof window > "u" || b || (b = !0, oa(u).show({
			message: l("shell.chunkLoadFailed"),
			tone: "warning",
			duration: 0,
			action: {
				label: l("shell.reload"),
				onClick: () => window.location.reload()
			}
		})));
	});
	let x = o(pv);
	if (x.provide("apiBase", a(() => m())), x.provide("mediaApiBase", g), x.provide("mediaDirectBase", _), x.provide("loginPath", a(() => `${n.routerBase ?? "/app"}/login`)), x.provide(go, n.commands ?? []), x.provide("phlixConfig", n), x.use(u), x.provide(hn, Z(u)), x.provide("auth", Z(u)), x.use(d), rc(x), nc(!!n.spatialNav), !s) {
		let e = Y(u), t = I(() => e.tv, (e) => {
			i.value = e, nc(e), e || Q.clear();
		}), n = x.unmount;
		x.unmount = () => {
			t(), nc(!1), Q.clear(), n();
		};
	}
	let S = n.hubRelay;
	if (S) {
		let e = Z(u), t = I(() => e.accessToken, (e) => {
			if (e === null) cn();
			else if (on() === null) try {
				pn(S);
			} catch (e) {
				console.warn("[phlix-ui] hub relay re-open failed — continuing without the relay.", e);
			}
		}), n = x.unmount;
		x.unmount = () => {
			t(), cn(), n();
		};
	}
	let C = I(() => p.apiBase, () => st(m())), w = x.unmount;
	return x.unmount = () => {
		C(), w();
	}, x;
}
// src/components/ui/Reveal.vue
var gy = /*#__PURE__*/ q(/* @__PURE__ */ m({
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
			default: L(() => [A(t.$slots, "default", {}, void 0, !0)]),
			_: 3
		}, 40, ["class", "style"]));
	}
}), [["__scopeId", "data-v-9ef4ad05"]]), _y = /*#__PURE__*/ q(/* @__PURE__ */ m({
	__name: "PageTransition",
	props: { mode: { default: "fade" } },
	setup(e) {
		return (t, n) => (T(), s(r, {
			name: `phlix-page-${e.mode}`,
			mode: "out-in"
		}, {
			default: L(() => [A(t.$slots, "default", {}, void 0, !0)]),
			_: 3
		}, 8, ["name"]));
	}
}), [["__scopeId", "data-v-06639673"]]), e2 = { class: "phlix-help-popover" }, t2 = [
	"aria-expanded",
	"aria-controls",
	"aria-label"
], n2 = { class: "phlix-help-popover__header" }, r2 = { class: "phlix-help-popover__title" }, i2 = { class: "phlix-help-popover__body" }, a2 = /*#__PURE__*/ q(/* @__PURE__ */ m({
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
		let { t } = K(), i = e, o = `phlix-help-popover-${F()}`, d = a(() => i.fieldLabel ? t("common.helpFor", { field: i.fieldLabel }) : t("common.help")), p = te(e, "open"), m = O(null), h = O(null), { style: g, updatePosition: _ } = oh(m, h, {
			gap: 6,
			fallbackWidth: 320,
			fallbackHeight: 200
		}, p);
		function b() {
			p.value || (p.value = !0, y(() => {
				_();
				let e = h.value;
				e && W(e, i.initialFocus)?.focus?.();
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
		return I(p, (e) => {
			e ? document.addEventListener("pointerdown", E, !0) : document.removeEventListener("pointerdown", E, !0);
		}, { immediate: !0 }), S(() => {
			document.removeEventListener("pointerdown", E, !0);
		}), G(h, p, {
			lockScroll: !1,
			onEscape: () => (C(), !0),
			initialFocus: () => i.initialFocus
		}), (i, a) => (T(), l("span", e2, [u("button", {
			ref_key: "triggerEl",
			ref: m,
			type: "button",
			class: "phlix-help-popover__trigger",
			"aria-expanded": p.value,
			"aria-controls": p.value ? o : void 0,
			"aria-label": d.value,
			onClick: w
		}, [f(X, {
			name: "info",
			size: .9
		}), a[0] ||= u("span", { class: "phlix-help-popover__badge" }, "?", -1)], 8, t2), (T(), s(n, { to: "body" }, [f(r, { name: "phlix-help-popover" }, {
			default: L(() => [p.value ? (T(), l("div", {
				key: 0,
				id: o,
				ref_key: "panelEl",
				ref: h,
				class: "phlix-help-popover__panel",
				style: x(P(g)),
				role: "dialog",
				"aria-modal": "false"
			}, [u("header", n2, [u("span", r2, M(e.title ?? P(t)("help.defaultTitle")), 1), f(H, v({
				name: "x",
				label: P(t)("common.close"),
				size: "sm",
				class: "phlix-help-popover__close"
			}, { [P(fe)]: "" }, { onClick: C }), null, 16, ["label"])]), u("div", i2, [f(ah, {
				text: e.helpText,
				links: e.helpLinks
			}, null, 8, ["text", "links"])])], 4)) : c("", !0)]),
			_: 1
		})]))]));
	}
}), [["__scopeId", "data-v-4808feae"]]), o2 = ["aria-label", "role"], s2 = {
	key: 1,
	class: "rating-badge__no-rating"
}, c2 = /*#__PURE__*/ q(/* @__PURE__ */ m({
	__name: "RatingBadge",
	props: {
		rating: {},
		maxStars: { default: 5 },
		size: { default: "md" }
	},
	setup(e) {
		let { t: n } = K(), r = e, i = a(() => r.rating === null ? 0 : Math.round(r.rating / 10 * r.maxStars)), o = a(() => r.rating !== null), c = a(() => `rating-badge--${r.size}`), u = a(() => r.rating === null ? n("rating.none") : n("rating.outOfTen", { score: r.rating.toFixed(1) }));
		return (r, a) => (T(), l("div", {
			class: b(["rating-badge", [c.value, { "is-unrated": !o.value }]]),
			"aria-label": u.value,
			role: o.value ? "img" : void 0
		}, [o.value ? (T(!0), l(t, { key: 0 }, k(e.maxStars, (e) => (T(), s(X, {
			key: e,
			name: "star",
			class: b(["rating-badge__star", { "is-filled": e <= i.value }])
		}, null, 8, ["class"]))), 128)) : (T(), l("span", s2, M(P(n)("rating.none")), 1))], 10, o2));
	}
}), [["__scopeId", "data-v-c160b8ff"]]), l2 = { class: "user-rating-picker__signin" }, u2 = [
	"disabled",
	"aria-label",
	"onMouseenter",
	"onClick"
], d2 = /*#__PURE__*/ q(/* @__PURE__ */ m({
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
		let { t: r } = K(), i = e, o = n, d = Z(), p = oa(), m = O(null), h = O(!1), g = ac();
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
		}, [f(X, { name: "star" })], 42, u2))), 128)), S.value ? (T(), s(X, {
			key: 0,
			name: "spinner",
			class: "user-rating-picker__spinner"
		})) : c("", !0)], 64)) : (T(), l(t, { key: 0 }, [f(X, {
			name: "lock",
			class: "user-rating-picker__lock"
		}), u("span", l2, M(P(r)("rating.signInToRate")), 1)], 64))], 34));
	}
}), [["__scopeId", "data-v-3b89fc61"]]), f2 = {
	name: "admin-dashboard",
	path: "dashboard",
	label: "nav.dashboard",
	icon: "speed",
	component: () => import("./DashboardPage-VGwWtH2a.js")
}, p2 = {
	name: "admin-users",
	path: "users",
	label: "nav.users",
	icon: "user",
	component: () => import("./UsersPage-DSwNA4Ta.js")
}, m2 = {
	name: "admin-logs",
	path: "logs",
	label: "nav.logs",
	icon: "list",
	component: () => import("./LogsPage-DG071yQZ.js")
}, h2 = {
	name: "admin-webhooks",
	path: "webhooks",
	label: "nav.webhooks",
	icon: "settings",
	component: () => import("./WebhooksPage-aFEP6iHq.js")
}, g2 = {
	name: "admin-webhook-logs",
	path: "webhook-logs",
	label: "nav.webhookLogs",
	icon: "list",
	component: () => import("./WebhookLogsPage-CEs76KPx.js")
}, _2 = {
	name: "admin-services",
	path: "services",
	label: "nav.services",
	icon: "star",
	component: () => import("./ServicesPage-Bhw8rvyH.js")
}, e4 = {
	name: "admin-integrations",
	path: "integrations",
	label: "nav.integrations",
	icon: "settings",
	component: () => import("./IntegrationsPage-VEqHP3el.js")
}, t4 = {
	name: "admin-backup",
	path: "backup",
	label: "nav.backup",
	icon: "bookmark",
	component: () => import("./BackupPage-BpOw7SqJ.js")
}, n4 = {
	name: "admin-cast",
	path: "cast-devices",
	label: "nav.castDevices",
	icon: "cast",
	component: () => import("./CastDevicesPage-Bh9eor36.js")
}, r4 = {
	name: "admin-dlna",
	path: "dlna",
	label: "nav.dlnaServer",
	icon: "monitor",
	component: () => import("./DlnaServerPage-DJxqyKjf.js")
}, i4 = {
	name: "admin-remote-access",
	path: "remote-access",
	label: "nav.remoteAccess",
	icon: "expand",
	component: () => import("./RemoteAccessPage-BM7bfaV3.js")
}, a4 = {
	name: "admin-livetv",
	path: "livetv",
	label: "nav.liveTv",
	icon: "tv",
	component: () => import("./LiveTvPage-mIe5roOH.js")
}, o4 = {
	name: "admin-collections",
	path: "collections",
	label: "nav.collections",
	icon: "list",
	component: () => import("./CollectionsPage-6FedgYj9.js")
}, s4 = {
	name: "admin-history",
	path: "history",
	label: "nav.watchHistory",
	icon: "film",
	component: () => import("./HistoryPage-TloscdSh.js")
}, c4 = {
	name: "admin-syncplay",
	path: "syncplay",
	label: "nav.syncPlay",
	icon: "play",
	component: () => import("./SyncPlayPage-C0b0viNX.js")
}, l4 = {
	name: "admin-libraries",
	path: "libraries",
	label: "nav.libraries",
	icon: "image",
	component: () => import("./LibrariesPage-PT4e0_G4.js")
}, u4 = {
	name: "admin-duplicates",
	path: "duplicates",
	label: "nav.duplicates",
	icon: "filter",
	component: () => import("./DuplicatesPage-DJoMet7f.js")
}, d4 = {
	name: "admin-plugins",
	path: "plugins",
	label: "nav.plugins",
	icon: "settings",
	component: () => import("./PluginsPage-DoxKV0gH.js")
}, f4 = {
	name: "admin-tasks",
	path: "tasks",
	label: "nav.tasks",
	icon: "refresh",
	component: () => import("./TasksPage-DVrvZZOk.js")
}, p4 = {
	name: "admin-transcoding",
	path: "transcoding",
	label: "nav.transcoding",
	icon: "play",
	component: () => import("./TranscodingSettingsPage-CeVb-Njv.js")
}, m4 = {
	name: "admin-settings",
	path: "settings",
	label: "nav.settings",
	icon: "settings",
	component: () => import("./SettingsPage-Bx9st0HA.js")
}, h4 = {
	name: "admin-hub-dashboard",
	path: "dashboard",
	label: "nav.dashboard",
	icon: "speed",
	component: () => import("./HubDashboardPage-P6X8yH4Z.js")
}, g4 = {
	name: "admin-metrics",
	path: "metrics",
	label: "nav.serverTraffic",
	icon: "speed",
	component: () => import("./MetricsPage-BAAREzlx.js").then((e) => e.t)
}, _4 = {
	name: "admin-audit-logs",
	path: "audit-logs",
	label: "nav.auditLogs",
	icon: "eye",
	component: () => import("./AuditLogsPage-C5iGuD4c.js")
}, e3 = {
	name: "admin-requests",
	path: "requests",
	label: "nav.requestQueue",
	icon: "list",
	component: () => import("./RequestsPage-C58c1CLu.js")
}, t3 = [
	f2,
	g4,
	p2,
	m2,
	h2,
	g2,
	_2,
	e4,
	t4,
	n4,
	r4,
	i4,
	a4,
	o4,
	s4,
	c4,
	l4,
	u4,
	d4,
	p4,
	f4,
	m4,
	h4,
	_4,
	e3
], n3 = null, r3 = null;
function i3(e, t) {
	return (t ? fl(t) : r3 ??= fl())(e);
}
function a3(e, t) {
	if (!e) return null;
	n3 ??= Object.fromEntries(t3.map((e) => [e.name, e.label]));
	let n = n3[e];
	return n === void 0 ? null : i3(n, t);
}
var o3 = [
	p2,
	m2,
	m4
], s3 = [
	f2,
	g4,
	h2,
	g2,
	_2,
	e4,
	t4,
	n4,
	r4,
	i4,
	a4,
	o4,
	s4,
	c4,
	l4,
	u4,
	d4,
	p4,
	f4
], c3 = [
	h4,
	g4,
	_4,
	e3
], l3 = [
	f2,
	g4,
	p2,
	m2,
	h2,
	g2,
	_2,
	e4,
	t4,
	n4,
	r4,
	i4,
	a4,
	o4,
	s4,
	c4,
	l4,
	u4,
	d4,
	p4,
	f4,
	m4
], u3 = [
	h4,
	g4,
	...o3,
	_4,
	e3
];
function d3(e = "/app", t = l3, n) {
	(function(e) {
		_v = e;
	})((e) => a3(e, n));
	let r = `${e}/admin`, i = t.map((e) => ({
		...e,
		label: i3(e.label, n)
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
		component: () => import("./AdminLayout-DjrNZSpz.js"),
		props: {
			base: e,
			pages: i
		},
		children: a
	}];
}
function f3(e = "/app", t) {
	return d3(e, l3, t);
}
function p3(e = "/app", t) {
	return d3(e, u3, t);
}
function m3(e = "/app", t = l3, n) {
	let r = `${e}/admin`;
	return [{
		id: "admin",
		label: i3("nav.admin", n),
		icon: "settings",
		children: t.map((e) => ({
			id: e.name,
			label: i3(e.label, n),
			icon: e.icon,
			to: `${r}/${e.path}`
		}))
	}];
}
// src/components/ProfileImageSettings.vue?vue&type=script&setup=true&lang.ts
var h3 = { class: "pis" }, g3 = { class: "pis__group" }, _3 = { class: "pis__avatar-wrap" }, e6 = { class: "pis__avatar" }, t6 = ["src"], n6 = {
	key: 1,
	class: "pis__avatar-initials",
	"aria-hidden": "true"
}, r6 = {
	key: 0,
	class: "pis__pending"
}, i6 = { class: "pis__pending-name" }, a6 = { class: "pis__pending-size" }, o6 = { class: "pis__actions" }, s6 = 5242880, c6 = /*#__PURE__*/ q(/* @__PURE__ */ m({
	__name: "ProfileImageSettings",
	setup(e) {
		let { imgSrc: t } = ir(), n = [
			"image/png",
			"image/jpeg",
			"image/webp"
		], r = Z(), i = oa(), o = g("phlixConfig", null), { t: s } = K(), p = O(null), m = O(null), h = O(null), _ = O(!1), v = O(!1);
		function y() {
			h.value &&= (URL.revokeObjectURL(h.value), null);
		}
		S(y);
		function b(e) {
			let t = e.currentTarget.files?.[0] ?? null;
			t && (n.includes(t.type) ? t.size > s6 ? (i.error(s("profiles.avatarTooLarge")), x()) : (y(), m.value = t, h.value = URL.createObjectURL(t)) : (i.error(s("profiles.avatarInvalidType")), x()));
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
					i.error(gp(e, s("profiles.avatarUploadFailed"), o?.locale));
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
					i.error(gp(e, s("profiles.avatarRemoveFailed"), o?.locale));
				} finally {
					v.value = !1;
				}
			}
		}
		let j = a(() => _.value || v.value);
		return (e, n) => (T(), l("div", h3, [u("section", g3, [
			n[2] ||= u("h3", { class: "pis__title" }, "Profile Image", -1),
			u("div", _3, [u("div", e6, [w.value ? (T(), l("img", {
				key: 0,
				src: P(t)(w.value),
				alt: "Your profile image",
				class: "pis__avatar-img"
			}, null, 8, t6)) : (T(), l("span", n6, M(E.value), 1))]), m.value ? (T(), l("div", r6, [u("p", i6, M(m.value.name), 1), u("p", a6, M((m.value.size / 1024).toFixed(1)) + " KB", 1)])) : c("", !0)]),
			u("input", {
				ref_key: "fileInput",
				ref: p,
				type: "file",
				accept: "image/png,image/jpeg,image/webp",
				class: "pis__file-input",
				onChange: b
			}, null, 544),
			u("div", o6, [f(ra, {
				variant: "solid",
				"left-icon": m.value ? "arrow-up" : "image",
				loading: _.value,
				disabled: j.value,
				onClick: n[0] ||= (e) => m.value ? k() : (p.value?.click(), void 0)
			}, {
				default: L(() => [d(M(m.value ? "Upload" : "Choose Image"), 1)]),
				_: 1
			}, 8, [
				"left-icon",
				"loading",
				"disabled"
			]), f(ra, {
				variant: "ghost",
				"left-icon": (m.value, "x"),
				loading: v.value,
				disabled: j.value || !m.value && !D.value,
				onClick: n[1] ||= (e) => m.value ? C() : A()
			}, {
				default: L(() => [d(M(m.value ? "Cancel" : "Remove"), 1)]),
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
function l6(e, t) {
	let n = _p(), r = !1, i = e.currentRoute.value.name, a = e.currentRoute.value.path, o = () => {
		let t = e.currentRoute.value;
		return i === void 0 ? t.path === a : t.name === i;
	};
	n.setLibraryId(void 0), n.applyQuery(e.currentRoute.value.query), n.fetchMedia(N(t));
	let s = I(() => JSON.stringify(n.toQuery()), () => {
		r || (r = !0, e.replace({ query: n.toQuery() }).finally(() => {
			r = !1;
		}), n.scheduleFetch(N(t)));
	}), c = I(() => e.currentRoute.value.query, (e) => {
		r || o() && JSON.stringify(e) !== JSON.stringify(n.toQuery()) && (r = !0, n.applyQuery(e), r = !1, n.fetchMedia(N(t)));
	});
	return () => {
		s(), c(), n.cancelScheduled(), n.abortInflight();
	};
}
// src/composables/useResumeReporter.ts
var u6 = /* @__PURE__ */ e({
	S506_FINALPOS_TOKEN: () => d6,
	useResumeReporter: () => _6
}), d6 = "S506FINALPOSX9P4", f6 = "phlix.deviceId", p6 = 15e3;
function m6(e) {
	return e instanceof pr && (e.status === 401 || e.status === 404);
}
function h6(e, t) {
	if (typeof window > "u" || typeof navigator > "u" || typeof navigator.sendBeacon != "function" || ai(fi()) !== "cookie" || typeof e.resolveUrl != "function") return null;
	try {
		let n = e.resolveUrl(t);
		return new URL(n, window.location.href).origin === window.location.origin ? n : null;
	} catch {
		return null;
	}
}
function g6() {
	if (typeof localStorage > "u") return "web";
	try {
		let e = localStorage.getItem(f6);
		return e || (e = typeof crypto < "u" && typeof crypto.randomUUID == "function" ? crypto.randomUUID() : `web-${Date.now()}-${Math.random().toString(36).slice(2)}`, localStorage.setItem(f6, e)), e;
	} catch {
		return "web";
	}
}
function _6() {
	let e = hm(), t = Z(), n = g6(), r = null, i = 0, a = !1, o = null;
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
		if (!(a || !n && l - i < p6)) {
			a = !0;
			try {
				let n = await s();
				if (!n) return;
				await t.client.post(`/api/v1/sessions/${encodeURIComponent(n)}/progress`, {
					media_item_id: c.id,
					position_ticks: Math.floor(e.position * pm),
					duration_ticks: Math.floor(e.duration * pm),
					is_paused: !e.playing
				}), i = l;
			} catch (e) {
				m6(e) && (r = null);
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
			position_ticks: Math.floor(i.position * pm),
			duration_ticks: Math.floor(i.duration * pm),
			is_paused: !i.playing
		}, c = h6(t.client, a);
		if (c !== null) try {
			if (navigator.sendBeacon(c, new Blob([JSON.stringify(s)], { type: "application/json" }))) return;
		} catch {}
		try {
			await t.client.post(a, s);
		} catch (e) {
			m6(e) && (r = null);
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
	let d = I(() => Math.floor(e.position), () => void c()), f = I(() => e.playing, () => void c(!0)), p = I(() => t.isLoggedIn, (e) => {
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
				m6(e) && (r = null);
			}
		},
		reportFinal: l
	};
}
// src/index.ts
var eb = p(() => import("./MediaDetail-DY8QusAf.js").then((e) => e.n)), tb = p(() => import("./MetadataMatchModal-Cki4dB6O.js").then((e) => e.n)), nb = p(() => import("./FilterBar-BKqYpb20.js").then((e) => e.n)), rb = p(() => import("./LibraryScanPage-VyqjuytR.js")), ib = p(() => import("./MyServersPage-6KXD86pA.js")), ab = p(() => import("./ServerDetailPage-DaXKDmBg.js")), ob = p(() => import("./FederationPage-DDNRVkd_.js")), sb = p(() => import("./FederationSharesPage--zIC13Um.js")), cb = p(() => import("./ManageSharesPage-B7U2t5Gv.js")), lb = p(() => import("./SharedWithMePage-pUrVg3h0.js")), ub = p(() => import("./RequestsPage-COtrAIhS.js")), db = p(() => import("./InviteLinksPage-BdB-Ytbc.js")), fb = p(() => import("./AcceptInvitePage-DuoOYAF6.js")), pb = p(() => import("./SearchPage-9fd4PpvB.js")), mb = p(() => import("./SecuritySettingsPage-D5DjPJrc.js").then((e) => e.n)), hb = p(() => import("./DeviceSessionsPage-DeWF0f3C.js").then((e) => e.n)), gb = p(() => import("./MusicAlbumPage-DeZEZJRe.js")), _b = p(() => import("./MusicArtistsPage-CXipmK_h.js")), e8 = p(() => import("./MusicArtistPage-BSkb6OWJ.js")), t8 = p(() => import("./MusicTracksPage-BQs-G40m.js")), n8 = p(() => import("./MusicPlayerPage-CxBleW40.js")), r8 = p(() => import("./BooksPage-3XsYN1zK.js")), i8 = p(() => import("./BookDetailPage-C9ly1uKS.js")), a8 = p(() => import("./BookReaderPage-CnO9cPNs.js")), o8 = p(() => import("./AudiobooksPage-DCojCV85.js")), s8 = p(() => import("./AudiobookDetailPage-rX_JdKNW.js")), c8 = p(() => import("./AudiobookPlayerPage-CGUxS0jW.js")), l8 = p(() => import("./PhotoAlbumsPage-b0_oymRP.js")), u8 = p(() => import("./PhotoAlbumPage-DHL9CyRG.js")), d8 = p(() => import("./PhotoViewPage-Dtc2m354.js")), f8 = p(() => import("./PhotoSlideshowPage-DBjubV1I.js"));
export { er as ACTIVE_PROFILE_KEY, rd as ALL_LOGS, fb as AcceptInvitePage, cf as AdminBackupApi, lf as AdminCastApi, pf as AdminCollectionsApi, id as AdminDashboardApi, uf as AdminDlnaServerApi, mf as AdminHistoryApi, dp as AdminHubDashboardApi, sf as AdminIntegrationsApi, ep as AdminLibrariesApi, ff as AdminLiveTvApi, nd as AdminLogsApi, up as AdminMaintenanceApi, _u as AdminMetadataSourcesApi, sp as AdminPluginsApi, df as AdminRemoteAccessApi, of as AdminServicesApi, tp as AdminSettingsApi, hf as AdminSyncPlayApi, ef as AdminUsersApi, rf as AdminWebhooksApi, gi as ApiClient, pr as ApiError, ce as AppBackdrop, ig as AppLayout, s8 as AudiobookDetailPage, c8 as AudiobookPlayerPage, o8 as AudiobooksPage, en as BUILT_IN_THEME_IDS, ou as Badge, i8 as BookDetailPage, a8 as BookReaderPage, r8 as BooksPage, ra as Button, nl as CONNECTION_API_BASE_KEY, gc as CONNECTION_CONFIRMED_ORIGIN_KEY, dc as CURRENT_SERVER_ID_KEY, lc as CURRENT_SERVER_NAME_KEY, td as Card, lu as Chip, du as Combobox, fu as ConfirmDialog, ui as CookieTokenStore, _t as DEFAULT_CAPTION_STYLE, gl as DEFAULT_MESSAGES, ht as DEFAULT_PREFERENCES, pd as DEFAULT_THROTTLE_BPS, hb as DeviceSessionsPage, ei as ERROR_CATALOG_CODES, _i as ERROR_CATALOG_LOADERS, ta as ERROR_MESSAGES, ti as ERROR_TITLES, cc as EmptyState, rn as FOCUS_RING_MIN_CONTRAST, de as FOCUS_TRAP_ATTR, ob as FederationPage, sb as FederationSharesPage, nb as FilterBar, ea as GENERIC_ERROR_MESSAGE, un as HUB_SYNC_PLAY_PORT, a2 as HelpPopover, ah as HelpText, hs as IDLE_ACTIVITY_EVENTS, X as Icon, H as IconButton, ed as Input, db as InviteLinksPage, es as Kbd, gf as LIBRARY_TYPES, ci as LOCALE_CODES, ar as LOCALE_LOADERS, rb as LibraryScanPage, oi as LocalStorageTokenStore, mp as LoginForm, cp as MAINTENANCE_ENDPOINTS, lp as MAINTENANCE_TASK_NAMES, dt as MAX_EXTENDS_DEPTH, ry as MCP_TOKENS_ROUTE_NAME, iy as MCP_TOKENS_ROUTE_PATH, nm as MEDIA_CACHE_TTL_MS, di as MUSIC_PAGE_SIZE, so as MalformedCastEnvelopeError, cb as ManageSharesPage, nu as MediaCard, eb as MediaDetail, iu as MediaGrid, mu as MediaHomeRow, au as MediaRow, ia as Menu, tb as MetadataMatchModal, na as Modal, gb as MusicAlbumPage, e8 as MusicArtistPage, _b as MusicArtistsPage, n8 as MusicPlayerPage, t8 as MusicTracksPage, ib as MyServersPage, rh as NOW_TICK_MS, hr as NetworkError, fe as OVERLAY_CLOSE_ATTR, oy as PLAYER_ROUTE_PATH, ap as PLUGIN_SECRET_MASK, ul as PLURAL_CATEGORIES, gd as PROFILE_LAST_ERROR_CODE, ud as PROFILE_LAST_ERROR_TEXT, eu as PageHint, _y as PageTransition, pv as PhlixApp, u8 as PhotoAlbumPage, l8 as PhotoAlbumsPage, f8 as PhotoSlideshowPage, d8 as PhotoViewPage, c6 as ProfileImageSettings, ad as RATING_LABELS, md as RATING_MAX, _d as RATING_OPTIONS, od as RATING_RANKS, dd as RATING_WRITE_ORDER, fm as REQUEST_SEARCH_DEBOUNCE_MS, mm as RESUME_MAX_RATIO, gm as RESUME_MIN_SECONDS, nn as RING_GROUND_KEYS, ay as ROUTER_BASE_DEFAULT, c2 as RatingBadge, ub as RequestsPage, gy as Reveal, _f as SCAN_JOB_TYPES, us as SCREENSAVER_DEFAULT_DELAY_SECONDS, ps as SCREENSAVER_MAX_DELAY_SECONDS, ss as SCREENSAVER_MIN_DELAY_SECONDS, ns as SCREENSAVER_POLL_MS, ds as SCREENSAVER_SLIDE_REQUEST_SECONDS, np as SETTINGS_SECRET_MASK, lm as SORT_TITLE_ARTICLES, af as SUBSCRIBABLE_EVENTS, pb as SearchPage, mb as SecuritySettingsPage, uu as Select, ab as ServerDetailPage, lb as SharedWithMePage, fh as Sheet, hp as SignupForm, pu as Skeleton, su as Slider, gu as SourcePriorityEditor, ec as Spinner, cu as Switch, da as SyncPlayControls, ct as THEME_CACHE_KEY, J as THEME_TOKEN_ALLOWLIST, fo as THEME_TV_ATTR, tf as THROTTLE_BPS_LEVELS, sd as THROTTLE_BPS_OPTIONS, mi as TMDB_UNCONFIGURED_CODE, hu as Tabs, ru as ThumbRating, lr as TimeoutError, g1 as ToastHost, _s as Tooltip, d2 as UserRatingPicker, nf as WEBHOOK_EVENT_CATEGORIES, gn as activeProfileStorageKey, tn as activeThemeStyle, m3 as adminMenu, ca as applyStoredThemeEarly, lt as applyThemeTokens, d0 as bestCandidate, l6 as bindMediaStoreToRouter, d3 as buildAdminRoutes, p3 as buildHubAdminRoutes, fn as buildHubRelayUrl, pp as buildMediaQuery, fp as buildMediaUrl, f3 as buildServerAdminRoutes, im as cacheMediaItem, ms as clampScreensaverDelay, tm as clearMediaItemCache, _e as clearThemeTokens, cn as closeHubRelayConnection, o3 as commonAdminPages, sm as compareByStrippedTitle, ge as compositedContrastOver, hy as createPhlixApp, fl as createTranslator, dm as debounce, uo as deriveAccentVars, rs as elapsedSince, ur as errMessage, gr as errorCodeMessage, or as errorCodeTitle, um as fetchLibraries, _m as fetchThemes, at as focusRingLawViolation, $ as focusable, Q as focusableRegistry, cs as formatIdleDelay, sl as formatPageTitle, _o as fuzzyScore, hi as getApi, ni as getDefaultApiHeaders, on as getHubRelaySocket, em as getMediaItemCacheEntry, gs as hasPlayingMedia, gt as hasStoredPreferences, c3 as hubAdminPages, rc as installFocusable, el as isAllowedBase, mt as isAllowedThemeToken, me as isBuiltInThemeId, is as isEditableFocusTarget, _r as isErrorCatalogLoaded, dn as isHubRelayCustodyStarved, rm as isMediaItemCacheFresh, dr as isOffline, cr as isPhlixErrorLocaleCode, si as isPhlixLocaleCode, mc as isPlaintextPublic, cl as isPluralTemplate, fc as isPrivateHost, sr as isRegisteredErrorCode, nr as isRewritableImagePath, pt as isSafeThemeTokenValue, li as isTmdbUnconfigured, no as listAirPlayDevices, ao as listCastDevices, _a as listDlnaRenderers, ua as listRokuDevices, mr as loadErrorCatalog, fr as loadLocaleMessages, ho as matchCommand, sy as mcpTokensMenuItem, ml as mergeMessages, as as nextSlideIndex, _c as normalizeBase, cd as normalizeRatingCode, rt as normalizeServerTheme, pn as openHubRelayConnection, tl as originOf, sn as parsePendingCommandFrame, it as parseThemeColor, ro as pauseAirPlay, oo as pauseCast, fa as pauseDlna, gv as phlixUiVersion, eo as playAirPlay, co as playCast, op as pluginErrorCode, ip as pluginValidationErrors, pl as plural, hl as pluralCategory, ll as pluralCount, dl as pluralize, pc as probeServer, hd as ratingDisplayLabel, fd as ratingWriteIndex, ot as readCachedTheme, ft as readStoredPreferences, o0 as rectCenter, ri as resetCookieSessionProbe, rr as resolveImageSrc, tr as resolveImageSrcset, W as resolveOverlayLanding, ld as resolveRatingCode, et as resolveThemeBase, tt as resolveThemeTokens, ai as resolveTokenStoreMode, sc as safeHref, nt as sanitizeThemeTokens, fs as screensaverHostEnabled, pa as seekCast, ma as seekDlna, _l as selectPluralTemplate, io as sendToRoku, s3 as serverAdminPages, al as setAppName, ii as setDefaultApiHeaders, pi as setDefaultTokenStore, ln as setHubRelayCustodyStarveListener, ol as setPageTitle, nc as setSpatialStampsEnabled, st as setThemeCacheOrigin, ls as shouldEngage, os as slideshowIntervalMs, cm as sortLibraries, tc as spatialStampsEnabled, to as startAirPlay, ga as startDlna, ha as stopAirPlay, la as stopCast, lo as stopDlna, om as stripLeadingArticle, po as takeOverCast, an as themeCacheKey, he as themeCacheScopeFor, oc as useApiBase, Z as useAuthStore, _1 as useCommandPaletteHotkey, mo as useCommandStore, hc as useConnectionStore, G as useFocusTrap, e0 as useIdleScreensaver, ir as useImageSrc, ts as useLibrariesStore, ac as useMediaApiBase, _p as useMediaStore, K as useMessages, nh as useNow, th as useOnline, il as usePageTitle, hm as usePlayerStore, a0 as usePreconnect, Y as usePreferencesStore, tu as usePrefetch, _n as useProfileStore, _6 as useResumeReporter, ih as useResumeSync, uc as useServerStore, rp as useSettingsPrefsStore, g0 as useSpatialNav, sa as useTheme, eh as useThemesStore, oa as useToastStore, am as useUserItemDataStore, rl as withScheme, ut as writeCachedTheme };

//# sourceMappingURL=phlix-ui.js.map