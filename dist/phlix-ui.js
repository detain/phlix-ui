import { t as e } from "./rolldown-runtime-BMBA7GOT.js";
import { Fragment as t, Teleport as n, Transition as r, TransitionGroup as i, computed as a, createApp as o, createBlock as s, createCommentVNode as c, createElementBlock as l, createElementVNode as u, createTextVNode as d, createVNode as f, defineAsyncComponent as p, defineComponent as m, getCurrentScope as h, inject as g, mergeModels as _, nextTick as v, normalizeClass as y, normalizeStyle as b, onBeforeUnmount as x, onMounted as S, onScopeDispose as C, openBlock as w, provide as T, readonly as E, ref as D, renderList as O, renderSlot as k, resolveDynamicComponent as ee, shallowRef as te, toDisplayString as A, toValue as j, unref as M, useId as N, useModel as P, watch as F, withCtx as I, withDirectives as L, withModifiers as R } from "vue";
import { createPinia as ne } from "pinia";
import { RouterLink as z, RouterView as re, createRouter as ie, createWebHistory as ae, routerKey as oe, useRoute as se, useRouter as ce } from "vue-router";
import { i as le } from "./safeRedirect-rWmBQPME.js";
import { t as B } from "./IconButton-DbBGyLC1.js";
import { i as V, n as ue, o as H, t as de } from "./useFocusTrap-DIGnCghz.js";
import { n as U, t as fe } from "./useMessages-Bd4mDqOz.js";
import { n as W, t as G } from "./Icon-CkPyiVbe.js";
import { A as pe, B as me, C as he, D as K, E as ge, F as _e, I as et, L as tt, M as nt, N as rt, O as it, P as at, R as ot, S as st, T as ct, _ as lt, a as q, b as ut, i as dt, j as ft, k as pt, n as mt, r as ht, t as gt, v as _t, w as en, x as tn, y as nn, z as rn } from "./usePreferencesStore-BFGGFj-4.js";
import { a as an, c as on, i as sn, l as cn, n as ln, o as un, r as dn, s as fn, t as pn } from "./useSyncPlayStore-Bz0VGvOz.js";
import { t as J } from "./useAuthStore-BIyTGssq.js";
import { n as mn, r as hn, t as gn } from "./useProfileStore-BeNVVUSz.js";
import { i as _n, n as er, r as tr, t as nr } from "./useImageSrc-CaP_4WBe.js";
import { A as rr, C as ir, D as ar, E as or, F as sr, I as cr, L as lr, M as ur, N as dr, O as fr, P as pr, S as mr, T as hr, _ as gr, b as _r, c as ei, d as ti, f as ni, g as ri, h as ii, j as ai, k as oi, l as si, m as ci, n as li, p as ui, r as di, s as fi, t as pi, v as mi, x as hi, y as gi } from "./client-Cs0jPLoz.js";
import { t as _i } from "./Modal-BQHPZJsG.js";
import { t as Y } from "./Button-CuF_qgrT.js";
import { t as ea } from "./Menu-DBGF2csJ.js";
import { t as ta } from "./NetworkHealthIndicator-CibctjGy.js";
import { t as X } from "./useToastStore-C-q9iRWV.js";
import { C as na, S as ra, _ as ia, a as aa, b as oa, c as sa, d as ca, f as la, g as ua, h as da, i as fa, l as pa, m as ma, n as ha, o as ga, p as _a, r as eo, s as to, t as no, u as ro, v as io, w as ao, x as oo, y as so } from "./cast-QPIpKXxQ.js";
import { a as co, i as lo, n as uo, r as fo, t as po } from "./Kbd-BrAw8oW5.js";
import { t as mo } from "./useLibrariesStore-BLqreHQN.js";
import { a as ho, i as go, n as Z, r as _o, t as Q } from "./focusable-ZipMrs2x.js";
import { t as es } from "./Tooltip-X_fdbZdr.js";
import { t as ts } from "./Spinner-BoJ02gqr.js";
import { a as ns } from "./shortcuts-BEuLx4wg.js";
import { n as rs, t as is } from "./useApiBase-BXD5Hbq6.js";
import { t as as } from "./safeHref-DBJvnC9v.js";
import { t as os } from "./EmptyState-CWbF6ybR.js";
import { n as ss, r as cs, t as ls } from "./useServerStore-XMDpISqo.js";
import { a as us, c as ds, i as fs, l as ps, n as ms, o as hs, r as gs, s as _s, t as ec, u as tc } from "./useConnectionStore-Bp5S0PX_.js";
import { i as nc, n as rc, r as ic, t as ac } from "./usePageTitle-B0s_b3Ed.js";
import { a as oc, c as sc, i as cc, l as lc, n as uc, o as dc, r as fc, s as pc, t as mc, u as hc } from "./messages-CdVOK02K.js";
import { t as gc } from "./PageHint-CnhEzuhN.js";
import { o as _c, t as el } from "./MediaCard-C1NKbpzf.js";
import { t as tl } from "./ThumbRating-C1kE7qjv.js";
import { t as nl } from "./MediaGrid-66GVB0yG.js";
import { t as rl } from "./MediaRow-D3eai2oA.js";
import { t as il } from "./Badge-D8IkWnLr.js";
import { t as al } from "./Slider-BA6AddqP.js";
import { t as ol } from "./Switch-C8tUD5j3.js";
import { t as sl } from "./Chip-D5PLm8yY.js";
import { t as cl } from "./Select-CXWD3hjS.js";
import { t as ll } from "./Combobox-Br3fEYtQ.js";
import { t as ul } from "./ConfirmDialog-Df7s9IA2.js";
import { t as dl } from "./Skeleton-C0xAhLqP.js";
import { t as fl } from "./HomeRow-3GwtIZkM.js";
import { t as pl } from "./Tabs-jp5PV2eC.js";
import { n as ml, t as hl } from "./metadata-sources-T5K552vG.js";
import { t as gl } from "./Input-C9Zdtqbw.js";
import { t as _l } from "./Card-BtgoThuz.js";
import { n as eu, t as tu } from "./logs-CgEFkNN1.js";
import { t as nu } from "./dashboard-DQ87_QQY.js";
import { a as ru, c as iu, d as au, f as ou, h as su, i as cu, l as lu, m as uu, n as du, o as fu, p as pu, r as mu, s as hu, t as gu, u as _u } from "./users-Dcbm8tV6.js";
import { i as ed, n as td, r as nd } from "./webhooks-o3NQE6jv.js";
import { t as rd } from "./services-Bx2uEHcJ.js";
import { t as id } from "./integrations-DBcDmc35.js";
import { t as ad } from "./backup-B5V6SZN-.js";
import { t as od } from "./cast-Cpb7pttD.js";
import { t as sd } from "./dlnaServer-CCysR94M.js";
import { t as cd } from "./remoteAccess-RiylNmPV.js";
import { t as ld } from "./liveTv-Ghf03MrF.js";
import { t as ud } from "./collections-ZCAkhnuX.js";
import { t as dd } from "./history-C2HaX5_h.js";
import { t as fd } from "./syncPlay-B1-ytRE9.js";
import { n as pd, r as md, t as hd } from "./libraries-DgRZ5Ncq.js";
import { n as gd, r as _d, t as ef } from "./useSettingsPrefs-DIYKaDsg.js";
import { i as tf, n as nf, r as rf, t as af } from "./plugins-CyjcPahg.js";
import { n as of, r as sf, t as cf } from "./maintenance-Cj_lqLub.js";
import { t as lf } from "./hubDashboard-BGEUGzyE.js";
import { n as uf, t as df } from "./media-query-BSZV7EI8.js";
import { t as ff } from "./LoginForm-BwrnqWIX.js";
import { t as pf } from "./SignupForm-G15FVfso.js";
import { r as mf } from "./wireErrors-CBuTWBOs.js";
import { t as hf } from "./useMediaStore-C6u5uIUS.js";
import { a as gf, i as _f, n as ep, o as tp, r as np, t as rp } from "./useUserItemDataStore-C6lb9yAT.js";
import { a as ip, i as ap, n as op, r as sp, t as cp } from "./libraries-CUX7amPj.js";
import { n as lp, t as up } from "./debounce-Cz3OzTuk.js";
import { a as dp, i as fp, n as pp, r as mp } from "./usePlayerStore-86lwh__m.js";
import { n as hp, t as gp } from "./useThemesStore-BKMScD16.js";
import { t as _p } from "./useOnline-BNl9otos.js";
import { n as em, t as tm } from "./useNow-rr-491h2.js";
import { t as nm } from "./useResumeSync-SrDkHwg4.js";
import { t as rm } from "./HelpText-8bUh1rWb.js";
import { t as im } from "./useAnchoredPlacement-BQatBxmG.js";
// src/components/ui/Sheet.vue?vue&type=script&setup=true&lang.ts
var am = ["aria-labelledby"], om = {
	key: 0,
	class: "phlix-sheet__header"
}, sm = ["id"], cm = { class: "phlix-sheet__body" }, lm = {
	key: 1,
	class: "phlix-sheet__footer"
}, um = /*#__PURE__*/ W(/* @__PURE__ */ m({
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
		}
	},
	emits: ["update:modelValue", "close"],
	setup(e, { emit: t }) {
		let { t: i } = U(), o = e, d = t, p = a(() => o.modelValue), m = D(null), h = N();
		function g() {
			d("update:modelValue", !1), d("close");
		}
		function _() {
			o.dismissible && g();
		}
		return V(m, p, { onEscape: () => o.dismissible ? (g(), !0) : !1 }), (t, a) => (w(), s(n, { to: "body" }, [f(r, { name: `phlix-sheet-${e.side}` }, {
			default: I(() => [e.modelValue ? (w(), l("div", {
				key: 0,
				class: y(["phlix-sheet", `phlix-sheet--${e.side}`]),
				onPointerdown: R(_, ["self"])
			}, [u("aside", {
				ref_key: "panelEl",
				ref: m,
				class: "phlix-sheet__panel",
				role: "dialog",
				"aria-modal": "true",
				"aria-labelledby": e.title ? M(h) : void 0,
				tabindex: "-1"
			}, [
				e.title || !e.hideClose ? (w(), l("header", om, [e.title ? (w(), l("h2", {
					key: 0,
					id: M(h),
					class: "phlix-sheet__title"
				}, A(e.title), 9, sm)) : c("", !0), e.hideClose ? c("", !0) : (w(), s(B, {
					key: 1,
					name: "x",
					label: M(i)("common.close"),
					size: "sm",
					onClick: g
				}, null, 8, ["label"]))])) : c("", !0),
				u("div", cm, [k(t.$slots, "default", {}, void 0, !0)]),
				t.$slots.footer ? (w(), l("footer", lm, [k(t.$slots, "footer", {}, void 0, !0)])) : c("", !0)
			], 8, am)], 34)) : c("", !0)]),
			_: 3
		}, 8, ["name"])]));
	}
}), [["__scopeId", "data-v-a92a778e"]]);
// src/composables/useHeaderHideOnScroll.ts
function dm(e) {
	let t = D(0), n = D("none"), r = D(!1), i = D(!1);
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
		if (typeof window.matchMedia == "function" && (c = window.matchMedia("(prefers-reduced-motion: reduce)"), i.value = c.matches, c.addEventListener("change", l)), window.addEventListener("scroll", s, { passive: !0 }), C(() => {
			window.removeEventListener("scroll", s), c?.removeEventListener("change", l), c = null;
		}), e) {
			let t = () => {
				r.value && o();
			}, n = null, i = F(e, (e) => {
				let r = e ?? null;
				r !== n && (n?.removeEventListener("focusin", t), n = r, n?.addEventListener("focusin", t));
			}, { immediate: !0 });
			C(() => {
				i(), n?.removeEventListener("focusin", t), n = null;
			});
		}
		s();
	}
	return {
		isHidden: E(r),
		scrollDirection: E(n),
		reveal: o
	};
}
// src/app/AppLayout.vue?vue&type=script&setup=true&lang.ts
var fm = { class: "shell" }, pm = {
	class: "shell__skip",
	href: "#main"
}, mm = { class: "shell__inner" }, hm = { class: "shell__brand" }, gm = ["aria-label"], _m = { class: "shell__actions" }, eh = {
	id: "main",
	tabindex: "-1",
	class: "shell__main"
}, th = {
	key: 0,
	class: "shell__footer"
}, nh = /*#__PURE__*/ W(/* @__PURE__ */ m({
	__name: "AppLayout",
	setup(e) {
		let t = q(), n = D(!1), r = D(null), { t: i } = U(), { isHidden: a } = dm(r);
		return (e, o) => (w(), l("div", fm, [
			u("a", pm, A(M(i)("shell.skipToContent")), 1),
			f(le, { enabled: M(t).atmosphere }, null, 8, ["enabled"]),
			u("header", {
				ref_key: "barRef",
				ref: r,
				class: y(["shell__bar", { "is-hidden": M(a) }])
			}, [u("div", mm, [
				u("div", hm, [k(e.$slots, "logo", {}, () => [o[3] ||= u("span", { class: "shell__wordmark" }, [d("Phlix"), u("span", { class: "shell__dot" }, ".")], -1)], !0)]),
				u("nav", {
					class: "shell__nav",
					"aria-label": M(i)("shell.primaryNav")
				}, [k(e.$slots, "nav", {}, void 0, !0)], 8, gm),
				o[4] ||= u("span", { class: "shell__spacer" }, null, -1),
				u("div", _m, [k(e.$slots, "actions", {}, void 0, !0)]),
				e.$slots.nav ? (w(), s(B, {
					key: 0,
					class: "shell__hamburger",
					name: "menu",
					label: M(i)("shell.openMenu"),
					variant: "ghost",
					onClick: o[0] ||= (e) => n.value = !0
				}, null, 8, ["label"])) : c("", !0)
			])], 2),
			u("main", eh, [k(e.$slots, "default", {}, void 0, !0)]),
			e.$slots.footer ? (w(), l("footer", th, [k(e.$slots, "footer", {}, void 0, !0)])) : c("", !0),
			f(um, {
				modelValue: n.value,
				"onUpdate:modelValue": o[2] ||= (e) => n.value = e,
				side: "left",
				title: M(i)("shell.menu")
			}, {
				default: I(() => [u("nav", {
					class: "shell__drawer",
					onClick: o[1] ||= (e) => n.value = !1
				}, [k(e.$slots, "nav", {}, void 0, !0)])]),
				_: 3
			}, 8, ["modelValue", "title"])
		]));
	}
}), [["__scopeId", "data-v-d852cbda"]]), rh = {
	key: 0,
	class: "custody-starve",
	role: "status",
	"aria-live": "polite"
}, ih = { class: "custody-starve__copy" }, ah = /*#__PURE__*/ W(/* @__PURE__ */ m({
	__name: "CustodyStarveBanner",
	setup(e) {
		let t = pn(), { t: n } = U(), r = a(() => t.syncPlayCustodyStarved || t.hubRelayCustodyStarved), i = D(!1);
		F(r, (e, t) => {
			e && !t && (i.value = !1);
		});
		let o = a(() => r.value && !i.value);
		return (e, t) => o.value ? (w(), l("div", rh, [
			f(G, {
				name: "alert",
				class: "custody-starve__icon"
			}),
			u("span", ih, A(M(n)("shell.custodyStarveBanner")), 1),
			u("button", {
				type: "button",
				class: "custody-starve__dismiss",
				onClick: t[0] ||= (e) => i.value = !0
			}, A(M(n)("common.dismiss")), 1)
		])) : c("", !0);
	}
}), [["__scopeId", "data-v-78f27d2e"]]), oh = ["aria-label", "title"], sh = /*#__PURE__*/ W(/* @__PURE__ */ m({
	__name: "ThemeToggle",
	setup(e) {
		let t = q(), { t: n } = U(), r = g(oe, null), i = [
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
		return (e, t) => u.value ? (w(), s(B, {
			key: 0,
			name: m.value,
			label: h.value,
			variant: "ghost",
			onClick: _
		}, null, 8, ["name", "label"])) : d.value ? (w(), s(M(z), {
			key: 1,
			to: { name: "settings" },
			class: "phlix-themetoggle phlix-themetoggle--link",
			"aria-label": h.value,
			title: h.value
		}, {
			default: I(() => [f(G, { name: m.value }, null, 8, ["name"])]),
			_: 1
		}, 8, ["aria-label", "title"])) : (w(), l("span", {
			key: 2,
			class: "phlix-themetoggle phlix-themetoggle--inert",
			role: "button",
			tabindex: "0",
			"aria-disabled": "true",
			"aria-label": h.value,
			title: h.value
		}, [f(G, { name: m.value }, null, 8, ["name"])], 8, oh));
	}
}), [["__scopeId", "data-v-bfefba1b"]]);
function ch(e) {
	return e?.features?.profiles ?? e?.app !== "hub";
}
// src/app/shellPaths.ts
function lh(e) {
	return e?.routerBase ?? "/app";
}
// src/app/UserMenu.vue?vue&type=script&setup=true&lang.ts
var uh = ["aria-label", "aria-expanded"], dh = {
	key: 0,
	class: "usermenu__avatar"
}, fh = ["src", "alt"], ph = ["data-initials"], mh = ["aria-label"], hh = { class: "usermenu__head" }, gh = { class: "usermenu__avatar usermenu__avatar--lg" }, _h = ["src", "alt"], eg = ["data-initials"], tg = { class: "usermenu__name" }, ng = /*#__PURE__*/ W(/* @__PURE__ */ m({
	__name: "UserMenu",
	setup(e) {
		let n = J(), r = hn(), i = ce(), o = g("phlixConfig", null), p = a(() => lh(o)), m = a(() => ch(o)), { t: h } = U(), { imgSrc: _ } = nr(), v = D(!1), y = D(null), b = D(null), S = a(() => n.user?.username || n.user?.name || n.user?.email || h("shell.account")), C = D(!1);
		function T(e) {
			let t = e.trim().split(/\s+/).filter(Boolean);
			return t.length === 0 ? "?" : t.length === 1 ? t[0].slice(0, 2).toUpperCase() : (t[0][0] + t[t.length - 1][0]).toUpperCase();
		}
		F(() => n.user?.avatar_url, () => {
			C.value = !1;
		});
		function E() {
			v.value = !1;
		}
		function O(e) {
			E(), i.push(e);
		}
		function k() {
			E(), n.logout();
		}
		function ee() {
			E(), r.openGate();
		}
		let te = a(() => !r.loaded || r.hasMultipleProfiles), j = a(() => r.activeProfileId === null ? null : `${p.value}/parental?profile=${r.activeProfileId}`), N = a(() => n.isAdmin && j.value !== null);
		function P() {
			j.value !== null && O(j.value);
		}
		V(b, v, {
			lockScroll: !1,
			onEscape: () => (E(), !0)
		});
		function I(e, t) {
			e[(t + e.length) % e.length]?.focus();
		}
		function L(e) {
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
		function R(e) {
			y.value && !y.value.contains(e.target) && E();
		}
		return F(v, (e) => {
			typeof document < "u" && (e ? document.addEventListener("pointerdown", R, !0) : document.removeEventListener("pointerdown", R, !0));
		}), x(() => {
			typeof document < "u" && document.removeEventListener("pointerdown", R, !0);
		}), (e, r) => (w(), l("div", {
			ref_key: "rootEl",
			ref: y,
			class: "usermenu"
		}, [u("button", {
			type: "button",
			class: "usermenu__trigger",
			"aria-label": M(n).isLoggedIn ? M(h)("shell.accountNamed", { name: S.value }) : M(h)("shell.account"),
			"aria-haspopup": "menu",
			"aria-expanded": v.value,
			onClick: r[1] ||= (e) => v.value = !v.value
		}, [M(n).isLoggedIn ? (w(), l("span", dh, [M(n).user?.avatar_url && !C.value ? (w(), l("img", {
			key: 0,
			src: M(_)(M(n).user.avatar_url),
			alt: S.value,
			class: "usermenu__avatar-img",
			onError: r[0] ||= (e) => C.value = !0
		}, null, 40, fh)) : (w(), l("span", {
			key: 1,
			class: "usermenu__avatar-initials",
			"data-initials": T(S.value),
			"aria-hidden": "true"
		}, null, 8, ph))])) : (w(), s(G, {
			key: 1,
			name: "user"
		}))], 8, uh), v.value ? (w(), l("div", {
			key: 0,
			ref_key: "panelEl",
			ref: b,
			class: "usermenu__panel",
			role: "menu",
			"aria-label": M(h)("shell.account"),
			tabindex: "-1",
			onKeydown: L
		}, [M(n).isLoggedIn ? (w(), l(t, { key: 0 }, [
			u("div", hh, [u("span", gh, [M(n).user?.avatar_url && !C.value ? (w(), l("img", {
				key: 0,
				src: M(_)(M(n).user.avatar_url),
				alt: S.value,
				class: "usermenu__avatar-img",
				onError: r[2] ||= (e) => C.value = !0
			}, null, 40, _h)) : (w(), l("span", {
				key: 1,
				class: "usermenu__avatar-initials",
				"data-initials": T(S.value),
				"aria-hidden": "true"
			}, null, 8, eg))]), u("span", tg, A(S.value), 1)]),
			u("button", {
				type: "button",
				class: "usermenu__item",
				role: "menuitem",
				onClick: r[3] ||= (e) => O(`${p.value}/history`)
			}, [f(G, { name: "film" }), d(" " + A(M(h)("shell.watchHistory")), 1)]),
			u("button", {
				type: "button",
				class: "usermenu__item",
				role: "menuitem",
				"data-testid": "usermenu-playlists",
				onClick: r[4] ||= (e) => O(`${p.value}/playlists`)
			}, [f(G, { name: "list" }), d(" " + A(M(h)("shell.playlists")), 1)]),
			m.value ? (w(), l(t, { key: 0 }, [
				te.value ? (w(), l("button", {
					key: 0,
					type: "button",
					class: "usermenu__item",
					role: "menuitem",
					"data-testid": "usermenu-switch-profile",
					onClick: ee
				}, [f(G, { name: "users" }), d(" " + A(M(h)("shell.switchProfile")), 1)])) : c("", !0),
				u("button", {
					type: "button",
					class: "usermenu__item",
					role: "menuitem",
					"data-testid": "usermenu-manage-profiles",
					onClick: r[5] ||= (e) => O(`${p.value}/profiles`)
				}, [f(G, { name: "settings" }), d(" " + A(M(h)("shell.manageProfiles")), 1)]),
				N.value ? (w(), l("button", {
					key: 1,
					type: "button",
					class: "usermenu__item",
					role: "menuitem",
					"data-testid": "usermenu-parental",
					onClick: P
				}, [f(G, { name: "lock" }), d(" " + A(M(h)("shell.parentalControls")), 1)])) : c("", !0)
			], 64)) : c("", !0),
			u("button", {
				type: "button",
				class: "usermenu__item",
				role: "menuitem",
				onClick: r[6] ||= (e) => O(`${p.value}/settings`)
			}, [f(G, { name: "settings" }), d(" " + A(M(h)("shell.settings")), 1)]),
			u("button", {
				type: "button",
				class: "usermenu__item",
				role: "menuitem",
				onClick: k
			}, [f(G, { name: "log-out" }), d(" " + A(M(h)("shell.signOut")), 1)])
		], 64)) : (w(), l("button", {
			key: 1,
			type: "button",
			class: "usermenu__item",
			role: "menuitem",
			onClick: r[7] ||= (e) => O(`${p.value}/login`)
		}, [f(G, { name: "user" }), d(" " + A(M(h)("shell.signIn")), 1)]))], 40, mh)) : c("", !0)], 512));
	}
}), [["__scopeId", "data-v-a7848e73"]]), rg = { class: "pin-prompt__hint" }, ig = {
	class: "pin-prompt__label",
	for: "pin-prompt-field"
}, ag = [
	"disabled",
	"aria-describedby",
	"aria-invalid",
	"value"
], og = ["id"], sg = { class: "pin-prompt__actions" }, cg = /*#__PURE__*/ W(/* @__PURE__ */ m({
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
		let n = e, r = t, i = hn(), { t: o } = U(), p = D(""), m = D(!1), h = D(""), g = D(null), _ = a(() => `pin-prompt-error-${n.profileId || "none"}`), y = a(() => p.value.length > 0 && !m.value);
		F(() => n.modelValue, (e) => {
			e && (p.value = "", h.value = "", m.value = !1, v(() => g.value?.focus()));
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
					h.value = e.message, p.value = "", v(() => g.value?.focus());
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
		return (t, n) => (w(), s(_i, {
			"model-value": e.modelValue,
			title: M(o)("profiles.pinTitle"),
			"onUpdate:modelValue": n[1] ||= (e) => {
				e || x();
			}
		}, {
			default: I(() => [u("form", {
				class: "pin-prompt",
				onSubmit: R(b, ["prevent"])
			}, [
				u("p", rg, A(M(o)("profiles.pinHint", { name: e.profileName })), 1),
				u("label", ig, A(M(o)("profiles.pinLabel")), 1),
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
				}, null, 40, ag),
				h.value ? (w(), l("p", {
					key: 0,
					id: _.value,
					class: "pin-prompt__error",
					"data-testid": "pin-prompt-error",
					role: "alert",
					"aria-live": "assertive"
				}, A(h.value), 9, og)) : c("", !0),
				u("div", sg, [f(Y, {
					variant: "ghost",
					type: "button",
					disabled: m.value,
					onClick: x
				}, {
					default: I(() => [d(A(M(o)("profiles.cancel")), 1)]),
					_: 1
				}, 8, ["disabled"]), f(Y, {
					type: "submit",
					variant: "solid",
					loading: m.value,
					disabled: !y.value
				}, {
					default: I(() => [d(A(M(o)("profiles.pinUnlock")), 1)]),
					_: 1
				}, 8, ["loading", "disabled"])])
			], 32)]),
			_: 1
		}, 8, ["model-value", "title"]));
	}
}), [["__scopeId", "data-v-8e5e15e2"]]), lg = ["aria-label"], ug = { class: "whos__inner" }, dg = { class: "whos__title" }, fg = {
	key: 0,
	class: "whos__states",
	"data-testid": "whos-loading",
	"aria-live": "polite"
}, pg = { class: "whos__state-text" }, mg = {
	key: 1,
	class: "whos__states",
	"data-testid": "whos-error",
	role: "alert"
}, hg = { class: "whos__state-text" }, gg = {
	key: 2,
	class: "whos__grid"
}, _g = [
	"disabled",
	"data-testid",
	"onClick"
], e_ = {
	class: "whos__avatar",
	"aria-hidden": "true"
}, t_ = ["src"], n_ = {
	key: 1,
	class: "whos__avatar-initials"
}, r_ = { class: "whos__name" }, i_ = {
	key: 0,
	class: "whos__active-badge"
}, a_ = {
	key: 3,
	class: "whos__inline-error",
	role: "alert"
}, o_ = /*#__PURE__*/ W(/* @__PURE__ */ m({
	__name: "WhoIsWatching",
	setup(e) {
		let n = hn(), r = J(), i = ce(), { t: o } = U(), s = g("phlixConfig", null), d = a(() => {
			let e = n.error ?? "", t = n.errorCode;
			if (t === null) return e;
			if (ar(t)) return mr(t, s?.locale, e);
			let r = o(t);
			return r === t ? e : r;
		}), { imgSrc: p } = nr(), m = a(() => n.loading && !n.loaded), h = a(() => n.loaded === !1 && n.error !== null), _ = D(null), b = D(!0);
		function x() {
			r.logout();
		}
		V(_, b, { onEscape: () => h.value ? (x(), !0) : !1 }), F(() => n.loaded, (e) => {
			e && v(() => {
				let e = _.value?.querySelectorAll(".whos__tile:not([disabled])");
				e?.length && (_.value?.querySelector(".whos__tile--active:not([disabled])") ?? e[0]).focus();
			});
		}, { immediate: !0 }), S(() => {
			n.load();
		});
		function C(e) {
			let t = e.trim().split(/\s+/).filter(Boolean);
			return t.length === 0 ? "?" : t.length === 1 ? t[0].slice(0, 2).toUpperCase() : (t[0][0] + t[t.length - 1][0]).toUpperCase();
		}
		async function T(e) {
			n.switchingId === null && (e === n.activeProfileId ? await n.switchTo(e) : E.value = e);
		}
		let E = D(null), k = a(() => n.profiles.find((e) => e.id === E.value)?.name ?? "");
		async function ee() {
			let e = E.value;
			E.value = null, e !== null && await n.switchTo(e);
		}
		function te() {
			let e = E.value;
			E.value = null, e !== null && i.push({
				name: "parental",
				query: { profile: e }
			});
		}
		return (e, r) => (w(), l("div", {
			ref_key: "rootEl",
			ref: _,
			class: "whos",
			role: "dialog",
			"aria-modal": "true",
			tabindex: "-1",
			"aria-label": M(o)("profiles.whoIsWatching")
		}, [u("div", ug, [
			u("h1", dg, A(M(o)("profiles.whoIsWatching")), 1),
			m.value ? (w(), l("div", fg, [r[3] ||= u("span", {
				class: "whos__spinner",
				"aria-hidden": "true"
			}, null, -1), u("p", pg, A(M(o)("profiles.loading")), 1)])) : h.value ? (w(), l("div", mg, [
				u("p", hg, A(d.value), 1),
				u("button", {
					type: "button",
					class: "whos__retry",
					onClick: r[0] ||= (e) => M(n).retry()
				}, A(M(o)("common.retry")), 1),
				u("button", {
					type: "button",
					class: "whos__signout",
					"data-testid": "whos-signout",
					onClick: r[1] ||= (e) => x()
				}, A(M(o)("shell.signOut")), 1)
			])) : (w(), l("ul", gg, [(w(!0), l(t, null, O(M(n).profiles, (e) => (w(), l("li", {
				key: e.id,
				class: "whos__cell"
			}, [u("button", {
				type: "button",
				class: y(["whos__tile", {
					"whos__tile--active": e.is_active,
					"whos__tile--busy": M(n).switchingId === e.id
				}]),
				disabled: e.id === M(n).switchingId,
				"data-testid": `whos-tile-${e.id}`,
				onClick: (t) => T(e.id)
			}, [
				u("span", e_, [e.avatar_url ? (w(), l("img", {
					key: 0,
					src: M(p)(e.avatar_url),
					alt: "",
					class: "whos__avatar-img"
				}, null, 8, t_)) : (w(), l("span", n_, A(C(e.name)), 1))]),
				u("span", r_, A(e.name), 1),
				e.is_active ? (w(), l("span", i_, A(M(o)("profiles.active")), 1)) : c("", !0)
			], 10, _g)]))), 128))])),
			M(n).error && M(n).loaded ? (w(), l("p", a_, A(d.value), 1)) : c("", !0),
			f(cg, {
				"model-value": E.value !== null,
				"profile-id": E.value ?? "",
				"profile-name": k.value,
				"onUpdate:modelValue": r[2] ||= (e) => {
					e || (E.value = null);
				},
				onVerified: ee,
				onNoPin: te
			}, null, 8, [
				"model-value",
				"profile-id",
				"profile-name"
			])
		])], 8, lg));
	}
}), [["__scopeId", "data-v-9d3b6003"]]), s_ = ["aria-label"], c_ = [
	"role",
	"onPointerenter",
	"onPointerleave",
	"onFocusin",
	"onFocusout"
], l_ = { class: "phlix-toast__content" }, u_ = {
	key: 0,
	class: "phlix-toast__title"
}, d_ = { class: "phlix-toast__message" }, f_ = ["onClick"], p_ = 0, m_ = /*#__PURE__*/ W(/* @__PURE__ */ m({
	__name: "ToastHost",
	props: { position: { default: "bottom" } },
	setup(e) {
		let { t: r } = U(), a = X(), o = {
			neutral: "info",
			success: "success",
			warning: "alert",
			error: "error",
			info: "info"
		}, d = (e) => e.icon ?? o[e.tone];
		return S(() => {
			p_++;
		}), x(() => {
			p_--;
		}), (o, p) => (w(), s(n, { to: "body" }, [u("div", {
			class: y(["phlix-toasts", `phlix-toasts--${e.position}`]),
			role: "region",
			"aria-label": M(r)("common.notifications")
		}, [f(i, { name: "phlix-toast" }, {
			default: I(() => [(w(!0), l(t, null, O(M(a).toasts, (e) => (w(), l("div", {
				key: e.id,
				class: y(["phlix-toast", `phlix-toast--${e.tone}`]),
				role: e.tone === "error" ? "alert" : "status",
				onPointerenter: (t) => M(a).hold(e.id, "pointer"),
				onPointerleave: (t) => M(a).release(e.id, "pointer"),
				onFocusin: (t) => M(a).hold(e.id, "focus"),
				onFocusout: (t) => M(a).release(e.id, "focus")
			}, [
				f(G, {
					name: d(e),
					class: "phlix-toast__icon"
				}, null, 8, ["name"]),
				u("div", l_, [e.title ? (w(), l("p", u_, A(e.title), 1)) : c("", !0), u("p", d_, A(e.message), 1)]),
				e.action ? (w(), l("button", {
					key: 0,
					type: "button",
					class: "phlix-toast__action",
					onClick: (t) => {
						e.action.onClick(), M(a).dismiss(e.id);
					}
				}, A(e.action.label), 9, f_)) : c("", !0),
				f(B, {
					name: "x",
					label: M(r)("common.dismiss"),
					size: "sm",
					class: "phlix-toast__close",
					onClick: (t) => M(a).dismiss(e.id)
				}, null, 8, ["label", "onClick"])
			], 42, c_))), 128))]),
			_: 1
		})], 10, s_)]));
	}
}), [["__scopeId", "data-v-835da51e"]]);
// src/composables/useCommandPaletteHotkey.ts
function h_() {
	let e = co(), t = (t) => {
		!t.metaKey && !t.ctrlKey || t.altKey || t.key !== "k" && t.key !== "K" || (t.preventDefault(), e.togglePalette());
	};
	typeof document < "u" && typeof document.addEventListener == "function" && (document.addEventListener("keydown", t), C(() => document.removeEventListener("keydown", t)));
}
// src/composables/usePreconnect.ts
function g_(e, t) {
	let n = (e ?? "").trim(), r;
	if (!n) return null;
	try {
		r = t ? new URL(n, t) : new URL(n);
	} catch {
		return null;
	}
	return r.protocol === "http:" || r.protocol === "https:" ? r.origin : null;
}
function __(e) {
	let t = g_(e.documentOrigin) ?? void 0, n = (e.imageOrigin ?? "").trim() || (e.apiBase ?? "").trim();
	if (!n) return null;
	let r = g_(n, t);
	return !r || t && r === t ? null : r;
}
function e1(e, t) {
	let n = document.head.querySelectorAll(`link[rel~="${e}"]`);
	for (let e of Array.from(n)) if (g_(e.href) === t) return !0;
	return !1;
}
function t1(e, t, n, r) {
	if (e1(e, t)) return;
	let i = document.createElement("link");
	i.rel = e, i.href = t, n && (i.crossOrigin = "anonymous"), document.head.appendChild(i), r.push(i);
}
function n1(e, t = {}) {
	if (typeof document > "u" || typeof window > "u") return;
	let n = g_(window.location?.origin), r = Array.isArray(e) ? e : e == null ? [] : [e], i = [], a = /* @__PURE__ */ new Set();
	for (let e of r) {
		let r = g_(e);
		r && (n && r === n || a.has(r) || (a.add(r), t1("preconnect", r, t.crossOrigin === !0, i), t1("dns-prefetch", r, !1, i)));
	}
	i.length && C(() => {
		for (let e of i) e.remove();
		i.length = 0;
	});
}
// src/composables/spatial-nav.ts
function r1(e) {
	return {
		x: (e.left + e.right) / 2,
		y: (e.top + e.bottom) / 2
	};
}
var i1 = .5, a1 = 2, o1 = 1e6;
function s1(e, t, n, r) {
	return e < r && n < t;
}
function c1(e, t, n) {
	let r = r1(e), i = null, a = 1e400;
	for (let o of n) {
		let n = r1(o.rect), s, c, l;
		switch (t) {
			case "right":
				if (n.x <= r.x + i1) continue;
				s = n.x - r.x, c = Math.abs(n.y - r.y), l = s1(e.top, e.bottom, o.rect.top, o.rect.bottom);
				break;
			case "left":
				if (n.x >= r.x - i1) continue;
				s = r.x - n.x, c = Math.abs(n.y - r.y), l = s1(e.top, e.bottom, o.rect.top, o.rect.bottom);
				break;
			case "down":
				if (n.y <= r.y + i1) continue;
				s = n.y - r.y, c = Math.abs(n.x - r.x), l = s1(e.left, e.right, o.rect.left, o.rect.right);
				break;
			case "up":
				if (n.y >= r.y - i1) continue;
				s = r.y - n.y, c = Math.abs(n.x - r.x), l = s1(e.left, e.right, o.rect.left, o.rect.right);
		}
		let u = s + a1 * c;
		l && (u -= o1), (u < a || u === a && (i === null || o.id < i.id)) && (a = u, i = o);
	}
	return i;
}
// src/composables/useSpatialNav.ts
var l1 = {
	up: ["ArrowUp"],
	down: ["ArrowDown"],
	left: ["ArrowLeft"],
	right: ["ArrowRight"]
};
function $(e) {
	return {
		left: e.left,
		top: e.top,
		right: e.right,
		bottom: e.bottom
	};
}
function u1(e) {
	return e.width <= 0 && e.height <= 0;
}
function d1() {
	let e = Array.from(Z), t = (e) => {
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
function f1(e = {}) {
	let t = {
		...l1,
		...e.keymap
	};
	function n() {
		let e = [], t = /* @__PURE__ */ new Map(), n = 0;
		for (let r of Z) {
			let i = r.getBoundingClientRect();
			if (u1(i)) continue;
			let a = String(n++);
			e.push({
				id: a,
				rect: $(i)
			}), t.set(a, r);
		}
		return {
			candidates: e,
			byId: t
		};
	}
	function r(e) {
		let t = /* @__PURE__ */ new Set();
		for (let n of Z) e.contains(n) && t.add(n);
		for (let n of ue(e)) t.add(n);
		let n = [], r = /* @__PURE__ */ new Map(), i = 0;
		for (let e of t) {
			let t = e.getBoundingClientRect();
			if (u1(t)) continue;
			let a = String(i++);
			n.push({
				id: a,
				rect: $(t)
			}), r.set(a, e);
		}
		return {
			candidates: n,
			byId: r
		};
	}
	function i(e = null) {
		let t = typeof document < "u" ? document.activeElement : null;
		if (e && t && e.contains(t)) {
			let e = t.getBoundingClientRect();
			if (!u1(e)) return $(e);
		}
		if (t && Z.has(t)) {
			let e = t.getBoundingClientRect();
			if (!u1(e)) return $(e);
		}
		if (t && t !== document.body && t !== document.documentElement) {
			let e = t.getBoundingClientRect();
			if (!u1(e) && function(e) {
				return typeof window > "u" ? !1 : e.left < window.innerWidth && e.right > 0 && e.top < window.innerHeight && e.bottom > 0;
			}($(e))) return $(e);
		}
		return null;
	}
	function a(t, a = null) {
		let { candidates: o, byId: s } = a ? r(a) : n();
		if (o.length === 0) return e.onEdge?.(t), !1;
		let c = i(a);
		if (!c) return e.onEdge?.(t), !1;
		let l = typeof document < "u" ? document.activeElement : null, u = c1(c, t, l ? o.filter((e) => s.get(e.id) !== l) : o);
		return u ? (s.get(u.id)?.focus(), !0) : (e.onEdge?.(t), !1);
	}
	function o(e) {
		for (let n of [
			"up",
			"down",
			"left",
			"right"
		]) if (t[n]?.includes(e)) return n;
		return null;
	}
	function s(t) {
		if (!j(e.enabled ?? !1) || t.defaultPrevented || t.ctrlKey || t.metaKey || t.altKey || ns(t.target)) return;
		let n = document.activeElement?.closest("[data-focus-trap]") ?? t.target?.closest?.("[data-focus-trap]"), r = o(t.key);
		r && a(r, n) && t.preventDefault();
	}
	return S(() => {
		typeof document < "u" && document.addEventListener("keydown", s);
	}), x(() => {
		typeof document < "u" && document.removeEventListener("keydown", s);
	}), {
		focus: function(e) {
			if (e) {
				if (typeof e == "string") {
					if (typeof document > "u") return;
					document.querySelector(e)?.focus();
				} else e.focus();
			}
		},
		move: a,
		focusFirst: function() {
			d1()[0]?.focus();
		},
		layerDepth: () => H.depth(),
		clearLayerFocus: () => H.clear(),
		registry: Z
	};
}
var p1 = /^[A-Za-z][A-Za-z0-9_-]*$/;
function m1(e) {
	let t = e.tagName.toLowerCase(), n = e.parentElement;
	if (!n) return t;
	let r = 0, i = 0;
	for (let t of n.children) t.tagName === e.tagName && (r += 1, t === e && (i = r));
	return r > 1 ? `${t}:nth-of-type(${i})` : t;
}
function h1() {
	if (typeof document > "u") return null;
	let e = document.activeElement;
	if (!(e instanceof HTMLElement) || e === document.body || e === document.documentElement) return null;
	if (e.id && p1.test(e.id)) return `#${e.id}`;
	let t = [], n = e;
	for (; n && n !== document.body;) {
		if (t.unshift(m1(n)), n.id && p1.test(n.id)) return "#" + n.id + (t.length > 1 ? " > " + t.slice(1).join(" > ") : "");
		n = n.parentElement;
	}
	return t.length > 0 ? t.join(" > ") : null;
}
function g1(e) {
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
var _1 = /Macintosh|Mac OS X|iPhone|iPad|iPod/;
function e0(e) {
	return function(e) {
		let t = e ?? (typeof navigator < "u" ? navigator.userAgent : "");
		return _1.test(t);
	}(e) ? "⌘K" : "Ctrl+K";
}
// src/app/PhlixApp.vue?vue&type=script&setup=true&lang.ts
var t0 = ["src", "alt"], n0 = { class: "brand-wordmark" }, r0 = {
	key: 1,
	class: "brand-tagline"
}, i0 = ["aria-expanded"], a0 = /*#__PURE__*/ W(/* @__PURE__ */ m({
	__name: "PhlixApp",
	setup(e) {
		na();
		let n = co(), r = ce(), i = se(), { t: o } = U(), m = X(), _ = te(null), v = null;
		F(() => i.meta?.fullBleed === !0, (e) => {
			e && (v || (v = import("./usePlayerUiStore-DhKUwoxd.js").then((e) => e.n).then((e) => e.usePlayerUiStore()), v.then((e) => {
				_.value = e;
			})));
		}, { immediate: !0 });
		let b = a(() => i.meta?.fullBleed === !0 && _.value?.theaterActive === !0);
		if (h_(), typeof window < "u") {
			let e = () => {
				m.warning(o("auth.sessionExpired"));
				let e = r.currentRoute.value;
				e.name !== "login" && r.hasRoute("login") && r.replace({
					name: "login",
					query: { redirect: e.fullPath }
				});
			};
			window.addEventListener("phlix:auth-expired", e), C(() => window.removeEventListener("phlix:auth-expired", e));
		}
		let x = p(() => import("./CommandPalette-BcuIIiRe.js")), S = p(() => import("./MiniPlayer-BAnHSMG5.js"));
		function E(e) {
			r.push({
				name: "player",
				params: { id: e }
			});
		}
		let D = g("phlixConfig", null), k = q(), N = D?.spatialNav;
		f1({
			enabled: N ? () => j(N.enabled ?? !0) : () => k.tv,
			keymap: N?.keymap,
			onEdge: N?.onEdge
		}), n1(__({
			imageOrigin: D?.imageOrigin ?? null,
			apiBase: D?.apiBase ?? null,
			documentOrigin: typeof window < "u" ? window.location.origin : null
		}));
		let P = J(), R = hn(), ne = a(() => ch(D));
		F(() => P.isLoggedIn && ne.value, (e) => {
			e && R.load();
		}, { immediate: !0 });
		let ie = h(), ae = null;
		function oe() {
			return ae ||= Promise.all([import("./useResumeSync-SrDkHwg4.js").then((e) => e.n), Promise.resolve().then(() => n3)]).then(([e, t]) => {
				let n = () => ({
					syncResume: e.useResumeSync().syncResume,
					reporter: t.useResumeReporter()
				});
				if (ie?.active) {
					let e = ie.run(n);
					if (e) return e;
				}
				return n();
			});
		}
		let le = D?.features?.resumeSync ?? D?.app !== "hub";
		F(() => P.isLoggedIn, (e) => {
			e && oe().then((e) => {
				le && e.syncResume();
			});
		}, { immediate: !0 }), T("resumeReporter", {
			report: (e) => oe().then((t) => t.reporter.report(e)),
			finish: () => oe().then((e) => e.reporter.finish()),
			reportFinal: () => oe().then((e) => e.reporter.reportFinal())
		});
		let V = a(() => D?.branding ?? {}), ue = a(() => V.value.wordmark ?? "Phlix"), H = mo();
		function de(e) {
			if (!H.loaded) return !1;
			let t = Array.isArray(e) ? e : [e];
			return H.items.some((e) => t.includes(e.type));
		}
		function fe(e) {
			return (!e.requiresAdmin || P.isAdmin) && (!e.requiresLibraryType || de(e.requiresLibraryType));
		}
		let W = a(() => (D?.menu ?? []).filter((e) => fe(e)));
		function pe(e) {
			return (e.children ?? []).filter((e) => fe(e));
		}
		function me(e) {
			if (e.to) {
				r.push(e.to);
				return;
			}
			let t = e.href ? as(e.href) : void 0;
			t && (e.target === "_blank" ? window.open(t, "_blank", "noopener,noreferrer") : window.location.assign(t));
		}
		let he = a(() => {
			var e = D;
			return e?.home ?? lh(e);
		}), K = a(() => lh(D)), ge = a(() => (D?.menu ?? []).some((e) => e.libraryLinks || e.requiresLibraryType || (e.children ?? []).some((e) => e.requiresLibraryType))), _e = rs();
		return F(() => P.isLoggedIn && ge.value ? _e.value : null, (e) => {
			e !== null && H.load(e);
		}, { immediate: !0 }), (e, r) => (w(), s(nh, { class: y({ "shell--flush": b.value }) }, {
			logo: I(() => [L((w(), s(M(z), {
				to: he.value,
				class: "brand"
			}, {
				default: I(() => [
					V.value.logoSrc ? (w(), l("img", {
						key: 0,
						src: V.value.logoSrc,
						alt: V.value.logoAlt ?? ue.value,
						class: "brand-logo"
					}, null, 8, t0)) : c("", !0),
					u("span", n0, [d(A(ue.value), 1), r[1] ||= u("span", { class: "brand-dot" }, ".", -1)]),
					V.value.tagline ? (w(), l("span", r0, A(V.value.tagline), 1)) : c("", !0)
				]),
				_: 1
			}, 8, ["to"])), [[M(Q)]])]),
			nav: I(() => [W.value.length ? (w(!0), l(t, { key: 0 }, O(W.value, (e) => (w(), l(t, { key: e.id }, [pe(e).length ? (w(), s(ea, {
				key: 0,
				items: function(e) {
					return pe(e).map((e) => ({
						key: e.id,
						label: e.label,
						disabled: !(e.to || e.href && as(e.href)),
						onClick: () => me(e)
					}));
				}(e)
			}, {
				default: I(({ open: t }) => [L((w(), l("button", {
					type: "button",
					class: y(["nav-link nav-link--group", { "nav-link--group-open": t }]),
					"aria-haspopup": "menu",
					"aria-expanded": t ? "true" : "false"
				}, [e.icon ? (w(), s(G, {
					key: 0,
					name: e.icon,
					class: "nav-link-icon"
				}, null, 8, ["name"])) : c("", !0), d(" " + A(e.label), 1)], 10, i0)), [[M(Q)]])]),
				_: 2
			}, 1032, ["items"])) : function(e) {
				return !!e.children?.length;
			}(e) ? c("", !0) : (w(), l(t, { key: 1 }, [L((w(), s(ee(e.href ? "a" : M(z)), {
				to: e.href ? void 0 : e.to,
				href: e.href ? M(as)(e.href) : void 0,
				target: e.href ? e.target : void 0,
				rel: e.href && e.target === "_blank" ? "noopener noreferrer" : void 0,
				class: "nav-link"
			}, {
				default: I(() => [e.icon ? (w(), s(G, {
					key: 0,
					name: e.icon,
					class: "nav-link-icon"
				}, null, 8, ["name"])) : c("", !0), d(" " + A(e.label), 1)]),
				_: 2
			}, 1032, [
				"to",
				"href",
				"target",
				"rel"
			])), [[M(Q)]]), (w(!0), l(t, null, O(e.libraryLinks ? M(H).items : [], (t) => L((w(), s(M(z), {
				key: `${e.id}-${t.id}`,
				to: {
					name: "library",
					params: { id: t.id }
				},
				class: "nav-link nav-link--sub"
			}, {
				default: I(() => [d(A(t.name), 1)]),
				_: 2
			}, 1032, ["to"])), [[M(Q)]])), 128))], 64))], 64))), 128)) : (w(), l(t, { key: 1 }, [
				L((w(), s(M(z), {
					to: he.value,
					class: "nav-link"
				}, {
					default: I(() => [d(A(M(o)("shell.browse")), 1)]),
					_: 1
				}, 8, ["to"])), [[M(Q)]]),
				L((w(), s(M(z), {
					to: `${K.value}/recommendations`,
					class: "nav-link"
				}, {
					default: I(() => [d(A(M(o)("shell.recommendations")), 1)]),
					_: 1
				}, 8, ["to"])), [[M(Q)]]),
				L((w(), s(M(z), {
					to: `${K.value}/explore`,
					class: "nav-link"
				}, {
					default: I(() => [d(A(M(o)("shell.explore")), 1)]),
					_: 1
				}, 8, ["to"])), [[M(Q)]]),
				L((w(), s(M(z), {
					to: `${K.value}/syncplay`,
					class: "nav-link"
				}, {
					default: I(() => [d(A(M(o)("syncplay.syncPlay")), 1)]),
					_: 1
				}, 8, ["to"])), [[M(Q)]]),
				L((w(), s(M(z), {
					to: `${K.value}/music`,
					class: "nav-link"
				}, {
					default: I(() => [d(A(M(o)("music.nav")), 1)]),
					_: 1
				}, 8, ["to"])), [[M(Q)]]),
				L((w(), s(M(z), {
					to: `${K.value}/playlists`,
					class: "nav-link"
				}, {
					default: I(() => [d(A(M(o)("shell.playlists")), 1)]),
					_: 1
				}, 8, ["to"])), [[M(Q)]]),
				L((w(), s(M(z), {
					to: `${K.value}/settings`,
					class: "nav-link"
				}, {
					default: I(() => [d(A(M(o)("shell.settings")), 1)]),
					_: 1
				}, 8, ["to"])), [[M(Q)]])
			], 64))]),
			actions: I(() => [
				L(f(B, {
					name: "search",
					label: M(o)("shell.openCommandPalette", { chord: M(e0)() }),
					variant: "ghost",
					onClick: r[0] ||= (e) => M(n).openPalette()
				}, null, 8, ["label"]), [[M(Q)]]),
				f(sh),
				M(P).isAdmin ? (w(), s(ta, { key: 0 })) : c("", !0),
				f(ng)
			]),
			default: I(() => [
				b.value ? c("", !0) : (w(), s(ah, { key: 0 })),
				f(M(re)),
				M(R).gateOpen || M(R).arming && !M(R).loaded ? (w(), s(o_, { key: 1 })) : c("", !0),
				M(n).open ? (w(), s(M(x), { key: 2 })) : c("", !0),
				M(P).isLoggedIn ? (w(), s(M(S), {
					key: 3,
					onExpand: E
				})) : c("", !0),
				f(m_)
			]),
			_: 1
		}, 8, ["class"]));
	}
}), [["__scopeId", "data-v-550ea9ef"]]), o0 = { class: "phlix-not-found" }, s0 = /*#__PURE__*/ W(/* @__PURE__ */ m({
	__name: "NotFoundPage",
	setup(e) {
		let { t } = U(), n = ce();
		function r() {
			n.hasRoute("browse") ? n.replace({ name: "browse" }) : n.replace("/");
		}
		return (e, n) => (w(), l("div", o0, [f(os, {
			icon: "search",
			title: M(t)("notFound.title"),
			description: M(t)("notFound.description")
		}, {
			actions: I(() => [f(Y, {
				variant: "solid",
				size: "sm",
				onClick: r
			}, {
				default: I(() => [d(A(M(t)("notFound.goHome")), 1)]),
				_: 1
			})]),
			_: 1
		}, 8, ["title", "description"])]));
	}
}), [["__scopeId", "data-v-c6233715"]]), c0 = "1.1.2", l0 = null, u0 = [
	"login",
	"signup",
	"connect"
], d0 = /dynamically imported module|importing a module script failed|preload css|loading chunk|chunkloaderror/i;
function f0(e, t, n = !1, r = { name: "browse" }) {
	let i = typeof e.name == "string" ? e.name : "";
	return u0.includes(i) || e.meta?.public === !0 ? !0 : t ? e.meta?.requiresAdmin === !0 && !n ? r : !0 : {
		name: "login",
		query: e.fullPath ? { redirect: e.fullPath } : {}
	};
}
var p0 = "mcp-tokens", m0 = "mcp-tokens", h0 = "/app", g0 = "/player/:id";
function _0(e = h0, t) {
	return {
		id: p0,
		label: uc(t)("nav.mcpTokens"),
		icon: "key",
		to: `${e}/${m0}`
	};
}
var ev = "library", tv = "music", nv = "music";
function rv(e, t, n = !0) {
	return e.name === tv || e.name !== ev || !n || t !== nv ? null : { name: tv };
}
function iv(e, t) {
	var n;
	let r = e.meta?.title;
	if (typeof r == "string" && r) return t(r);
	let i = (n = typeof e.name == "string" ? e.name : "") ? l0?.(n) ?? null : null;
	return i ? t("shell.navAdminGroup", { label: i }) : null;
}
function av(e, t) {
	if (e !== "hub" || t === null || t === "") return "";
	let n;
	try {
		n = new URL(t);
	} catch {
		return console.warn(`[phlix-ui] mediaDirectBaseFor: rejected currentServerUrl (${t}) — not an absolute URL (phlix-ui-shell-044); media falls back to the relay/api base.`), "";
	}
	return n.protocol !== "https:" && n.protocol !== "http:" ? (console.warn(`[phlix-ui] mediaDirectBaseFor: rejected currentServerUrl (${t}) — scheme ${n.protocol} is not https:/http: (phlix-ui-shell-044); media falls back to the relay/api base.`), "") : t.replace(/\/+$/, "");
}
function ov(e) {
	let t = e.routerBase ?? "/app", n = [
		{
			path: t === "" ? "/" : t,
			name: "browse",
			meta: { title: "shell.browse" },
			component: () => import("./BrowsePage-phkA7KEr.js")
		},
		{
			path: `${t}/media/:id`,
			name: "media",
			component: () => import("./MediaDetailPage-I56UNp1C.js")
		},
		{
			path: `${t}/media/:id/season/:season`,
			name: "season",
			component: () => import("./SeasonPage-BNp1yUDF.js")
		},
		{
			path: `${t}/library/:id`,
			name: "library",
			component: () => import("./LibraryPage-BupInm5Q.js")
		},
		{
			path: `${t}${g0}`,
			name: "player",
			meta: { fullBleed: !0 },
			component: () => import("./PlayerPage-BfJb1Jf5.js")
		},
		{
			path: `${t}/login`,
			name: "login",
			meta: { title: "auth.loginTitle" },
			component: () => import("./LoginPage-DlHE2T-D.js")
		},
		{
			path: `${t}/signup`,
			name: "signup",
			meta: { title: "auth.signupTitle" },
			component: () => import("./SignupPage-DnZnPBt1.js")
		},
		{
			path: `${t}/connect`,
			name: "connect",
			meta: { title: "connect.title" },
			component: () => import("./ConnectPage-QRynrwD1.js")
		},
		{
			path: `${t}/settings`,
			name: "settings",
			meta: { title: "settings.title" },
			component: () => import("./SettingsPage-CwO4-Bqy.js")
		},
		{
			path: `${t}/explore`,
			name: "explore",
			meta: { title: "explore.title" },
			component: () => import("./ExplorePage-Ce__0rAO.js")
		},
		{
			path: `${t}/recommendations`,
			name: "recommendations",
			meta: { title: "recommendations.title" },
			component: () => import("./RecommendationsPage-BncEbGzd.js")
		},
		{
			path: `${t}/history`,
			name: "history",
			meta: { title: "history.title" },
			component: () => import("./WatchHistoryPage-Cg_UPte1.js")
		},
		{
			path: `${t}/syncplay`,
			name: "syncplay",
			meta: { title: "syncplay.syncPlay" },
			component: () => import("./SyncPlayPage-DbWrpw1I.js")
		},
		{
			path: `${t}/music`,
			name: "music",
			meta: { title: "music.title" },
			component: () => import("./MusicLibraryPage-DPyENt0u.js")
		},
		{
			path: `${t}/parental`,
			name: "parental",
			meta: { title: "parental.title" },
			component: () => import("./ParentalControlsPage-DatZ3GyT.js")
		},
		{
			path: `${t}/profiles`,
			name: "profiles",
			meta: { title: "profiles.manageTitle" },
			component: () => import("./ProfilesPage-BFRJnMWV.js")
		},
		{
			path: `${t}/playlists`,
			name: "playlists",
			component: () => import("./PlaylistsPage-DsTTaDgC.js")
		},
		{
			path: `${t}/playlists/:id`,
			name: "playlist",
			component: () => import("./PlaylistDetailPage-CIhNZgVp.js")
		}
	];
	return e.app === "hub" && n.push({
		path: `${t}/${m0}`,
		name: p0,
		meta: { title: "mcpTokens.title" },
		component: () => import("./McpTokensPage-gwI2KhNU.js")
	}), e.extraRoutes && n.push(...e.extraRoutes), n.push({
		path: `${t}/:pathMatch(.*)*`,
		name: "catchall",
		meta: { public: !0 },
		component: s0
	}), n;
}
function sv(e) {
	typeof window < "u" && (window.__PHLIX_UI_VERSION__ = c0);
	let t = typeof window < "u" ? window.__PHLIX__ : void 0, n = {
		...typeof window < "u" && window.__PHLIX__ ? window.__PHLIX__ : {
			app: "server",
			apiBase: "",
			routerBase: h0,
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
	}), ni(n.deviceHeaders ?? {}), ui(n.tokenStore ?? null);
	try {
		r = (typeof window > "u" ? null : window.localStorage.getItem("phlix.connection.apiBase")) || n.apiBase || "";
	} catch {
		r = n.apiBase || "";
	}
	tt(r), ra(n.defaultTheme, n.defaultTv);
	let i = D(typeof document < "u" && document.documentElement.getAttribute("data-tv") === "true"), s = n.spatialNav !== void 0;
	i.value && n.spatialNav === void 0 && (n.spatialNav = { enabled: () => i.value });
	let c = /* @__PURE__ */ new Map();
	rc(n.branding?.wordmark), fe(n.locale);
	let l = uc(n.messages), u = ne();
	if (!ht()) {
		let e = q(u);
		n.defaultTheme && (e.theme = n.defaultTheme), n.defaultTv !== void 0 && (e.tv = n.defaultTv);
	}
	let d = ie({
		history: ae(),
		routes: ov(n),
		scrollBehavior(e, t, n) {
			if (i.value && n !== null) {
				let t = c.get(e.fullPath);
				t !== void 0 && g1(t);
			}
			return n ?? { top: 0 };
		}
	}), f = n.home ? { path: n.home } : { name: "browse" }, p = ps(u);
	if (p.configure(n.onConnectionChange ?? null), n.hubRelay) try {
		fn(n.hubRelay);
	} catch (e) {
		console.warn("[phlix-ui] hub relay bootstrap failed — continuing without the relay.", e);
	}
	let m = () => p.apiBase || n.apiBase, h = cs(u), g = a(() => function(e, t, n) {
		return e === "hub" && n ? `${t}/api/v1/servers/${n}/proxy` : t;
	}(n.app, m(), h.currentServerId)), _ = a(() => av(n.app, h.currentServerUrl));
	function v(e) {
		if (e.name !== ev) return !0;
		let t = e.params.id, n = Array.isArray(t) ? t[0] : t;
		if (!n) return !0;
		let r = mo(u);
		return r.loaded ? rv(e, r.byId(n)?.type, d.hasRoute(tv)) ?? !0 : (r.load(g.value).catch(() => void 0), !0);
	}
	d.beforeEach(async (e, t) => {
		if (i.value && t.matched.length > 0) {
			let e = h1();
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
		let a = J(u), o;
		return e.meta?.requiresAdmin === !0 ? a.isLoggedIn === !0 && a.user === null ? (o = f0(e, !0, !0, f), a.init().then(() => {
			if (d.currentRoute.value.fullPath !== e.fullPath) return;
			let t = f0(e, a.isLoggedIn, a.isAdmin, f);
			t !== !0 && d.replace(t).catch(() => void 0);
		}).catch(() => void 0)) : (await a.init(), o = f0(e, a.isLoggedIn, a.isAdmin, f)) : a.isLoggedIn === !0 ? (a.init().catch(() => void 0), o = f0(e, !0, !1, f)) : (await a.init(), o = f0(e, a.isLoggedIn, a.isAdmin, f)), o === !0 ? v(e) : o;
	}), d.afterEach((e) => {
		ic(iv(e, l));
	});
	let y = !1, b = !1;
	d.onError((e) => {
		(typeof e == "string" ? d0.test(e) : e instanceof Error && d0.test(e.message)) && (y || (y = !0, console.warn("[phlix-ui] Route chunk failed to load — a reload fetches the current version.", e)), typeof window > "u" || b || (b = !0, X(u).show({
			message: l("shell.chunkLoadFailed"),
			tone: "warning",
			duration: 0,
			action: {
				label: l("shell.reload"),
				onClick: () => window.location.reload()
			}
		})));
	});
	let x = o(a0);
	if (x.provide("apiBase", a(() => m())), x.provide("mediaApiBase", g), x.provide("mediaDirectBase", _), x.provide("loginPath", a(() => `${n.routerBase ?? "/app"}/login`)), x.provide(uo, n.commands ?? []), x.provide("phlixConfig", n), x.use(u), x.provide("auth", J(u)), x.use(d), _o(x), go(!!n.spatialNav), !s) {
		let e = q(u), t = F(() => e.tv, (e) => {
			i.value = e, go(e), e || Z.clear();
		}), n = x.unmount;
		x.unmount = () => {
			t(), go(!1), Z.clear(), n();
		};
	}
	let S = n.hubRelay;
	if (S) {
		let e = J(u), t = F(() => e.accessToken, (e) => {
			if (e === null) sn();
			else if (an() === null) try {
				fn(S);
			} catch (e) {
				console.warn("[phlix-ui] hub relay re-open failed — continuing without the relay.", e);
			}
		}), n = x.unmount;
		x.unmount = () => {
			t(), sn(), n();
		};
	}
	let C = F(() => p.apiBase, () => tt(m())), w = x.unmount;
	return x.unmount = () => {
		C(), w();
	}, x;
}
// src/components/ui/Reveal.vue
var cv = /*#__PURE__*/ W(/* @__PURE__ */ m({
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
		let t = e, n = D(null), r = D(!1), i = D(!1), a = null, o = typeof window < "u" && typeof window.matchMedia == "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		return S(() => {
			o ? r.value = !0 : t.whenVisible && typeof IntersectionObserver < "u" ? (a = new IntersectionObserver((e) => {
				e.some((e) => e.isIntersecting) && (r.value = !0, a?.disconnect(), a = null);
			}, { threshold: .1 }), n.value && a.observe(n.value)) : requestAnimationFrame(() => requestAnimationFrame(() => r.value = !0));
		}), x(() => {
			a?.disconnect(), a = null;
		}), (t, a) => (w(), s(ee(e.tag), {
			ref_key: "el",
			ref: n,
			class: y(["phlix-reveal", {
				"is-revealed": r.value,
				"is-settled": i.value
			}]),
			style: b({
				"--reveal-delay": `${e.delay}ms`,
				"--reveal-y": `${e.y}px`
			}),
			onTransitionend: a[0] ||= (e) => i.value = !0
		}, {
			default: I(() => [k(t.$slots, "default", {}, void 0, !0)]),
			_: 3
		}, 40, ["class", "style"]));
	}
}), [["__scopeId", "data-v-9ef4ad05"]]), lv = /*#__PURE__*/ W(/* @__PURE__ */ m({
	__name: "PageTransition",
	props: { mode: { default: "fade" } },
	setup(e) {
		return (t, n) => (w(), s(r, {
			name: `phlix-page-${e.mode}`,
			mode: "out-in"
		}, {
			default: I(() => [k(t.$slots, "default", {}, void 0, !0)]),
			_: 3
		}, 8, ["name"]));
	}
}), [["__scopeId", "data-v-06639673"]]), uv = { class: "phlix-help-popover" }, dv = [
	"aria-expanded",
	"aria-controls",
	"aria-label"
], fv = { class: "phlix-help-popover__header" }, pv = { class: "phlix-help-popover__title" }, mv = { class: "phlix-help-popover__body" }, hv = /*#__PURE__*/ W(/* @__PURE__ */ m({
	__name: "HelpPopover",
	props: /*@__PURE__*/ _({
		helpText: {},
		helpLinks: { default: void 0 },
		title: { default: void 0 },
		fieldLabel: { default: void 0 }
	}, {
		open: {
			type: Boolean,
			default: !1
		},
		openModifiers: {}
	}),
	emits: ["update:open"],
	setup(e) {
		let { t } = U(), i = e, o = `phlix-help-popover-${N()}`, d = a(() => i.fieldLabel ? t("common.helpFor", { field: i.fieldLabel }) : t("common.help")), p = P(e, "open"), m = D(null), h = D(null), { style: g, updatePosition: _ } = im(m, h, {
			gap: 6,
			fallbackWidth: 320,
			fallbackHeight: 200
		}, p);
		function y() {
			p.value = !1, m.value?.focus();
		}
		function S() {
			p.value ? y() : p.value || (p.value = !0, v(() => {
				_(), h.value?.querySelector("button,[contenteditable]")?.focus?.();
			}));
		}
		function C(e) {
			p.value && m.value && h.value && !m.value.contains(e.target) && !h.value.contains(e.target) && y();
		}
		return F(p, (e) => {
			e ? document.addEventListener("pointerdown", C, !0) : document.removeEventListener("pointerdown", C, !0);
		}, { immediate: !0 }), x(() => {
			document.removeEventListener("pointerdown", C, !0);
		}), V(h, p, {
			lockScroll: !1,
			onEscape: () => (y(), !0)
		}), (i, a) => (w(), l("span", uv, [u("button", {
			ref_key: "triggerEl",
			ref: m,
			type: "button",
			class: "phlix-help-popover__trigger",
			"aria-expanded": p.value,
			"aria-controls": p.value ? o : void 0,
			"aria-label": d.value,
			onClick: S
		}, [f(G, {
			name: "info",
			size: .9
		}), a[0] ||= u("span", { class: "phlix-help-popover__badge" }, "?", -1)], 8, dv), (w(), s(n, { to: "body" }, [f(r, { name: "phlix-help-popover" }, {
			default: I(() => [p.value ? (w(), l("div", {
				key: 0,
				id: o,
				ref_key: "panelEl",
				ref: h,
				class: "phlix-help-popover__panel",
				style: b(M(g)),
				role: "dialog",
				"aria-modal": "false"
			}, [u("header", fv, [u("span", pv, A(e.title ?? M(t)("help.defaultTitle")), 1), f(B, {
				name: "x",
				label: M(t)("common.close"),
				size: "sm",
				class: "phlix-help-popover__close",
				onClick: y
			}, null, 8, ["label"])]), u("div", mv, [f(rm, {
				text: e.helpText,
				links: e.helpLinks
			}, null, 8, ["text", "links"])])], 4)) : c("", !0)]),
			_: 1
		})]))]));
	}
}), [["__scopeId", "data-v-01f8fdf8"]]), gv = ["aria-label", "role"], _v = {
	key: 1,
	class: "rating-badge__no-rating"
}, ey = /*#__PURE__*/ W(/* @__PURE__ */ m({
	__name: "RatingBadge",
	props: {
		rating: {},
		maxStars: { default: 5 },
		size: { default: "md" }
	},
	setup(e) {
		let { t: n } = U(), r = e, i = a(() => r.rating === null ? 0 : Math.round(r.rating / 10 * r.maxStars)), o = a(() => r.rating !== null), c = a(() => `rating-badge--${r.size}`), u = a(() => r.rating === null ? n("rating.none") : n("rating.outOfTen", { score: r.rating.toFixed(1) }));
		return (r, a) => (w(), l("div", {
			class: y(["rating-badge", [c.value, { "is-unrated": !o.value }]]),
			"aria-label": u.value,
			role: o.value ? "img" : void 0
		}, [o.value ? (w(!0), l(t, { key: 0 }, O(e.maxStars, (e) => (w(), s(G, {
			key: e,
			name: "star",
			class: y(["rating-badge__star", { "is-filled": e <= i.value }])
		}, null, 8, ["class"]))), 128)) : (w(), l("span", _v, A(M(n)("rating.none")), 1))], 10, gv));
	}
}), [["__scopeId", "data-v-c160b8ff"]]), ty = { class: "user-rating-picker__signin" }, ny = [
	"disabled",
	"aria-label",
	"onMouseenter",
	"onClick"
], ry = /*#__PURE__*/ W(/* @__PURE__ */ m({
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
		let { t: r } = U(), i = e, o = n, d = J(), p = X(), m = D(null), h = D(!1), g = rs();
		function _() {
			return new pi({ baseUrl: g.value });
		}
		let v = a(() => !h.value || m.value === null ? i.modelValue : m.value / i.size * 10), b = a(() => v.value === null ? 0 : Math.round(v.value / 10 * i.size)), x = a(() => d.isLoggedIn), S = D(!1);
		function C() {
			h.value = !1, m.value = null;
		}
		async function T(e) {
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
		return (n, a) => (w(), l("div", {
			class: y(["user-rating-picker", { "is-readonly": e.readonly }]),
			onMouseleave: C
		}, [x.value ? (w(), l(t, { key: 1 }, [(w(!0), l(t, null, O(e.size, (t) => (w(), l("button", {
			key: t,
			type: "button",
			class: y(["user-rating-picker__star", {
				"is-filled": t <= b.value,
				"is-hovered": h.value && t <= m.value
			}]),
			disabled: e.readonly || S.value,
			"aria-label": M(r)("rating.rateStar", {
				star: t,
				max: e.size
			}),
			onMouseenter: (e) => function(e) {
				!i.readonly && x.value && (h.value = !0, m.value = e);
			}(t),
			onClick: (e) => T(t)
		}, [f(G, { name: "star" })], 42, ny))), 128)), S.value ? (w(), s(G, {
			key: 0,
			name: "spinner",
			class: "user-rating-picker__spinner"
		})) : c("", !0)], 64)) : (w(), l(t, { key: 0 }, [f(G, {
			name: "lock",
			class: "user-rating-picker__lock"
		}), u("span", ty, A(M(r)("rating.signInToRate")), 1)], 64))], 34));
	}
}), [["__scopeId", "data-v-3b89fc61"]]), iy = {
	name: "admin-dashboard",
	path: "dashboard",
	label: "nav.dashboard",
	icon: "speed",
	component: () => import("./DashboardPage-y4eqG3zA.js")
}, ay = {
	name: "admin-users",
	path: "users",
	label: "nav.users",
	icon: "user",
	component: () => import("./UsersPage-U1wFhpT_.js")
}, oy = {
	name: "admin-logs",
	path: "logs",
	label: "nav.logs",
	icon: "list",
	component: () => import("./LogsPage-cnhF9DaF.js")
}, sy = {
	name: "admin-webhooks",
	path: "webhooks",
	label: "nav.webhooks",
	icon: "settings",
	component: () => import("./WebhooksPage-q2CUm9Og.js")
}, cy = {
	name: "admin-webhook-logs",
	path: "webhook-logs",
	label: "nav.webhookLogs",
	icon: "list",
	component: () => import("./WebhookLogsPage-YGC-SrCU.js")
}, ly = {
	name: "admin-services",
	path: "services",
	label: "nav.services",
	icon: "star",
	component: () => import("./ServicesPage-Dtflu9Mp.js")
}, uy = {
	name: "admin-integrations",
	path: "integrations",
	label: "nav.integrations",
	icon: "settings",
	component: () => import("./IntegrationsPage-Bab0cyJG.js")
}, dy = {
	name: "admin-backup",
	path: "backup",
	label: "nav.backup",
	icon: "bookmark",
	component: () => import("./BackupPage-MPcDPl_L.js")
}, fy = {
	name: "admin-cast",
	path: "cast-devices",
	label: "nav.castDevices",
	icon: "cast",
	component: () => import("./CastDevicesPage-DFo2Hz8W.js")
}, py = {
	name: "admin-dlna",
	path: "dlna",
	label: "nav.dlnaServer",
	icon: "monitor",
	component: () => import("./DlnaServerPage-c7TZyLHs.js")
}, my = {
	name: "admin-remote-access",
	path: "remote-access",
	label: "nav.remoteAccess",
	icon: "expand",
	component: () => import("./RemoteAccessPage-Ds0yukr_.js")
}, hy = {
	name: "admin-livetv",
	path: "livetv",
	label: "nav.liveTv",
	icon: "tv",
	component: () => import("./LiveTvPage-DPwtgx-1.js")
}, gy = {
	name: "admin-collections",
	path: "collections",
	label: "nav.collections",
	icon: "list",
	component: () => import("./CollectionsPage-Cbz9tntC.js")
}, _y = {
	name: "admin-history",
	path: "history",
	label: "nav.watchHistory",
	icon: "film",
	component: () => import("./HistoryPage-_eRUSMvb.js")
}, e2 = {
	name: "admin-syncplay",
	path: "syncplay",
	label: "nav.syncPlay",
	icon: "play",
	component: () => import("./SyncPlayPage-JHgk8wrr.js")
}, t2 = {
	name: "admin-libraries",
	path: "libraries",
	label: "nav.libraries",
	icon: "image",
	component: () => import("./LibrariesPage-KxSgDzks.js")
}, n2 = {
	name: "admin-duplicates",
	path: "duplicates",
	label: "nav.duplicates",
	icon: "filter",
	component: () => import("./DuplicatesPage-D3oY_1aZ.js")
}, r2 = {
	name: "admin-plugins",
	path: "plugins",
	label: "nav.plugins",
	icon: "settings",
	component: () => import("./PluginsPage-Dbi-fQ2F.js")
}, i2 = {
	name: "admin-tasks",
	path: "tasks",
	label: "nav.tasks",
	icon: "refresh",
	component: () => import("./TasksPage-C6F1qW5S.js")
}, a2 = {
	name: "admin-transcoding",
	path: "transcoding",
	label: "nav.transcoding",
	icon: "play",
	component: () => import("./TranscodingSettingsPage-CE3mRQH-.js")
}, o2 = {
	name: "admin-settings",
	path: "settings",
	label: "nav.settings",
	icon: "settings",
	component: () => import("./SettingsPage-Dwt64PqP.js")
}, s2 = {
	name: "admin-hub-dashboard",
	path: "dashboard",
	label: "nav.dashboard",
	icon: "speed",
	component: () => import("./HubDashboardPage-DmiJo5Sy.js")
}, c2 = {
	name: "admin-metrics",
	path: "metrics",
	label: "nav.serverTraffic",
	icon: "speed",
	component: () => import("./MetricsPage-Dz7_khMk.js").then((e) => e.t)
}, l2 = {
	name: "admin-audit-logs",
	path: "audit-logs",
	label: "nav.auditLogs",
	icon: "eye",
	component: () => import("./AuditLogsPage-DBimwFoc.js")
}, u2 = {
	name: "admin-requests",
	path: "requests",
	label: "nav.requestQueue",
	icon: "list",
	component: () => import("./RequestsPage-6LIqwIv0.js")
}, d2 = [
	iy,
	c2,
	ay,
	oy,
	sy,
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
	a2,
	i2,
	o2,
	s2,
	l2,
	u2
], f2 = null, p2 = null;
function m2(e, t) {
	return (t ? uc(t) : p2 ??= uc())(e);
}
function h2(e, t) {
	if (!e) return null;
	f2 ??= Object.fromEntries(d2.map((e) => [e.name, e.label]));
	let n = f2[e];
	return n === void 0 ? null : m2(n, t);
}
var g2 = [
	ay,
	oy,
	o2
], _2 = [
	iy,
	c2,
	sy,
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
	a2,
	i2
], e4 = [
	s2,
	c2,
	l2,
	u2
], t4 = [
	iy,
	c2,
	ay,
	oy,
	sy,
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
	a2,
	i2,
	o2
], n4 = [
	s2,
	c2,
	...g2,
	l2,
	u2
];
function r4(e = "/app", t = t4, n) {
	(function(e) {
		l0 = e;
	})((e) => h2(e, n));
	let r = `${e}/admin`, i = t.map((e) => ({
		...e,
		label: m2(e.label, n)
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
		component: () => import("./AdminLayout-A4Os5di2.js"),
		props: {
			base: e,
			pages: i
		},
		children: a
	}];
}
function i4(e = "/app", t) {
	return r4(e, t4, t);
}
function a4(e = "/app", t) {
	return r4(e, n4, t);
}
function o4(e = "/app", t = t4, n) {
	let r = `${e}/admin`;
	return [{
		id: "admin",
		label: m2("nav.admin", n),
		icon: "settings",
		children: t.map((e) => ({
			id: e.name,
			label: m2(e.label, n),
			icon: e.icon,
			to: `${r}/${e.path}`
		}))
	}];
}
// src/components/ProfileImageSettings.vue?vue&type=script&setup=true&lang.ts
var s4 = { class: "pis" }, c4 = { class: "pis__group" }, l4 = { class: "pis__avatar-wrap" }, u4 = { class: "pis__avatar" }, d4 = ["src"], f4 = {
	key: 1,
	class: "pis__avatar-initials",
	"aria-hidden": "true"
}, p4 = {
	key: 0,
	class: "pis__pending"
}, m4 = { class: "pis__pending-name" }, h4 = { class: "pis__pending-size" }, g4 = { class: "pis__actions" }, _4 = 5242880, e3 = /*#__PURE__*/ W(/* @__PURE__ */ m({
	__name: "ProfileImageSettings",
	setup(e) {
		let { imgSrc: t } = nr(), n = [
			"image/png",
			"image/jpeg",
			"image/webp"
		], r = J(), i = X(), o = g("phlixConfig", null), { t: s } = U(), p = D(null), m = D(null), h = D(null), _ = D(!1), v = D(!1);
		function y() {
			h.value &&= (URL.revokeObjectURL(h.value), null);
		}
		x(y);
		function b(e) {
			let t = e.currentTarget.files?.[0] ?? null;
			t && (n.includes(t.type) ? t.size > _4 ? (i.error(s("profiles.avatarTooLarge")), S()) : (y(), m.value = t, h.value = URL.createObjectURL(t)) : (i.error(s("profiles.avatarInvalidType")), S()));
		}
		function S() {
			p.value && (p.value.value = ""), m.value = null;
		}
		function C() {
			y(), m.value = null, S();
		}
		let T = a(() => h.value ? h.value : r.user?.avatar_url ? r.user.avatar_url : null), E = a(() => {
			let e = (r.user?.name ?? r.user?.username ?? "").trim().split(/\s+/).filter(Boolean);
			return e.length === 0 ? "?" : e.length === 1 ? e[0].slice(0, 2).toUpperCase() : (e[0][0] + e[e.length - 1][0]).toUpperCase();
		}), O = a(() => r.user?.avatar_url != null);
		async function k() {
			if (m.value && !_.value) {
				_.value = !0;
				try {
					await r.uploadAvatar(m.value), i.success(s("profiles.avatarUpdated")), m.value = null;
				} catch (e) {
					i.error(mf(e, s("profiles.avatarUploadFailed"), o?.locale));
				} finally {
					_.value = !1;
				}
			}
		}
		async function ee() {
			if (!v.value) {
				v.value = !0;
				try {
					await r.deleteAvatar(), i.success(s("profiles.avatarRemoved")), C();
				} catch (e) {
					i.error(mf(e, s("profiles.avatarRemoveFailed"), o?.locale));
				} finally {
					v.value = !1;
				}
			}
		}
		let te = a(() => _.value || v.value);
		return (e, n) => (w(), l("div", s4, [u("section", c4, [
			n[2] ||= u("h3", { class: "pis__title" }, "Profile Image", -1),
			u("div", l4, [u("div", u4, [T.value ? (w(), l("img", {
				key: 0,
				src: M(t)(T.value),
				alt: "Your profile image",
				class: "pis__avatar-img"
			}, null, 8, d4)) : (w(), l("span", f4, A(E.value), 1))]), m.value ? (w(), l("div", p4, [u("p", m4, A(m.value.name), 1), u("p", h4, A((m.value.size / 1024).toFixed(1)) + " KB", 1)])) : c("", !0)]),
			u("input", {
				ref_key: "fileInput",
				ref: p,
				type: "file",
				accept: "image/png,image/jpeg,image/webp",
				class: "pis__file-input",
				onChange: b
			}, null, 544),
			u("div", g4, [f(Y, {
				variant: "solid",
				"left-icon": m.value ? "arrow-up" : "image",
				loading: _.value,
				disabled: te.value,
				onClick: n[0] ||= (e) => m.value ? k() : (p.value?.click(), void 0)
			}, {
				default: I(() => [d(A(m.value ? "Upload" : "Choose Image"), 1)]),
				_: 1
			}, 8, [
				"left-icon",
				"loading",
				"disabled"
			]), f(Y, {
				variant: "ghost",
				"left-icon": (m.value, "x"),
				loading: v.value,
				disabled: te.value || !m.value && !O.value,
				onClick: n[1] ||= (e) => m.value ? C() : ee()
			}, {
				default: I(() => [d(A(m.value ? "Cancel" : "Remove"), 1)]),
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
function t3(e, t) {
	let n = hf(), r = !1, i = e.currentRoute.value.name, a = e.currentRoute.value.path, o = () => {
		let t = e.currentRoute.value;
		return i === void 0 ? t.path === a : t.name === i;
	};
	n.setLibraryId(void 0), n.applyQuery(e.currentRoute.value.query), n.fetchMedia(j(t));
	let s = F(() => JSON.stringify(n.toQuery()), () => {
		r || (r = !0, e.replace({ query: n.toQuery() }).finally(() => {
			r = !1;
		}), n.scheduleFetch(j(t)));
	}), c = F(() => e.currentRoute.value.query, (e) => {
		r || o() && JSON.stringify(e) !== JSON.stringify(n.toQuery()) && (r = !0, n.applyQuery(e), r = !1, n.fetchMedia(j(t)));
	});
	return () => {
		s(), c(), n.cancelScheduled(), n.abortInflight();
	};
}
// src/composables/useResumeReporter.ts
var n3 = /* @__PURE__ */ e({
	S506_FINALPOS_TOKEN: () => r3,
	useResumeReporter: () => c3
}), r3 = "S506FINALPOSX9P4", i3 = "phlix.deviceId", a3 = 15e3;
function o3(e) {
	return e instanceof dr && (e.status === 401 || e.status === 404);
}
function s3() {
	if (typeof localStorage > "u") return "web";
	try {
		let e = localStorage.getItem(i3);
		return e || (e = typeof crypto < "u" && typeof crypto.randomUUID == "function" ? crypto.randomUUID() : `web-${Date.now()}-${Math.random().toString(36).slice(2)}`, localStorage.setItem(i3, e)), e;
	} catch {
		return "web";
	}
}
function c3() {
	let e = dp(), t = J(), n = s3(), r = null, i = 0, a = !1, o = null;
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
		if (!(a || !n && l - i < a3)) {
			a = !0;
			try {
				let n = await s();
				if (!n) return;
				await t.client.post(`/api/v1/sessions/${encodeURIComponent(n)}/progress`, {
					media_item_id: c.id,
					position_ticks: Math.floor(e.position * fp),
					duration_ticks: Math.floor(e.duration * fp),
					is_paused: !e.playing
				}), i = l;
			} catch (e) {
				o3(e) && (r = null);
			} finally {
				a = !1;
			}
		}
	}
	let l = F(() => Math.floor(e.position), () => void c()), u = F(() => e.playing, () => void c(!0)), d = F(() => t.isLoggedIn, (e) => {
		e || (r = null);
	});
	return h() && C(() => {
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
				o3(e) && (r = null);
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
					position_ticks: Math.floor(i.position * fp),
					duration_ticks: Math.floor(i.duration * fp),
					is_paused: !i.playing
				});
			} catch (e) {
				o3(e) && (r = null);
			}
		}
	};
}
// src/index.ts
var l3 = p(() => import("./MediaDetail-WMGZ-IX4.js").then((e) => e.n)), u3 = p(() => import("./MetadataMatchModal-BxH95awK.js").then((e) => e.n)), d3 = p(() => import("./FilterBar-CYULalTN.js").then((e) => e.n)), f3 = p(() => import("./LibraryScanPage-CA5GTWvy.js")), p3 = p(() => import("./MyServersPage-Du3K1y52.js")), m3 = p(() => import("./ServerDetailPage-LnwvbcfT.js")), h3 = p(() => import("./FederationPage-nSlGK0uy.js")), g3 = p(() => import("./FederationSharesPage-D_2f1ubj.js")), _3 = p(() => import("./ManageSharesPage-Nyw1_9xL.js")), e6 = p(() => import("./SharedWithMePage-Ds81yW8e.js")), t6 = p(() => import("./RequestsPage-CzQupq2s.js")), n6 = p(() => import("./InviteLinksPage-60uZOmFb.js")), r6 = p(() => import("./AcceptInvitePage-CQ8ryokL.js")), i6 = p(() => import("./SearchPage-Cn8zmpez.js")), a6 = p(() => import("./SecuritySettingsPage-Cg2gjp3c.js").then((e) => e.n)), o6 = p(() => import("./DeviceSessionsPage-WFzmocUH.js").then((e) => e.n)), s6 = p(() => import("./MusicAlbumPage-CKXSsXSf.js")), c6 = p(() => import("./MusicArtistsPage-_6dj4V5W.js")), l6 = p(() => import("./MusicArtistPage-BtKlBtWO.js")), u6 = p(() => import("./MusicTracksPage-DnXW_3BK.js")), d6 = p(() => import("./MusicPlayerPage-CzrrrRyr.js")), f6 = p(() => import("./BooksPage-DsnBLqYb.js")), p6 = p(() => import("./BookDetailPage-Ckv6FPCa.js")), m6 = p(() => import("./BookReaderPage-Dnln0ujy.js")), h6 = p(() => import("./AudiobooksPage-BSs1jUT_.js")), g6 = p(() => import("./AudiobookDetailPage-DkJ4fpTL.js")), _6 = p(() => import("./AudiobookPlayerPage-C9fN-hL0.js")), eb = p(() => import("./PhotoAlbumsPage-DPXLzffe.js")), tb = p(() => import("./PhotoAlbumPage-BeJ-tCkG.js")), nb = p(() => import("./PhotoViewPage-oDccYI6Q.js")), rb = p(() => import("./PhotoSlideshowPage-D87cufWY.js"));
export { gn as ACTIVE_PROFILE_KEY, tu as ALL_LOGS, r6 as AcceptInvitePage, ad as AdminBackupApi, od as AdminCastApi, ud as AdminCollectionsApi, nu as AdminDashboardApi, sd as AdminDlnaServerApi, dd as AdminHistoryApi, lf as AdminHubDashboardApi, id as AdminIntegrationsApi, hd as AdminLibrariesApi, ld as AdminLiveTvApi, eu as AdminLogsApi, cf as AdminMaintenanceApi, hl as AdminMetadataSourcesApi, af as AdminPluginsApi, cd as AdminRemoteAccessApi, rd as AdminServicesApi, gd as AdminSettingsApi, fd as AdminSyncPlayApi, gu as AdminUsersApi, td as AdminWebhooksApi, pi as ApiClient, dr as ApiError, le as AppBackdrop, nh as AppLayout, g6 as AudiobookDetailPage, _6 as AudiobookPlayerPage, h6 as AudiobooksPage, lt as BUILT_IN_THEME_IDS, il as Badge, p6 as BookDetailPage, m6 as BookReaderPage, f6 as BooksPage, Y as Button, ec as CONNECTION_API_BASE_KEY, ms as CONNECTION_CONFIRMED_ORIGIN_KEY, ls as CURRENT_SERVER_ID_KEY, ss as CURRENT_SERVER_NAME_KEY, _l as Card, sl as Chip, ll as Combobox, ul as ConfirmDialog, ci as CookieTokenStore, gt as DEFAULT_CAPTION_STYLE, mc as DEFAULT_MESSAGES, mt as DEFAULT_PREFERENCES, du as DEFAULT_THROTTLE_BPS, o6 as DeviceSessionsPage, gr as ERROR_CATALOG_CODES, mi as ERROR_CATALOG_LOADERS, gi as ERROR_MESSAGES, _r as ERROR_TITLES, os as EmptyState, _t as FOCUS_RING_MIN_CONTRAST, de as FOCUS_TRAP_ATTR, h3 as FederationPage, g3 as FederationSharesPage, d3 as FilterBar, hi as GENERIC_ERROR_MESSAGE, ln as HUB_SYNC_PLAY_PORT, hv as HelpPopover, rm as HelpText, G as Icon, B as IconButton, gl as Input, n6 as InviteLinksPage, po as Kbd, pd as LIBRARY_TYPES, oi as LOCALE_CODES, rr as LOCALE_LOADERS, f3 as LibraryScanPage, ii as LocalStorageTokenStore, ff as LoginForm, of as MAINTENANCE_ENDPOINTS, sf as MAINTENANCE_TASK_NAMES, nn as MAX_EXTENDS_DEPTH, p0 as MCP_TOKENS_ROUTE_NAME, m0 as MCP_TOKENS_ROUTE_PATH, ep as MEDIA_CACHE_TTL_MS, li as MUSIC_PAGE_SIZE, no as MalformedCastEnvelopeError, _3 as ManageSharesPage, el as MediaCard, l3 as MediaDetail, nl as MediaGrid, fl as MediaHomeRow, rl as MediaRow, ea as Menu, u3 as MetadataMatchModal, _i as Modal, s6 as MusicAlbumPage, l6 as MusicArtistPage, c6 as MusicArtistsPage, d6 as MusicPlayerPage, u6 as MusicTracksPage, p3 as MyServersPage, tm as NOW_TICK_MS, pr as NetworkError, g0 as PLAYER_ROUTE_PATH, nf as PLUGIN_SECRET_MASK, cc as PLURAL_CATEGORIES, mu as PROFILE_LAST_ERROR_CODE, cu as PROFILE_LAST_ERROR_TEXT, gc as PageHint, lv as PageTransition, a0 as PhlixApp, tb as PhotoAlbumPage, eb as PhotoAlbumsPage, rb as PhotoSlideshowPage, nb as PhotoViewPage, e3 as ProfileImageSettings, ru as RATING_LABELS, fu as RATING_MAX, hu as RATING_OPTIONS, iu as RATING_RANKS, lu as RATING_WRITE_ORDER, up as REQUEST_SEARCH_DEBOUNCE_MS, pp as RESUME_MAX_RATIO, mp as RESUME_MIN_SECONDS, ut as RING_GROUND_KEYS, h0 as ROUTER_BASE_DEFAULT, ey as RatingBadge, t6 as RequestsPage, cv as Reveal, md as SCAN_JOB_TYPES, _d as SETTINGS_SECRET_MASK, sp as SORT_TITLE_ARTICLES, nd as SUBSCRIBABLE_EVENTS, i6 as SearchPage, a6 as SecuritySettingsPage, cl as Select, m3 as ServerDetailPage, e6 as SharedWithMePage, um as Sheet, pf as SignupForm, dl as Skeleton, al as Slider, ml as SourcePriorityEditor, ts as Spinner, ol as Switch, oa as SyncPlayControls, tn as THEME_CACHE_KEY, st as THEME_TOKEN_ALLOWLIST, oo as THEME_TV_ATTR, _u as THROTTLE_BPS_LEVELS, au as THROTTLE_BPS_OPTIONS, di as TMDB_UNCONFIGURED_CODE, pl as Tabs, tl as ThumbRating, sr as TimeoutError, m_ as ToastHost, es as Tooltip, ry as UserRatingPicker, ed as WEBHOOK_EVENT_CATEGORIES, mn as activeProfileStorageKey, he as activeThemeStyle, o4 as adminMenu, ra as applyStoredThemeEarly, en as applyThemeTokens, c1 as bestCandidate, t3 as bindMediaStoreToRouter, r4 as buildAdminRoutes, a4 as buildHubAdminRoutes, dn as buildHubRelayUrl, df as buildMediaQuery, uf as buildMediaUrl, i4 as buildServerAdminRoutes, np as cacheMediaItem, _f as clearMediaItemCache, ct as clearThemeTokens, sn as closeHubRelayConnection, g2 as commonAdminPages, ap as compareByStrippedTitle, ge as compositedContrastOver, sv as createPhlixApp, uc as createTranslator, lp as debounce, ao as deriveAccentVars, cr as errMessage, mr as errorCodeMessage, ir as errorCodeTitle, cp as fetchLibraries, hp as fetchThemes, K as focusRingLawViolation, Q as focusable, Z as focusableRegistry, ac as formatPageTitle, fo as fuzzyScore, fi as getApi, ei as getDefaultApiHeaders, an as getHubRelaySocket, gf as getMediaItemCacheEntry, ht as hasStoredPreferences, e4 as hubAdminPages, _o as installFocusable, gs as isAllowedBase, it as isAllowedThemeToken, pt as isBuiltInThemeId, hr as isErrorCatalogLoaded, un as isHubRelayCustodyStarved, tp as isMediaItemCacheFresh, lr as isOffline, or as isPhlixErrorLocaleCode, ai as isPhlixLocaleCode, fs as isPlaintextPublic, oc as isPluralTemplate, us as isPrivateHost, ar as isRegisteredErrorCode, er as isRewritableImagePath, pe as isSafeThemeTokenValue, si as isTmdbUnconfigured, ha as listAirPlayDevices, eo as listCastDevices, fa as listDlnaRenderers, aa as listRokuDevices, fr as loadErrorCatalog, ur as loadLocaleMessages, lo as matchCommand, _0 as mcpTokensMenuItem, fc as mergeMessages, hs as normalizeBase, ou as normalizeRatingCode, ft as normalizeServerTheme, fn as openHubRelayConnection, _s as originOf, on as parsePendingCommandFrame, nt as parseThemeColor, ga as pauseAirPlay, to as pauseCast, sa as pauseDlna, c0 as phlixUiVersion, pa as playAirPlay, ro as playCast, rf as pluginErrorCode, tf as pluginValidationErrors, dc as plural, pc as pluralCategory, sc as pluralCount, lc as pluralize, ds as probeServer, pu as ratingDisplayLabel, uu as ratingWriteIndex, rt as readCachedTheme, dt as readStoredPreferences, r1 as rectCenter, ti as resetCookieSessionProbe, tr as resolveImageSrc, _n as resolveImageSrcset, su as resolveRatingCode, at as resolveThemeBase, _e as resolveThemeTokens, ri as resolveTokenStoreMode, as as safeHref, et as sanitizeThemeTokens, ca as seekCast, la as seekDlna, hc as selectPluralTemplate, _a as sendToRoku, _2 as serverAdminPages, rc as setAppName, ni as setDefaultApiHeaders, ui as setDefaultTokenStore, cn as setHubRelayCustodyStarveListener, ic as setPageTitle, go as setSpatialStampsEnabled, tt as setThemeCacheOrigin, op as sortLibraries, ho as spatialStampsEnabled, ma as startAirPlay, da as startDlna, ua as stopAirPlay, ia as stopCast, io as stopDlna, ip as stripLeadingArticle, so as takeOverCast, ot as themeCacheKey, rn as themeCacheScopeFor, is as useApiBase, J as useAuthStore, h_ as useCommandPaletteHotkey, co as useCommandStore, ps as useConnectionStore, V as useFocusTrap, nr as useImageSrc, mo as useLibrariesStore, rs as useMediaApiBase, hf as useMediaStore, U as useMessages, em as useNow, _p as useOnline, nc as usePageTitle, dp as usePlayerStore, n1 as usePreconnect, q as usePreferencesStore, _c as usePrefetch, hn as useProfileStore, c3 as useResumeReporter, nm as useResumeSync, cs as useServerStore, ef as useSettingsPrefsStore, f1 as useSpatialNav, na as useTheme, gp as useThemesStore, X as useToastStore, rp as useUserItemDataStore, tc as withScheme, me as writeCachedTheme };

//# sourceMappingURL=phlix-ui.js.map