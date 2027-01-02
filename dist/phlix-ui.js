import { t as e } from "./rolldown-runtime-BMBA7GOT.js";
import { Fragment as t, Teleport as n, Transition as r, TransitionGroup as i, computed as a, createApp as o, createBlock as s, createCommentVNode as c, createElementBlock as l, createElementVNode as u, createTextVNode as d, createVNode as f, defineAsyncComponent as p, defineComponent as m, getCurrentScope as h, inject as g, mergeModels as _, mergeProps as v, nextTick as y, normalizeClass as b, normalizeStyle as x, onBeforeUnmount as S, onMounted as C, onScopeDispose as w, openBlock as T, provide as E, readonly as D, ref as O, renderList as k, renderSlot as A, resolveDynamicComponent as j, shallowRef as ee, toDisplayString as M, toValue as N, unref as P, useId as F, useModel as te, watch as I, withCtx as L, withDirectives as R, withModifiers as ne } from "vue";
import { createPinia as z } from "pinia";
import { RouterLink as B, RouterView as re, createRouter as ie, createWebHistory as ae, routerKey as oe, useRoute as se, useRouter as ce } from "vue-router";
import { i as le } from "./safeRedirect-CDtrgn1L.js";
import { t as ue } from "./Sheet-B4yf3fy4.js";
import { t as V } from "./IconButton-8aotsTxz.js";
import { A as de, B as H, C as fe, D as pe, E as me, F as he, I as ge, L as _e, M as et, N as tt, O as U, P as nt, R as rt, S as it, T as at, V as ot, a as W, b as st, i as ct, j as lt, k as ut, n as dt, r as ft, t as pt, v as mt, w as ht, x as gt, y as _t, z as en } from "./usePreferencesStore-C7JiIWty.js";
import { n as G, t as tn } from "./useMessages-du0UkR0w.js";
import { t as K } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
import { t as q } from "./Icon-CW9FfPUX.js";
import { a as nn, c as rn, i as an, l as on, n as sn, o as cn, r as ln, s as un, t as dn } from "./useSyncPlayStore-CAHWg6DB.js";
import { a as fn, i as pn, l as mn, n as hn, o as gn, r as _n, s as er } from "./useFocusTrap-Bhq5su6N.js";
import { n as tr, r as J } from "./useAuthStore-BJfMhGFt.js";
import { n as nr, r as rr, t as ir } from "./useProfileStore-gc9oYquX.js";
import { i as ar, n as or, r as sr, t as cr } from "./useImageSrc-CaP_4WBe.js";
import { A as lr, C as ur, D as dr, E as fr, F as pr, I as mr, L as hr, M as gr, N as _r, O as ei, P as ti, S as ni, T as ri, _ as ii, b as ai, c as oi, d as si, f as ci, g as li, h as ui, j as di, k as fi, l as pi, m as mi, n as hi, o as gi, p as _i, r as ea, s as ta, t as na, v as ra, x as ia, y as aa } from "./client-xVUBlPak.js";
import { t as oa } from "./Modal-wkBgQ-kM.js";
import { t as Y } from "./Button-CvISsL1K.js";
import { t as sa } from "./Menu-CZx8-ycC.js";
import { t as ca } from "./NetworkHealthIndicator-BEo6Hxa_.js";
import { t as X } from "./useToastStore-C-q9iRWV.js";
import { C as la, S as ua, _ as da, a as fa, b as pa, c as ma, d as ha, f as ga, g as _a, h as eo, i as to, l as no, m as ro, n as io, o as ao, p as oo, r as so, s as co, t as lo, u as uo, v as fo, w as po, x as mo, y as ho } from "./cast-BQekbUQn.js";
import { a as go, i as _o, n as es, r as ts, t as ns } from "./Kbd-D5uzZwVy.js";
import { t as rs } from "./useLibrariesStore-Ce6RF7LF.js";
import { a as is, c as as, d as os, f as ss, h as cs, i as ls, l as us, m as ds, n as fs, o as ps, p as ms, r as hs, s as gs, t as _s, u as ec } from "./idle-BPmkqdDI.js";
import { t as tc } from "./Tooltip-DxBvVj1S.js";
import { t as nc } from "./Spinner-q4MCONFh.js";
import { a as rc, i as ic, n as Z, o as ac, r as Q } from "./focusable-l1Lj_jgT.js";
import { a as oc } from "./shortcuts-CuSeV4Y5.js";
import { n as sc, t as cc } from "./useApiBase-BXD5Hbq6.js";
import { t as lc } from "./safeHref-DBJvnC9v.js";
import { t as uc } from "./EmptyState-C6OX1yXY.js";
import { n as dc, r as fc, t as pc } from "./useServerStore-XMDpISqo.js";
import { a as mc, c as hc, i as gc, l as _c, n as el, o as tl, r as nl, s as rl, t as il, u as al } from "./useConnectionStore-Bp5S0PX_.js";
import { i as ol, n as sl, r as cl, t as ll } from "./usePageTitle-B0s_b3Ed.js";
import { a as ul, c as dl, i as fl, l as pl, n as ml, o as hl, r as gl, s as _l, t as eu, u as tu } from "./messages-p2HrOjMQ.js";
import { t as nu } from "./PageHint-BoDezRPV.js";
import { o as ru, t as iu } from "./MediaCard-C9XdZ-za.js";
import { t as au } from "./ThumbRating-bxl5BlWw.js";
import { t as ou } from "./MediaGrid-CPKgO7rl.js";
import { t as su } from "./MediaRow-_hE-_bZY.js";
import { t as cu } from "./Badge-CU4oiu5A.js";
import { t as lu } from "./Slider-D4YcUPpx.js";
import { t as uu } from "./Switch-DNmdjxy3.js";
import { t as du } from "./Chip-vLzrJ-GF.js";
import { t as fu } from "./Select-DqEB1R3a.js";
import { t as pu } from "./Combobox-D6ote8sm.js";
import { t as mu } from "./ConfirmDialog-8ussXG8K.js";
import { t as hu } from "./Skeleton-BYvmo4Wh.js";
import { t as gu } from "./HomeRow-Dz5Z0LcW.js";
import { t as _u } from "./Tabs-Ce41aYm1.js";
import { n as ed, t as td } from "./metadata-sources-hfHuagUC.js";
import { t as nd } from "./Input-CyO2BmwZ.js";
import { t as rd } from "./Card-oOVf7Pm-.js";
import { n as id, t as ad } from "./logs-CB7kkhau.js";
import { t as od } from "./dashboard-Cjf9kP2x.js";
import { a as sd, c as cd, d as ld, f as ud, h as dd, i as fd, l as pd, m as md, n as hd, o as gd, p as _d, r as ef, s as tf, t as nf, u as rf } from "./users--CwwA4i7.js";
import { i as af, n as of, r as sf } from "./webhooks-D0zxEa_m.js";
import { t as cf } from "./services-DR_2KVPA.js";
import { t as lf } from "./integrations-Dc3sTDpk.js";
import { t as uf } from "./backup-DPKIhFp5.js";
import { t as df } from "./cast-CBgecRy4.js";
import { t as ff } from "./dlnaServer-Dm35N1Bd.js";
import { t as pf } from "./remoteAccess-Dep6vZ2j.js";
import { t as mf } from "./liveTv-D11wUikG.js";
import { t as hf } from "./collections-B4YNfX6M.js";
import { t as gf } from "./history-BqJ6yWPU.js";
import { t as _f } from "./syncPlay-Jr6KS0mt.js";
import { n as ep, r as tp, t as np } from "./libraries-mqegUx5r.js";
import { n as rp, r as ip, t as ap } from "./useSettingsPrefs-6VhQjj6W.js";
import { i as op, n as sp, r as cp, t as lp } from "./plugins-i5wyD5WF.js";
import { n as up, r as dp, t as fp } from "./maintenance-D27ZbWGd.js";
import { t as pp } from "./hubDashboard-DRR_rrXy.js";
import { n as mp, t as hp } from "./media-query-BSZV7EI8.js";
import { t as gp } from "./LoginForm-DGbhDZ6c.js";
import { t as _p } from "./SignupForm-vjuKibkC.js";
import { r as em } from "./wireErrors-DSe3aD-u.js";
import { t as tm } from "./useMediaStore-xQuXSupU.js";
import { a as nm, i as rm, n as im, o as am, r as om, t as sm } from "./useUserItemDataStore-C9t59XpG.js";
import { a as cm, i as lm, n as um, r as dm, t as fm } from "./libraries-D35YGpRB.js";
import { n as pm, t as mm } from "./debounce-Cz3OzTuk.js";
import { i as hm, n as gm, o as _m, r as eh } from "./usePlayerStore-CSvVmUAE.js";
import { n as th, t as nh } from "./useThemesStore-DJ5HOsvT.js";
import { t as rh } from "./useOnline-BNl9otos.js";
import { n as ih, t as ah } from "./useNow-rr-491h2.js";
import { t as oh } from "./useResumeSync-BKm9uRrV.js";
import { t as sh } from "./HelpText-B9nGcGQs.js";
import { t as ch } from "./useAnchoredPlacement-BQatBxmG.js";
// src/composables/useHeaderHideOnScroll.ts
function lh(e) {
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
var uh = { class: "shell" }, dh = {
	class: "shell__skip",
	href: "#main"
}, fh = { class: "shell__inner" }, ph = { class: "shell__brand" }, mh = ["aria-label"], hh = { class: "shell__actions" }, gh = {
	id: "main",
	tabindex: "-1",
	class: "shell__main"
}, _h = {
	key: 0,
	class: "shell__footer"
}, eg = /*#__PURE__*/ K(/* @__PURE__ */ m({
	__name: "AppLayout",
	setup(e) {
		let t = W(), n = O(!1), r = O(null), { t: i } = G(), { isHidden: a } = lh(r);
		return (e, o) => (T(), l("div", uh, [
			u("a", dh, M(P(i)("shell.skipToContent")), 1),
			f(le, { enabled: P(t).atmosphere }, null, 8, ["enabled"]),
			u("header", {
				ref_key: "barRef",
				ref: r,
				class: b(["shell__bar", { "is-hidden": P(a) }])
			}, [u("div", fh, [
				u("div", ph, [A(e.$slots, "logo", {}, () => [o[3] ||= u("span", { class: "shell__wordmark" }, [d("Phlix"), u("span", { class: "shell__dot" }, ".")], -1)], !0)]),
				u("nav", {
					class: "shell__nav",
					"aria-label": P(i)("shell.primaryNav")
				}, [A(e.$slots, "nav", {}, void 0, !0)], 8, mh),
				o[4] ||= u("span", { class: "shell__spacer" }, null, -1),
				u("div", hh, [A(e.$slots, "actions", {}, void 0, !0)]),
				e.$slots.nav ? (T(), s(V, {
					key: 0,
					class: "shell__hamburger",
					name: "menu",
					label: P(i)("shell.openMenu"),
					variant: "ghost",
					onClick: o[0] ||= (e) => n.value = !0
				}, null, 8, ["label"])) : c("", !0)
			])], 2),
			u("main", gh, [A(e.$slots, "default", {}, void 0, !0)]),
			e.$slots.footer ? (T(), l("footer", _h, [A(e.$slots, "footer", {}, void 0, !0)])) : c("", !0),
			f(ue, {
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
}), [["__scopeId", "data-v-6d049a05"]]), tg = {
	key: 0,
	class: "custody-starve",
	role: "status",
	"aria-live": "polite"
}, ng = { class: "custody-starve__copy" }, rg = /*#__PURE__*/ K(/* @__PURE__ */ m({
	__name: "CustodyStarveBanner",
	setup(e) {
		let t = dn(), { t: n } = G(), r = a(() => t.syncPlayCustodyStarved || t.hubRelayCustodyStarved), i = O(!1);
		I(r, (e, t) => {
			e && !t && (i.value = !1);
		});
		let o = a(() => r.value && !i.value);
		return (e, t) => o.value ? (T(), l("div", tg, [
			f(q, {
				name: "alert",
				class: "custody-starve__icon"
			}),
			u("span", ng, M(P(n)("shell.custodyStarveBanner")), 1),
			u("button", {
				type: "button",
				class: "custody-starve__dismiss",
				onClick: t[0] ||= (e) => i.value = !0
			}, M(P(n)("common.dismiss")), 1)
		])) : c("", !0);
	}
}), [["__scopeId", "data-v-2c4f551a"]]), ig = ["aria-label", "title"], ag = /*#__PURE__*/ K(/* @__PURE__ */ m({
	__name: "ThemeToggle",
	setup(e) {
		let t = W(), { t: n } = G(), r = g(oe, null), i = [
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
		return (e, t) => u.value ? (T(), s(V, {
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
			default: L(() => [f(q, { name: m.value }, null, 8, ["name"])]),
			_: 1
		}, 8, ["aria-label", "title"])) : (T(), l("span", {
			key: 2,
			class: "phlix-themetoggle phlix-themetoggle--inert",
			role: "button",
			tabindex: "0",
			"aria-disabled": "true",
			"aria-label": h.value,
			title: h.value
		}, [f(q, { name: m.value }, null, 8, ["name"])], 8, ig));
	}
}), [["__scopeId", "data-v-bfefba1b"]]);
function og(e) {
	return e?.features?.profiles ?? e?.app !== "hub";
}
// src/app/shellPaths.ts
function sg(e) {
	return e?.routerBase ?? "/app";
}
// src/app/UserMenu.vue?vue&type=script&setup=true&lang.ts
var cg = ["aria-label", "aria-expanded"], lg = {
	key: 0,
	class: "usermenu__avatar"
}, ug = ["src", "alt"], dg = ["data-initials"], fg = ["aria-label"], pg = { class: "usermenu__head" }, mg = { class: "usermenu__avatar usermenu__avatar--lg" }, hg = ["src", "alt"], gg = ["data-initials"], _g = { class: "usermenu__name" }, e_ = /*#__PURE__*/ K(/* @__PURE__ */ m({
	__name: "UserMenu",
	setup(e) {
		let n = J(), r = rr(), i = ce(), o = g("phlixConfig", null), p = a(() => sg(o)), m = a(() => og(o)), { t: h } = G(), { imgSrc: _ } = cr(), v = O(!1), y = O(null), b = O(null), x = a(() => n.user?.username || n.user?.name || n.user?.email || h("shell.account")), C = O(!1);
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
		er(b, v, {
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
		}, [P(n).isLoggedIn ? (T(), l("span", lg, [P(n).user?.avatar_url && !C.value ? (T(), l("img", {
			key: 0,
			src: P(_)(P(n).user.avatar_url),
			alt: x.value,
			class: "usermenu__avatar-img",
			onError: r[0] ||= (e) => C.value = !0
		}, null, 40, ug)) : (T(), l("span", {
			key: 1,
			class: "usermenu__avatar-initials",
			"data-initials": w(x.value),
			"aria-hidden": "true"
		}, null, 8, dg))])) : (T(), s(q, {
			key: 1,
			name: "user"
		}))], 8, cg), v.value ? (T(), l("div", {
			key: 0,
			ref_key: "panelEl",
			ref: b,
			class: "usermenu__panel",
			role: "menu",
			"aria-label": P(h)("shell.account"),
			tabindex: "-1",
			onKeydown: L
		}, [P(n).isLoggedIn ? (T(), l(t, { key: 0 }, [
			u("div", pg, [u("span", mg, [P(n).user?.avatar_url && !C.value ? (T(), l("img", {
				key: 0,
				src: P(_)(P(n).user.avatar_url),
				alt: x.value,
				class: "usermenu__avatar-img",
				onError: r[2] ||= (e) => C.value = !0
			}, null, 40, hg)) : (T(), l("span", {
				key: 1,
				class: "usermenu__avatar-initials",
				"data-initials": w(x.value),
				"aria-hidden": "true"
			}, null, 8, gg))]), u("span", _g, M(x.value), 1)]),
			u("button", {
				type: "button",
				class: "usermenu__item",
				role: "menuitem",
				onClick: r[3] ||= (e) => D(`${p.value}/history`)
			}, [f(q, { name: "film" }), d(" " + M(P(h)("shell.watchHistory")), 1)]),
			u("button", {
				type: "button",
				class: "usermenu__item",
				role: "menuitem",
				"data-testid": "usermenu-playlists",
				onClick: r[4] ||= (e) => D(`${p.value}/playlists`)
			}, [f(q, { name: "list" }), d(" " + M(P(h)("shell.playlists")), 1)]),
			m.value ? (T(), l(t, { key: 0 }, [
				j.value ? (T(), l("button", {
					key: 0,
					type: "button",
					class: "usermenu__item",
					role: "menuitem",
					"data-testid": "usermenu-switch-profile",
					onClick: A
				}, [f(q, { name: "users" }), d(" " + M(P(h)("shell.switchProfile")), 1)])) : c("", !0),
				u("button", {
					type: "button",
					class: "usermenu__item",
					role: "menuitem",
					"data-testid": "usermenu-manage-profiles",
					onClick: r[5] ||= (e) => D(`${p.value}/profiles`)
				}, [f(q, { name: "settings" }), d(" " + M(P(h)("shell.manageProfiles")), 1)]),
				N.value ? (T(), l("button", {
					key: 1,
					type: "button",
					class: "usermenu__item",
					role: "menuitem",
					"data-testid": "usermenu-parental",
					onClick: F
				}, [f(q, { name: "lock" }), d(" " + M(P(h)("shell.parentalControls")), 1)])) : c("", !0)
			], 64)) : c("", !0),
			u("button", {
				type: "button",
				class: "usermenu__item",
				role: "menuitem",
				onClick: r[6] ||= (e) => D(`${p.value}/settings`)
			}, [f(q, { name: "settings" }), d(" " + M(P(h)("shell.settings")), 1)]),
			u("button", {
				type: "button",
				class: "usermenu__item",
				role: "menuitem",
				onClick: k
			}, [f(q, { name: "log-out" }), d(" " + M(P(h)("shell.signOut")), 1)])
		], 64)) : (T(), l("button", {
			key: 1,
			type: "button",
			class: "usermenu__item",
			role: "menuitem",
			onClick: r[7] ||= (e) => D(`${p.value}/login`)
		}, [f(q, { name: "user" }), d(" " + M(P(h)("shell.signIn")), 1)]))], 40, fg)) : c("", !0)], 512));
	}
}), [["__scopeId", "data-v-a7848e73"]]), t_ = { class: "pin-prompt__hint" }, n_ = {
	class: "pin-prompt__label",
	for: "pin-prompt-field"
}, r_ = [
	"disabled",
	"aria-describedby",
	"aria-invalid",
	"value"
], i_ = ["id"], a_ = { class: "pin-prompt__actions" }, o_ = /*#__PURE__*/ K(/* @__PURE__ */ m({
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
		let n = e, r = t, i = rr(), { t: o } = G(), p = O(""), m = O(!1), h = O(""), g = O(null), _ = a(() => `pin-prompt-error-${n.profileId || "none"}`), v = a(() => p.value.length > 0 && !m.value);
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
		return (t, n) => (T(), s(oa, {
			"model-value": e.modelValue,
			title: P(o)("profiles.pinTitle"),
			"onUpdate:modelValue": n[1] ||= (e) => {
				e || x();
			}
		}, {
			default: L(() => [u("form", {
				class: "pin-prompt",
				onSubmit: ne(b, ["prevent"])
			}, [
				u("p", t_, M(P(o)("profiles.pinHint", { name: e.profileName })), 1),
				u("label", n_, M(P(o)("profiles.pinLabel")), 1),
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
				}, null, 40, r_),
				h.value ? (T(), l("p", {
					key: 0,
					id: _.value,
					class: "pin-prompt__error",
					"data-testid": "pin-prompt-error",
					role: "alert",
					"aria-live": "assertive"
				}, M(h.value), 9, i_)) : c("", !0),
				u("div", a_, [f(Y, {
					variant: "ghost",
					type: "button",
					disabled: m.value,
					onClick: x
				}, {
					default: L(() => [d(M(P(o)("profiles.cancel")), 1)]),
					_: 1
				}, 8, ["disabled"]), f(Y, {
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
}), [["__scopeId", "data-v-8e5e15e2"]]), s_ = ["aria-label"], c_ = { class: "whos__inner" }, l_ = { class: "whos__title" }, u_ = {
	key: 0,
	class: "whos__states",
	"data-testid": "whos-loading",
	"aria-live": "polite"
}, d_ = { class: "whos__state-text" }, f_ = {
	key: 1,
	class: "whos__states",
	"data-testid": "whos-error",
	role: "alert"
}, p_ = { class: "whos__state-text" }, m_ = {
	key: 2,
	class: "whos__grid"
}, h_ = [
	"disabled",
	"data-testid",
	"onClick"
], g_ = {
	class: "whos__avatar",
	"aria-hidden": "true"
}, __ = ["src"], e1 = {
	key: 1,
	class: "whos__avatar-initials"
}, t1 = { class: "whos__name" }, n1 = {
	key: 0,
	class: "whos__active-badge"
}, r1 = {
	key: 3,
	class: "whos__inline-error",
	role: "alert"
}, i1 = /*#__PURE__*/ K(/* @__PURE__ */ m({
	__name: "WhoIsWatching",
	setup(e) {
		let n = rr(), r = J(), i = ce(), { t: o } = G(), s = g("phlixConfig", null), d = a(() => {
			let e = n.error ?? "", t = n.errorCode;
			if (t === null) return e;
			if (dr(t)) return ni(t, s?.locale, e);
			let r = o(t);
			return r === t ? e : r;
		}), { imgSrc: p } = cr(), m = a(() => n.loading && !n.loaded), h = a(() => n.loaded === !1 && n.error !== null), _ = O(null), v = O(!0);
		function x() {
			r.logout();
		}
		er(_, v, { onEscape: () => h.value ? (x(), !0) : !1 }), I(() => n.loaded, (e) => {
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
		}, [u("div", c_, [
			u("h1", l_, M(P(o)("profiles.whoIsWatching")), 1),
			m.value ? (T(), l("div", u_, [r[3] ||= u("span", {
				class: "whos__spinner",
				"aria-hidden": "true"
			}, null, -1), u("p", d_, M(P(o)("profiles.loading")), 1)])) : h.value ? (T(), l("div", f_, [
				u("p", p_, M(d.value), 1),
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
			])) : (T(), l("ul", m_, [(T(!0), l(t, null, k(P(n).profiles, (e) => (T(), l("li", {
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
				u("span", g_, [e.avatar_url ? (T(), l("img", {
					key: 0,
					src: P(p)(e.avatar_url),
					alt: "",
					class: "whos__avatar-img"
				}, null, 8, __)) : (T(), l("span", e1, M(S(e.name)), 1))]),
				u("span", t1, M(e.name), 1),
				e.is_active ? (T(), l("span", n1, M(P(o)("profiles.active")), 1)) : c("", !0)
			], 10, h_)]))), 128))])),
			P(n).error && P(n).loaded ? (T(), l("p", r1, M(d.value), 1)) : c("", !0),
			f(o_, {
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
		])], 8, s_));
	}
}), [["__scopeId", "data-v-31aba26c"]]), a1 = ["aria-label"], o1 = [
	"role",
	"onPointerenter",
	"onPointerleave",
	"onFocusin",
	"onFocusout"
], s1 = { class: "phlix-toast__content" }, c1 = {
	key: 0,
	class: "phlix-toast__title"
}, l1 = { class: "phlix-toast__message" }, u1 = ["onClick"], d1 = 0, f1 = /*#__PURE__*/ K(/* @__PURE__ */ m({
	__name: "ToastHost",
	props: { position: { default: "bottom" } },
	setup(e) {
		let { t: r } = G(), a = X(), o = {
			neutral: "info",
			success: "success",
			warning: "alert",
			error: "error",
			info: "info"
		}, d = (e) => e.icon ?? o[e.tone];
		return C(() => {
			d1++;
		}), S(() => {
			d1--;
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
				f(q, {
					name: d(e),
					class: "phlix-toast__icon"
				}, null, 8, ["name"]),
				u("div", s1, [e.title ? (T(), l("p", c1, M(e.title), 1)) : c("", !0), u("p", l1, M(e.message), 1)]),
				e.action ? (T(), l("button", {
					key: 0,
					type: "button",
					class: "phlix-toast__action",
					onClick: (t) => {
						e.action.onClick(), P(a).dismiss(e.id);
					}
				}, M(e.action.label), 9, u1)) : c("", !0),
				f(V, {
					name: "x",
					label: P(r)("common.dismiss"),
					size: "sm",
					class: "phlix-toast__close",
					onClick: (t) => P(a).dismiss(e.id)
				}, null, 8, ["label", "onClick"])
			], 42, o1))), 128))]),
			_: 1
		})], 10, a1)]));
	}
}), [["__scopeId", "data-v-c50b7927"]]);
// src/composables/useCommandPaletteHotkey.ts
function p1() {
	let e = go(), t = (t) => {
		!t.metaKey && !t.ctrlKey || t.altKey || t.key !== "k" && t.key !== "K" || (t.preventDefault(), e.togglePalette());
	};
	typeof document < "u" && typeof document.addEventListener == "function" && (document.addEventListener("keydown", t), w(() => document.removeEventListener("keydown", t)));
}
// src/composables/useIdleScreensaver.ts
function m1() {
	let e = W(), t = g("phlixConfig", null), n = O(!1), r = Date.now(), i = a(() => gs(e.screensaverDelaySeconds));
	function o() {
		r = Date.now();
	}
	if (typeof window < "u") {
		let a = (e) => {
			r = Date.now(), n.value && (e.type === "keydown" ? (e.stopImmediatePropagation(), e.preventDefault(), n.value = !1) : e.type === "pointermove" && (n.value = !1));
		};
		for (let e of _s) window.addEventListener(e, a, {
			capture: !0,
			passive: !1
		});
		let s = () => {
			document.visibilityState === "visible" && o();
		};
		document.addEventListener("visibilitychange", s);
		let c = setInterval(() => {
			n.value = ds({
				enabled: ms(t?.features) && e.screensaver === !0,
				visible: document.hidden !== !0,
				mediaPlaying: ec(document),
				layerDepth: fn(),
				fieldFocused: os(document.activeElement),
				elapsedMs: as(Date.now(), r),
				delayMs: i.value * 1e3
			});
		}, is);
		w(() => {
			clearInterval(c), document.removeEventListener("visibilitychange", s);
			for (let e of _s) window.removeEventListener(e, a, { capture: !0 });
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
function h1(e, t) {
	let n = (e ?? "").trim(), r;
	if (!n) return null;
	try {
		r = t ? new URL(n, t) : new URL(n);
	} catch {
		return null;
	}
	return r.protocol === "http:" || r.protocol === "https:" ? r.origin : null;
}
function g1(e) {
	let t = h1(e.documentOrigin) ?? void 0, n = (e.imageOrigin ?? "").trim() || (e.apiBase ?? "").trim();
	if (!n) return null;
	let r = h1(n, t);
	return !r || t && r === t ? null : r;
}
function _1(e, t) {
	let n = document.head.querySelectorAll(`link[rel~="${e}"]`);
	for (let e of Array.from(n)) if (h1(e.href) === t) return !0;
	return !1;
}
function e0(e, t, n, r) {
	if (_1(e, t)) return;
	let i = document.createElement("link");
	i.rel = e, i.href = t, n && (i.crossOrigin = "anonymous"), document.head.appendChild(i), r.push(i);
}
function t0(e, t = {}) {
	if (typeof document > "u" || typeof window > "u") return;
	let n = h1(window.location?.origin), r = Array.isArray(e) ? e : e == null ? [] : [e], i = [], a = /* @__PURE__ */ new Set();
	for (let e of r) {
		let r = h1(e);
		r && (n && r === n || a.has(r) || (a.add(r), e0("preconnect", r, t.crossOrigin === !0, i), e0("dns-prefetch", r, !1, i)));
	}
	i.length && w(() => {
		for (let e of i) e.remove();
		i.length = 0;
	});
}
// src/composables/spatial-nav.ts
function n0(e) {
	return {
		x: (e.left + e.right) / 2,
		y: (e.top + e.bottom) / 2
	};
}
var r0 = .5, i0 = 2, a0 = 1e6;
function o0(e, t, n, r) {
	return e < r && n < t;
}
function s0(e, t, n) {
	let r = n0(e), i = null, a = 1e400;
	for (let o of n) {
		let n = n0(o.rect), s, c, l;
		switch (t) {
			case "right":
				if (n.x <= r.x + r0) continue;
				s = n.x - r.x, c = Math.abs(n.y - r.y), l = o0(e.top, e.bottom, o.rect.top, o.rect.bottom);
				break;
			case "left":
				if (n.x >= r.x - r0) continue;
				s = r.x - n.x, c = Math.abs(n.y - r.y), l = o0(e.top, e.bottom, o.rect.top, o.rect.bottom);
				break;
			case "down":
				if (n.y <= r.y + r0) continue;
				s = n.y - r.y, c = Math.abs(n.x - r.x), l = o0(e.left, e.right, o.rect.left, o.rect.right);
				break;
			case "up":
				if (n.y >= r.y - r0) continue;
				s = r.y - n.y, c = Math.abs(n.x - r.x), l = o0(e.left, e.right, o.rect.left, o.rect.right);
		}
		let u = s + i0 * c;
		l && (u -= a0), (u < a || u === a && (i === null || o.id < i.id)) && (a = u, i = o);
	}
	return i;
}
// src/composables/useSpatialNav.ts
var c0 = {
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
function l0(e) {
	return e.width <= 0 && e.height <= 0;
}
function u0() {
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
function d0(e = {}) {
	let t = {
		...c0,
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
			if (l0(a)) continue;
			let o = String(n++);
			e.push({
				id: o,
				rect: $(a)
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
		for (let n of pn(e)) t.add(n);
		let n = [], r = /* @__PURE__ */ new Map(), a = 0;
		for (let e of t) {
			let t = i(e);
			if (l0(t)) continue;
			let o = String(a++);
			n.push({
				id: o,
				rect: $(t)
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
			if (!l0(e)) return $(e);
		}
		if (t && Q.has(t)) {
			let e = i(t);
			if (!l0(e)) return $(e);
		}
		if (t && t !== document.body && t !== document.documentElement) {
			let e = i(t);
			if (!l0(e) && function(e) {
				return typeof window > "u" ? !1 : e.left < window.innerWidth && e.right > 0 && e.top < window.innerHeight && e.bottom > 0;
			}($(e))) return $(e);
		}
		return null;
	}
	function l(t, n = null) {
		let { candidates: r, byId: i } = n ? s(n) : o();
		if (r.length === 0) return e.onEdge?.(t), !1;
		let a = c(n);
		if (!a) return e.onEdge?.(t), !1;
		let l = typeof document < "u" ? document.activeElement : null, u = s0(a, t, l ? r.filter((e) => i.get(e.id) !== l) : r);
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
		if (!N(e.enabled ?? !1) || t.defaultPrevented || t.ctrlKey || t.metaKey || t.altKey || oc(t.target)) return;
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
			u0()[0]?.focus();
		},
		layerDepth: () => mn.depth(),
		clearLayerFocus: () => mn.clear(),
		registry: Q
	};
}
var f0 = /^[A-Za-z][A-Za-z0-9_-]*$/, p0 = "data-focus-id", m0 = "a[href], button, input, select, textarea, [tabindex]:not([tabindex=\"-1\"])";
function h0(e) {
	for (let t = 0; t < e.length; t += 1) {
		let n = e.charCodeAt(t);
		if (n <= 31 || n === 127) return !0;
	}
	return !1;
}
function g0(e) {
	return e.trim() === "" || h0(e) ? null : `[${p0}="${e.replace(/\\/g, "\\\\").replace(/"/g, "\\\"")}"]`;
}
function _0(e) {
	let t = e.tagName.toLowerCase(), n = e.parentElement;
	if (!n) return t;
	let r = 0, i = 0;
	for (let t of n.children) t.tagName === e.tagName && (r += 1, t === e && (i = r));
	return r > 1 ? `${t}:nth-of-type(${i})` : t;
}
function ev() {
	if (typeof document > "u") return null;
	let e = document.activeElement;
	if (!(e instanceof HTMLElement) || e === document.body || e === document.documentElement) return null;
	let t = [], n = e;
	for (; n && n !== document.body;) {
		t.unshift(_0(n));
		let e = n.getAttribute(p0);
		if (e !== null) {
			let n = g0(e);
			if (n !== null) return n + (t.length > 1 ? " > " + t.slice(1).join(" > ") : "");
		}
		if (n.id && f0.test(n.id)) return "#" + n.id + (t.length > 1 ? " > " + t.slice(1).join(" > ") : "");
		n = n.parentElement;
	}
	return t.length > 0 ? t.join(" > ") : null;
}
function tv(e) {
	if (typeof document > "u") return !1;
	let t;
	try {
		t = document.querySelector(e);
	} catch {
		return !1;
	}
	if (!t) return !1;
	let n = (t.matches(m0) ? t : t.querySelector(m0)) ?? t;
	n.focus();
	let r = n;
	return typeof r.scrollIntoViewIfNeeded == "function" ? r.scrollIntoViewIfNeeded(!0) : typeof n.scrollIntoView == "function" && n.scrollIntoView({
		block: "nearest",
		inline: "nearest"
	}), !0;
}
// src/utils/commandPaletteChord.ts
var nv = /Macintosh|Mac OS X|iPhone|iPad|iPod/;
function rv(e) {
	return function(e) {
		let t = e ?? (typeof navigator < "u" ? navigator.userAgent : "");
		return nv.test(t);
	}(e) ? "⌘K" : "Ctrl+K";
}
// src/app/PhlixApp.vue?vue&type=script&setup=true&lang.ts
var iv = ["src", "alt"], av = { class: "brand-wordmark" }, ov = {
	key: 1,
	class: "brand-tagline"
}, sv = ["aria-expanded"], cv = /*#__PURE__*/ K(/* @__PURE__ */ m({
	__name: "PhlixApp",
	setup(e) {
		la();
		let n = go(), r = ce(), i = se(), { t: o } = G(), m = X(), _ = ee(null), v = null;
		I(() => i.meta?.fullBleed === !0, (e) => {
			e && (v || (v = import("./usePlayerUiStore-DhKUwoxd.js").then((e) => e.n).then((e) => e.usePlayerUiStore()), v.then((e) => {
				_.value = e;
			})));
		}, { immediate: !0 });
		let y = a(() => i.meta?.fullBleed === !0 && _.value?.theaterActive === !0);
		if (p1(), typeof window < "u") {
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
		let x = p(() => import("./CommandPalette-BbvCogMC.js")), S = p(() => import("./MiniPlayer-Doj7PGEm.js")), C = p(() => import("./ScreensaverOverlay-ubNPOqv7.js")), { active: D, dismiss: O } = m1();
		function A(e) {
			r.push({
				name: "player",
				params: { id: e }
			});
		}
		let F = g("phlixConfig", null), te = W(), ne = F?.spatialNav;
		d0({
			enabled: ne ? () => N(ne.enabled ?? !0) : () => te.tv,
			keymap: ne?.keymap,
			onEdge: ne?.onEdge
		}), t0(g1({
			imageOrigin: F?.imageOrigin ?? null,
			apiBase: F?.apiBase ?? null,
			documentOrigin: typeof window < "u" ? window.location.origin : null
		}));
		let z = J(), ie = rr(), ae = a(() => og(F));
		I(() => z.isLoggedIn && ae.value, (e) => {
			e && ie.load();
		}, { immediate: !0 });
		let oe = h(), le = null;
		function ue() {
			return le ||= Promise.all([import("./useResumeSync-BKm9uRrV.js").then((e) => e.n), Promise.resolve().then(() => a6)]).then(([e, t]) => {
				let n = () => ({
					syncResume: e.useResumeSync().syncResume,
					reporter: t.useResumeReporter()
				});
				if (oe?.active) {
					let e = oe.run(n);
					if (e) return e;
				}
				return n();
			});
		}
		let de = F?.features?.resumeSync ?? F?.app !== "hub";
		I(() => z.isLoggedIn, (e) => {
			e && ue().then((e) => {
				de && e.syncResume();
			});
		}, { immediate: !0 }), E("resumeReporter", {
			report: (e) => ue().then((t) => t.reporter.report(e)),
			finish: () => ue().then((e) => e.reporter.finish()),
			reportFinal: () => ue().then((e) => e.reporter.reportFinal())
		});
		let H = a(() => F?.branding ?? {}), fe = a(() => H.value.wordmark ?? "Phlix"), pe = rs();
		function me(e) {
			if (!pe.loaded) return !1;
			let t = Array.isArray(e) ? e : [e];
			return pe.items.some((e) => t.includes(e.type));
		}
		function he(e) {
			return (!e.requiresAdmin || z.isAdmin) && (!e.requiresLibraryType || me(e.requiresLibraryType));
		}
		let ge = a(() => (F?.menu ?? []).filter((e) => he(e)));
		function _e(e) {
			return (e.children ?? []).filter((e) => he(e));
		}
		function et(e) {
			if (e.to) {
				r.push(e.to);
				return;
			}
			let t = e.href ? lc(e.href) : void 0;
			t && (e.target === "_blank" ? window.open(t, "_blank", "noopener,noreferrer") : window.location.assign(t));
		}
		let tt = a(() => {
			var e = F;
			return e?.home ?? sg(e);
		}), U = a(() => sg(F)), nt = a(() => (F?.menu ?? []).some((e) => e.libraryLinks || e.requiresLibraryType || (e.children ?? []).some((e) => e.requiresLibraryType))), rt = sc();
		return I(() => z.isLoggedIn && nt.value ? rt.value : null, (e) => {
			e !== null && pe.load(e);
		}, { immediate: !0 }), (e, r) => (T(), s(eg, { class: b({ "shell--flush": y.value }) }, {
			logo: L(() => [R((T(), s(P(B), {
				to: tt.value,
				class: "brand"
			}, {
				default: L(() => [
					H.value.logoSrc ? (T(), l("img", {
						key: 0,
						src: H.value.logoSrc,
						alt: H.value.logoAlt ?? fe.value,
						class: "brand-logo"
					}, null, 8, iv)) : c("", !0),
					u("span", av, [d(M(fe.value), 1), r[1] ||= u("span", { class: "brand-dot" }, ".", -1)]),
					H.value.tagline ? (T(), l("span", ov, M(H.value.tagline), 1)) : c("", !0)
				]),
				_: 1
			}, 8, ["to"])), [[P(Z)]])]),
			nav: L(() => [ge.value.length ? (T(!0), l(t, { key: 0 }, k(ge.value, (e) => (T(), l(t, { key: e.id }, [_e(e).length ? (T(), s(sa, {
				key: 0,
				items: function(e) {
					return _e(e).map((e) => ({
						key: e.id,
						label: e.label,
						disabled: !(e.to || e.href && lc(e.href)),
						onClick: () => et(e)
					}));
				}(e)
			}, {
				default: L(({ open: t }) => [R((T(), l("button", {
					type: "button",
					class: b(["nav-link nav-link--group", { "nav-link--group-open": t }]),
					"aria-haspopup": "menu",
					"aria-expanded": t ? "true" : "false"
				}, [e.icon ? (T(), s(q, {
					key: 0,
					name: e.icon,
					class: "nav-link-icon"
				}, null, 8, ["name"])) : c("", !0), d(" " + M(e.label), 1)], 10, sv)), [[P(Z)]])]),
				_: 2
			}, 1032, ["items"])) : function(e) {
				return !!e.children?.length;
			}(e) ? c("", !0) : (T(), l(t, { key: 1 }, [R((T(), s(j(e.href ? "a" : P(B)), {
				to: e.href ? void 0 : e.to,
				href: e.href ? P(lc)(e.href) : void 0,
				target: e.href ? e.target : void 0,
				rel: e.href && e.target === "_blank" ? "noopener noreferrer" : void 0,
				class: "nav-link"
			}, {
				default: L(() => [e.icon ? (T(), s(q, {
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
			])), [[P(Z)]]), (T(!0), l(t, null, k(e.libraryLinks ? P(pe).items : [], (t) => R((T(), s(P(B), {
				key: `${e.id}-${t.id}`,
				to: {
					name: "library",
					params: { id: t.id }
				},
				class: "nav-link nav-link--sub"
			}, {
				default: L(() => [d(M(t.name), 1)]),
				_: 2
			}, 1032, ["to"])), [[P(Z)]])), 128))], 64))], 64))), 128)) : (T(), l(t, { key: 1 }, [
				R((T(), s(P(B), {
					to: tt.value,
					class: "nav-link"
				}, {
					default: L(() => [d(M(P(o)("shell.browse")), 1)]),
					_: 1
				}, 8, ["to"])), [[P(Z)]]),
				R((T(), s(P(B), {
					to: `${U.value}/recommendations`,
					class: "nav-link"
				}, {
					default: L(() => [d(M(P(o)("shell.recommendations")), 1)]),
					_: 1
				}, 8, ["to"])), [[P(Z)]]),
				R((T(), s(P(B), {
					to: `${U.value}/explore`,
					class: "nav-link"
				}, {
					default: L(() => [d(M(P(o)("shell.explore")), 1)]),
					_: 1
				}, 8, ["to"])), [[P(Z)]]),
				R((T(), s(P(B), {
					to: `${U.value}/syncplay`,
					class: "nav-link"
				}, {
					default: L(() => [d(M(P(o)("syncplay.syncPlay")), 1)]),
					_: 1
				}, 8, ["to"])), [[P(Z)]]),
				R((T(), s(P(B), {
					to: `${U.value}/music`,
					class: "nav-link"
				}, {
					default: L(() => [d(M(P(o)("music.nav")), 1)]),
					_: 1
				}, 8, ["to"])), [[P(Z)]]),
				R((T(), s(P(B), {
					to: `${U.value}/playlists`,
					class: "nav-link"
				}, {
					default: L(() => [d(M(P(o)("shell.playlists")), 1)]),
					_: 1
				}, 8, ["to"])), [[P(Z)]]),
				R((T(), s(P(B), {
					to: `${U.value}/settings`,
					class: "nav-link"
				}, {
					default: L(() => [d(M(P(o)("shell.settings")), 1)]),
					_: 1
				}, 8, ["to"])), [[P(Z)]])
			], 64))]),
			actions: L(() => [
				R(f(V, {
					name: "search",
					label: P(o)("shell.openCommandPalette", { chord: P(rv)() }),
					variant: "ghost",
					onClick: r[0] ||= (e) => P(n).openPalette()
				}, null, 8, ["label"]), [[P(Z)]]),
				f(ag),
				P(z).isAdmin ? (T(), s(ca, { key: 0 })) : c("", !0),
				f(e_)
			]),
			default: L(() => [
				y.value ? c("", !0) : (T(), s(rg, { key: 0 })),
				f(P(re)),
				P(ie).gateOpen || P(ie).arming && !P(ie).loaded ? (T(), s(i1, { key: 1 })) : c("", !0),
				P(n).open ? (T(), s(P(x), { key: 2 })) : c("", !0),
				P(z).isLoggedIn ? (T(), s(P(S), {
					key: 3,
					onExpand: A
				})) : c("", !0),
				f(f1),
				P(D) ? (T(), s(P(C), {
					key: 4,
					onDismiss: P(O)
				}, null, 8, ["onDismiss"])) : c("", !0)
			]),
			_: 1
		}, 8, ["class"]));
	}
}), [["__scopeId", "data-v-63964d0c"]]), lv = { class: "phlix-not-found" }, uv = /*#__PURE__*/ K(/* @__PURE__ */ m({
	__name: "NotFoundPage",
	setup(e) {
		let { t } = G(), n = ce();
		function r() {
			n.hasRoute("browse") ? n.replace({ name: "browse" }) : n.replace("/");
		}
		return (e, n) => (T(), l("div", lv, [f(uc, {
			icon: "search",
			title: P(t)("notFound.title"),
			description: P(t)("notFound.description")
		}, {
			actions: L(() => [f(Y, {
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
}), [["__scopeId", "data-v-c6233715"]]), dv = "1.1.2", fv = null, pv = [
	"login",
	"signup",
	"connect"
], mv = /dynamically imported module|importing a module script failed|preload css|loading chunk|chunkloaderror/i;
function hv(e, t, n = !1, r = { name: "browse" }) {
	let i = typeof e.name == "string" ? e.name : "";
	return pv.includes(i) || e.meta?.public === !0 ? !0 : t ? e.meta?.requiresAdmin === !0 && !n ? r : !0 : {
		name: "login",
		query: e.fullPath ? { redirect: e.fullPath } : {}
	};
}
var gv = "mcp-tokens", _v = "mcp-tokens", ey = "/app", ty = "/player/:id";
function ny(e = ey, t) {
	return {
		id: gv,
		label: ml(t)("nav.mcpTokens"),
		icon: "key",
		to: `${e}/${_v}`
	};
}
var ry = "library", iy = "music", ay = "music";
function oy(e, t, n = !0) {
	return e.name === iy || e.name !== ry || !n || t !== ay ? null : { name: iy };
}
function sy(e, t) {
	var n;
	let r = e.meta?.title;
	if (typeof r == "string" && r) return t(r);
	let i = (n = typeof e.name == "string" ? e.name : "") ? fv?.(n) ?? null : null;
	return i ? t("shell.navAdminGroup", { label: i }) : null;
}
function cy(e, t) {
	if (e !== "hub" || t === null || t === "") return "";
	let n;
	try {
		n = new URL(t);
	} catch {
		return console.warn(`[phlix-ui] mediaDirectBaseFor: rejected currentServerUrl (${t}) — not an absolute URL (phlix-ui-shell-044); media falls back to the relay/api base.`), "";
	}
	return n.protocol !== "https:" && n.protocol !== "http:" ? (console.warn(`[phlix-ui] mediaDirectBaseFor: rejected currentServerUrl (${t}) — scheme ${n.protocol} is not https:/http: (phlix-ui-shell-044); media falls back to the relay/api base.`), "") : t.replace(/\/+$/, "");
}
function ly(e) {
	let t = e.routerBase ?? "/app", n = [
		{
			path: t === "" ? "/" : t,
			name: "browse",
			meta: { title: "shell.browse" },
			component: () => import("./BrowsePage-9XBeD1Fc.js")
		},
		{
			path: `${t}/media/:id`,
			name: "media",
			component: () => import("./MediaDetailPage-D46GI9ol.js")
		},
		{
			path: `${t}/media/:id/season/:season`,
			name: "season",
			component: () => import("./SeasonPage-DVL-sv0z.js")
		},
		{
			path: `${t}/library/:id`,
			name: "library",
			component: () => import("./LibraryPage-DTG73j0b.js")
		},
		{
			path: `${t}${ty}`,
			name: "player",
			meta: { fullBleed: !0 },
			component: () => import("./PlayerPage-jk_Ig9Fc.js")
		},
		{
			path: `${t}/login`,
			name: "login",
			meta: { title: "auth.loginTitle" },
			component: () => import("./LoginPage-iRPNgFMf.js")
		},
		{
			path: `${t}/signup`,
			name: "signup",
			meta: { title: "auth.signupTitle" },
			component: () => import("./SignupPage-82ppdsj9.js")
		},
		{
			path: `${t}/connect`,
			name: "connect",
			meta: { title: "connect.title" },
			component: () => import("./ConnectPage-BijHG6nw.js")
		},
		{
			path: `${t}/settings`,
			name: "settings",
			meta: { title: "settings.title" },
			component: () => import("./SettingsPage-CxxMoESn.js")
		},
		{
			path: `${t}/search`,
			name: "search",
			meta: { title: "search.title" },
			component: () => import("./SearchPage-WHWdvuqF.js")
		},
		{
			path: `${t}/explore`,
			name: "explore",
			meta: { title: "explore.title" },
			component: () => import("./ExplorePage-CIR_mydO.js")
		},
		{
			path: `${t}/recommendations`,
			name: "recommendations",
			meta: { title: "recommendations.title" },
			component: () => import("./RecommendationsPage-DuNmp2f7.js")
		},
		{
			path: `${t}/history`,
			name: "history",
			meta: { title: "history.title" },
			component: () => import("./WatchHistoryPage-B0yM1DVD.js")
		},
		{
			path: `${t}/syncplay`,
			name: "syncplay",
			meta: { title: "syncplay.syncPlay" },
			component: () => import("./SyncPlayPage-CScUbha3.js")
		},
		{
			path: `${t}/music`,
			name: "music",
			meta: { title: "music.title" },
			component: () => import("./MusicLibraryPage-Ct7sXKIg.js")
		},
		{
			path: `${t}/parental`,
			name: "parental",
			meta: { title: "parental.title" },
			component: () => import("./ParentalControlsPage-C340-tow.js")
		},
		{
			path: `${t}/profiles`,
			name: "profiles",
			meta: { title: "profiles.manageTitle" },
			component: () => import("./ProfilesPage-Btwcugxf.js")
		},
		{
			path: `${t}/playlists`,
			name: "playlists",
			component: () => import("./PlaylistsPage-DpbroH2e.js")
		},
		{
			path: `${t}/playlists/:id`,
			name: "playlist",
			component: () => import("./PlaylistDetailPage-D8OVbHYh.js")
		}
	];
	return e.app === "hub" && n.push({
		path: `${t}/${_v}`,
		name: gv,
		meta: { title: "mcpTokens.title" },
		component: () => import("./McpTokensPage-CKs0LKdN.js")
	}), e.extraRoutes && n.push(...e.extraRoutes), n.push({
		path: `${t}/:pathMatch(.*)*`,
		name: "catchall",
		meta: { public: !0 },
		component: uv
	}), n;
}
function uy(e) {
	typeof window < "u" && (window.__PHLIX_UI_VERSION__ = dv);
	let t = typeof window < "u" ? window.__PHLIX__ : void 0, n = {
		...typeof window < "u" && window.__PHLIX__ ? window.__PHLIX__ : {
			app: "server",
			apiBase: "",
			routerBase: ey,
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
	}), ci(n.deviceHeaders ?? {}), _i(n.tokenStore ?? null);
	try {
		r = (typeof window > "u" ? null : window.localStorage.getItem("phlix.connection.apiBase")) || n.apiBase || "";
	} catch {
		r = n.apiBase || "";
	}
	rt(r), ua(n.defaultTheme, n.defaultTv);
	let i = O(typeof document < "u" && document.documentElement.getAttribute("data-tv") === "true"), s = n.spatialNav !== void 0;
	i.value && n.spatialNav === void 0 && (n.spatialNav = { enabled: () => i.value });
	let c = /* @__PURE__ */ new Map();
	sl(n.branding?.wordmark), tn(n.locale);
	let l = ml(n.messages), u = z();
	if (!ft()) {
		let e = W(u);
		n.defaultTheme && (e.theme = n.defaultTheme), n.defaultTv !== void 0 && (e.tv = n.defaultTv);
	}
	let d = ie({
		history: ae(),
		routes: ly(n),
		scrollBehavior(e, t, n) {
			if (i.value && n !== null) {
				let t = c.get(e.fullPath);
				t !== void 0 && function(e) {
					return typeof requestAnimationFrame == "function" ? new Promise((t) => {
						requestAnimationFrame(() => t(tv(e)));
					}) : Promise.resolve(tv(e));
				}(t);
			}
			return n ?? { top: 0 };
		}
	}), f = n.home ? { path: n.home } : { name: "browse" }, p = _c(u);
	if (p.configure(n.onConnectionChange ?? null), n.hubRelay) try {
		un(n.hubRelay);
	} catch (e) {
		console.warn("[phlix-ui] hub relay bootstrap failed — continuing without the relay.", e);
	}
	let m = () => p.apiBase || n.apiBase, h = fc(u), g = a(() => function(e, t, n) {
		return e === "hub" && n ? `${t}/api/v1/servers/${n}/proxy` : t;
	}(n.app, m(), h.currentServerId)), _ = a(() => cy(n.app, h.currentServerUrl));
	function v(e) {
		if (e.name !== ry) return !0;
		let t = e.params.id, n = Array.isArray(t) ? t[0] : t;
		if (!n) return !0;
		let r = rs(u);
		return r.loaded ? oy(e, r.byId(n)?.type, d.hasRoute(iy)) ?? !0 : (r.load(g.value).catch(() => void 0), !0);
	}
	d.beforeEach(async (e, t) => {
		if (i.value && t.matched.length > 0) {
			let e = ev();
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
		let a = J(u), o;
		return e.meta?.requiresAdmin === !0 ? a.isLoggedIn === !0 && a.user === null ? (o = hv(e, !0, !0, f), a.init().then(() => {
			if (d.currentRoute.value.fullPath !== e.fullPath) return;
			let t = hv(e, a.isLoggedIn, a.isAdmin, f);
			t !== !0 && d.replace(t).catch(() => void 0);
		}).catch(() => void 0)) : (await a.init(), o = hv(e, a.isLoggedIn, a.isAdmin, f)) : a.isLoggedIn === !0 ? (a.init().catch(() => void 0), o = hv(e, !0, !1, f)) : (await a.init(), o = hv(e, a.isLoggedIn, a.isAdmin, f)), o === !0 ? v(e) : o;
	}), d.afterEach((e) => {
		cl(sy(e, l));
	});
	let y = !1, b = !1;
	d.onError((e) => {
		(typeof e == "string" ? mv.test(e) : e instanceof Error && mv.test(e.message)) && (y || (y = !0, console.warn("[phlix-ui] Route chunk failed to load — a reload fetches the current version.", e)), typeof window > "u" || b || (b = !0, X(u).show({
			message: l("shell.chunkLoadFailed"),
			tone: "warning",
			duration: 0,
			action: {
				label: l("shell.reload"),
				onClick: () => window.location.reload()
			}
		})));
	});
	let x = o(cv);
	if (x.provide("apiBase", a(() => m())), x.provide("mediaApiBase", g), x.provide("mediaDirectBase", _), x.provide("loginPath", a(() => `${n.routerBase ?? "/app"}/login`)), x.provide(es, n.commands ?? []), x.provide("phlixConfig", n), x.use(u), x.provide(tr, J(u)), x.provide("auth", J(u)), x.use(d), ic(x), rc(!!n.spatialNav), !s) {
		let e = W(u), t = I(() => e.tv, (e) => {
			i.value = e, rc(e), e || Q.clear();
		}), n = x.unmount;
		x.unmount = () => {
			t(), rc(!1), Q.clear(), n();
		};
	}
	let S = n.hubRelay;
	if (S) {
		let e = J(u), t = I(() => e.accessToken, (e) => {
			if (e === null) an();
			else if (nn() === null) try {
				un(S);
			} catch (e) {
				console.warn("[phlix-ui] hub relay re-open failed — continuing without the relay.", e);
			}
		}), n = x.unmount;
		x.unmount = () => {
			t(), an(), n();
		};
	}
	let C = I(() => p.apiBase, () => rt(m())), w = x.unmount;
	return x.unmount = () => {
		C(), w();
	}, x;
}
// src/components/ui/Reveal.vue
var dy = /*#__PURE__*/ K(/* @__PURE__ */ m({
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
}), [["__scopeId", "data-v-9ef4ad05"]]), fy = /*#__PURE__*/ K(/* @__PURE__ */ m({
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
}), [["__scopeId", "data-v-06639673"]]), py = { class: "phlix-help-popover" }, my = [
	"aria-expanded",
	"aria-controls",
	"aria-label"
], hy = { class: "phlix-help-popover__header" }, gy = { class: "phlix-help-popover__title" }, _y = { class: "phlix-help-popover__body" }, e2 = /*#__PURE__*/ K(/* @__PURE__ */ m({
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
		let { t } = G(), i = e, o = `phlix-help-popover-${F()}`, d = a(() => i.fieldLabel ? t("common.helpFor", { field: i.fieldLabel }) : t("common.help")), p = te(e, "open"), m = O(null), h = O(null), { style: g, updatePosition: _ } = ch(m, h, {
			gap: 6,
			fallbackWidth: 320,
			fallbackHeight: 200
		}, p);
		function b() {
			p.value || (p.value = !0, y(() => {
				_();
				let e = h.value;
				e && gn(e, i.initialFocus)?.focus?.();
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
		}), er(h, p, {
			lockScroll: !1,
			onEscape: () => (C(), !0),
			initialFocus: () => i.initialFocus
		}), (i, a) => (T(), l("span", py, [u("button", {
			ref_key: "triggerEl",
			ref: m,
			type: "button",
			class: "phlix-help-popover__trigger",
			"aria-expanded": p.value,
			"aria-controls": p.value ? o : void 0,
			"aria-label": d.value,
			onClick: w
		}, [f(q, {
			name: "info",
			size: .9
		}), a[0] ||= u("span", { class: "phlix-help-popover__badge" }, "?", -1)], 8, my), (T(), s(n, { to: "body" }, [f(r, { name: "phlix-help-popover" }, {
			default: L(() => [p.value ? (T(), l("div", {
				key: 0,
				id: o,
				ref_key: "panelEl",
				ref: h,
				class: "phlix-help-popover__panel",
				style: x(P(g)),
				role: "dialog",
				"aria-modal": "false"
			}, [u("header", hy, [u("span", gy, M(e.title ?? P(t)("help.defaultTitle")), 1), f(V, v({
				name: "x",
				label: P(t)("common.close"),
				size: "sm",
				class: "phlix-help-popover__close"
			}, { [P(_n)]: "" }, { onClick: C }), null, 16, ["label"])]), u("div", _y, [f(sh, {
				text: e.helpText,
				links: e.helpLinks
			}, null, 8, ["text", "links"])])], 4)) : c("", !0)]),
			_: 1
		})]))]));
	}
}), [["__scopeId", "data-v-4808feae"]]), t2 = ["aria-label", "role"], n2 = {
	key: 1,
	class: "rating-badge__no-rating"
}, r2 = /*#__PURE__*/ K(/* @__PURE__ */ m({
	__name: "RatingBadge",
	props: {
		rating: {},
		maxStars: { default: 5 },
		size: { default: "md" }
	},
	setup(e) {
		let { t: n } = G(), r = e, i = a(() => r.rating === null ? 0 : Math.round(r.rating / 10 * r.maxStars)), o = a(() => r.rating !== null), c = a(() => `rating-badge--${r.size}`), u = a(() => r.rating === null ? n("rating.none") : n("rating.outOfTen", { score: r.rating.toFixed(1) }));
		return (r, a) => (T(), l("div", {
			class: b(["rating-badge", [c.value, { "is-unrated": !o.value }]]),
			"aria-label": u.value,
			role: o.value ? "img" : void 0
		}, [o.value ? (T(!0), l(t, { key: 0 }, k(e.maxStars, (e) => (T(), s(q, {
			key: e,
			name: "star",
			class: b(["rating-badge__star", { "is-filled": e <= i.value }])
		}, null, 8, ["class"]))), 128)) : (T(), l("span", n2, M(P(n)("rating.none")), 1))], 10, t2));
	}
}), [["__scopeId", "data-v-c160b8ff"]]), i2 = { class: "user-rating-picker__signin" }, a2 = [
	"disabled",
	"aria-label",
	"onMouseenter",
	"onClick"
], o2 = /*#__PURE__*/ K(/* @__PURE__ */ m({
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
		let { t: r } = G(), i = e, o = n, d = J(), p = X(), m = O(null), h = O(!1), g = sc();
		function _() {
			return new na({ baseUrl: g.value });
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
		}, [f(q, { name: "star" })], 42, a2))), 128)), S.value ? (T(), s(q, {
			key: 0,
			name: "spinner",
			class: "user-rating-picker__spinner"
		})) : c("", !0)], 64)) : (T(), l(t, { key: 0 }, [f(q, {
			name: "lock",
			class: "user-rating-picker__lock"
		}), u("span", i2, M(P(r)("rating.signInToRate")), 1)], 64))], 34));
	}
}), [["__scopeId", "data-v-3b89fc61"]]), s2 = {
	name: "admin-dashboard",
	path: "dashboard",
	label: "nav.dashboard",
	icon: "speed",
	component: () => import("./DashboardPage-CmCPvSnQ.js")
}, c2 = {
	name: "admin-users",
	path: "users",
	label: "nav.users",
	icon: "user",
	component: () => import("./UsersPage-nNMKem62.js")
}, l2 = {
	name: "admin-logs",
	path: "logs",
	label: "nav.logs",
	icon: "list",
	component: () => import("./LogsPage-DplGMiuw.js")
}, u2 = {
	name: "admin-webhooks",
	path: "webhooks",
	label: "nav.webhooks",
	icon: "settings",
	component: () => import("./WebhooksPage-CqOt9AOm.js")
}, d2 = {
	name: "admin-webhook-logs",
	path: "webhook-logs",
	label: "nav.webhookLogs",
	icon: "list",
	component: () => import("./WebhookLogsPage-mS2_8pjK.js")
}, f2 = {
	name: "admin-services",
	path: "services",
	label: "nav.services",
	icon: "star",
	component: () => import("./ServicesPage-BmrfOJrl.js")
}, p2 = {
	name: "admin-integrations",
	path: "integrations",
	label: "nav.integrations",
	icon: "settings",
	component: () => import("./IntegrationsPage-Beg4pzdr.js")
}, m2 = {
	name: "admin-backup",
	path: "backup",
	label: "nav.backup",
	icon: "bookmark",
	component: () => import("./BackupPage-CnI0NYZ6.js")
}, h2 = {
	name: "admin-cast",
	path: "cast-devices",
	label: "nav.castDevices",
	icon: "cast",
	component: () => import("./CastDevicesPage-JSATOHRn.js")
}, g2 = {
	name: "admin-dlna",
	path: "dlna",
	label: "nav.dlnaServer",
	icon: "monitor",
	component: () => import("./DlnaServerPage-D2LLE0RF.js")
}, _2 = {
	name: "admin-remote-access",
	path: "remote-access",
	label: "nav.remoteAccess",
	icon: "expand",
	component: () => import("./RemoteAccessPage-BtXKr0uf.js")
}, e4 = {
	name: "admin-livetv",
	path: "livetv",
	label: "nav.liveTv",
	icon: "tv",
	component: () => import("./LiveTvPage-C2E4zocL.js")
}, t4 = {
	name: "admin-collections",
	path: "collections",
	label: "nav.collections",
	icon: "list",
	component: () => import("./CollectionsPage-CS3zRxrz.js")
}, n4 = {
	name: "admin-history",
	path: "history",
	label: "nav.watchHistory",
	icon: "film",
	component: () => import("./HistoryPage--b05U8o9.js")
}, r4 = {
	name: "admin-syncplay",
	path: "syncplay",
	label: "nav.syncPlay",
	icon: "play",
	component: () => import("./SyncPlayPage-EEiGbd3N.js")
}, i4 = {
	name: "admin-libraries",
	path: "libraries",
	label: "nav.libraries",
	icon: "image",
	component: () => import("./LibrariesPage-B2ISygbS.js")
}, a4 = {
	name: "admin-duplicates",
	path: "duplicates",
	label: "nav.duplicates",
	icon: "filter",
	component: () => import("./DuplicatesPage-CTh1Iyuk.js")
}, o4 = {
	name: "admin-plugins",
	path: "plugins",
	label: "nav.plugins",
	icon: "settings",
	component: () => import("./PluginsPage-D8YYbSFO.js")
}, s4 = {
	name: "admin-tasks",
	path: "tasks",
	label: "nav.tasks",
	icon: "refresh",
	component: () => import("./TasksPage-ghM338_7.js")
}, c4 = {
	name: "admin-transcoding",
	path: "transcoding",
	label: "nav.transcoding",
	icon: "play",
	component: () => import("./TranscodingSettingsPage-DGITn3EV.js")
}, l4 = {
	name: "admin-settings",
	path: "settings",
	label: "nav.settings",
	icon: "settings",
	component: () => import("./SettingsPage-AEtppTpJ.js")
}, u4 = {
	name: "admin-hub-dashboard",
	path: "dashboard",
	label: "nav.dashboard",
	icon: "speed",
	component: () => import("./HubDashboardPage-Cfyqh3E-.js")
}, d4 = {
	name: "admin-metrics",
	path: "metrics",
	label: "nav.serverTraffic",
	icon: "speed",
	component: () => import("./MetricsPage-BP43yo5s.js").then((e) => e.t)
}, f4 = {
	name: "admin-audit-logs",
	path: "audit-logs",
	label: "nav.auditLogs",
	icon: "eye",
	component: () => import("./AuditLogsPage-WdRJMhwV.js")
}, p4 = {
	name: "admin-requests",
	path: "requests",
	label: "nav.requestQueue",
	icon: "list",
	component: () => import("./RequestsPage-LW7HpIaq.js")
}, m4 = [
	s2,
	d4,
	c2,
	l2,
	u2,
	d2,
	f2,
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
	c4,
	s4,
	l4,
	u4,
	f4,
	p4
], h4 = null, g4 = null;
function _4(e, t) {
	return (t ? ml(t) : g4 ??= ml())(e);
}
function e3(e, t) {
	if (!e) return null;
	h4 ??= Object.fromEntries(m4.map((e) => [e.name, e.label]));
	let n = h4[e];
	return n === void 0 ? null : _4(n, t);
}
var t3 = [
	c2,
	l2,
	l4
], n3 = [
	s2,
	d4,
	u2,
	d2,
	f2,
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
	c4,
	s4
], r3 = [
	u4,
	d4,
	f4,
	p4
], i3 = [
	s2,
	d4,
	c2,
	l2,
	u2,
	d2,
	f2,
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
	c4,
	s4,
	l4
], a3 = [
	u4,
	d4,
	...t3,
	f4,
	p4
];
function o3(e = "/app", t = i3, n) {
	(function(e) {
		fv = e;
	})((e) => e3(e, n));
	let r = `${e}/admin`, i = t.map((e) => ({
		...e,
		label: _4(e.label, n)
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
		component: () => import("./AdminLayout-BcAugGqM.js"),
		props: {
			base: e,
			pages: i
		},
		children: a
	}];
}
function s3(e = "/app", t) {
	return o3(e, i3, t);
}
function c3(e = "/app", t) {
	return o3(e, a3, t);
}
function l3(e = "/app", t = i3, n) {
	let r = `${e}/admin`;
	return [{
		id: "admin",
		label: _4("nav.admin", n),
		icon: "settings",
		children: t.map((e) => ({
			id: e.name,
			label: _4(e.label, n),
			icon: e.icon,
			to: `${r}/${e.path}`
		}))
	}];
}
// src/components/ProfileImageSettings.vue?vue&type=script&setup=true&lang.ts
var u3 = { class: "pis" }, d3 = { class: "pis__group" }, f3 = { class: "pis__avatar-wrap" }, p3 = { class: "pis__avatar" }, m3 = ["src"], h3 = {
	key: 1,
	class: "pis__avatar-initials",
	"aria-hidden": "true"
}, g3 = {
	key: 0,
	class: "pis__pending"
}, _3 = { class: "pis__pending-name" }, e6 = { class: "pis__pending-size" }, t6 = { class: "pis__actions" }, n6 = 5242880, r6 = /*#__PURE__*/ K(/* @__PURE__ */ m({
	__name: "ProfileImageSettings",
	setup(e) {
		let { imgSrc: t } = cr(), n = [
			"image/png",
			"image/jpeg",
			"image/webp"
		], r = J(), i = X(), o = g("phlixConfig", null), { t: s } = G(), p = O(null), m = O(null), h = O(null), _ = O(!1), v = O(!1);
		function y() {
			h.value &&= (URL.revokeObjectURL(h.value), null);
		}
		S(y);
		function b(e) {
			let t = e.currentTarget.files?.[0] ?? null;
			t && (n.includes(t.type) ? t.size > n6 ? (i.error(s("profiles.avatarTooLarge")), x()) : (y(), m.value = t, h.value = URL.createObjectURL(t)) : (i.error(s("profiles.avatarInvalidType")), x()));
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
					i.error(em(e, s("profiles.avatarUploadFailed"), o?.locale));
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
					i.error(em(e, s("profiles.avatarRemoveFailed"), o?.locale));
				} finally {
					v.value = !1;
				}
			}
		}
		let j = a(() => _.value || v.value);
		return (e, n) => (T(), l("div", u3, [u("section", d3, [
			n[2] ||= u("h3", { class: "pis__title" }, "Profile Image", -1),
			u("div", f3, [u("div", p3, [w.value ? (T(), l("img", {
				key: 0,
				src: P(t)(w.value),
				alt: "Your profile image",
				class: "pis__avatar-img"
			}, null, 8, m3)) : (T(), l("span", h3, M(E.value), 1))]), m.value ? (T(), l("div", g3, [u("p", _3, M(m.value.name), 1), u("p", e6, M((m.value.size / 1024).toFixed(1)) + " KB", 1)])) : c("", !0)]),
			u("input", {
				ref_key: "fileInput",
				ref: p,
				type: "file",
				accept: "image/png,image/jpeg,image/webp",
				class: "pis__file-input",
				onChange: b
			}, null, 544),
			u("div", t6, [f(Y, {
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
			]), f(Y, {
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
function i6(e, t) {
	let n = tm(), r = !1, i = e.currentRoute.value.name, a = e.currentRoute.value.path, o = () => {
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
var a6 = /* @__PURE__ */ e({
	S506_FINALPOS_TOKEN: () => o6,
	useResumeReporter: () => f6
}), o6 = "S506FINALPOSX9P4", s6 = "phlix.deviceId", c6 = 15e3;
function l6(e) {
	return e instanceof _r && (e.status === 401 || e.status === 404);
}
function u6(e, t) {
	if (typeof window > "u" || typeof navigator > "u" || typeof navigator.sendBeacon != "function" || li(gi()) !== "cookie" || typeof e.resolveUrl != "function") return null;
	try {
		let n = e.resolveUrl(t);
		return new URL(n, window.location.href).origin === window.location.origin ? n : null;
	} catch {
		return null;
	}
}
function d6() {
	if (typeof localStorage > "u") return "web";
	try {
		let e = localStorage.getItem(s6);
		return e || (e = typeof crypto < "u" && typeof crypto.randomUUID == "function" ? crypto.randomUUID() : `web-${Date.now()}-${Math.random().toString(36).slice(2)}`, localStorage.setItem(s6, e)), e;
	} catch {
		return "web";
	}
}
function f6() {
	let e = _m(), t = J(), n = d6(), r = null, i = 0, a = !1, o = null;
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
		if (!(a || !n && l - i < c6)) {
			a = !0;
			try {
				let n = await s();
				if (!n) return;
				await t.client.post(`/api/v1/sessions/${encodeURIComponent(n)}/progress`, {
					media_item_id: c.id,
					position_ticks: Math.floor(e.position * hm),
					duration_ticks: Math.floor(e.duration * hm),
					is_paused: !e.playing
				}), i = l;
			} catch (e) {
				l6(e) && (r = null);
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
			position_ticks: Math.floor(i.position * hm),
			duration_ticks: Math.floor(i.duration * hm),
			is_paused: !i.playing
		}, c = u6(t.client, a);
		if (c !== null) try {
			if (navigator.sendBeacon(c, new Blob([JSON.stringify(s)], { type: "application/json" }))) return;
		} catch {}
		try {
			await t.client.post(a, s);
		} catch (e) {
			l6(e) && (r = null);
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
				l6(e) && (r = null);
			}
		},
		reportFinal: l
	};
}
// src/index.ts
var p6 = p(() => import("./MediaDetail-1Bn3FtzD.js").then((e) => e.n)), m6 = p(() => import("./MetadataMatchModal-BBKETY8g.js")), h6 = p(() => import("./FilterBar-Dz-OHAKC.js").then((e) => e.n)), g6 = p(() => import("./LibraryScanPage-pbPcOV4a.js")), _6 = p(() => import("./MyServersPage-htIzSINT.js")), eb = p(() => import("./ServerDetailPage-BaWq_y68.js")), tb = p(() => import("./FederationPage-CNT5RYl5.js")), nb = p(() => import("./FederationSharesPage-BITHUlx5.js")), rb = p(() => import("./ManageSharesPage-s7eQnXf9.js")), ib = p(() => import("./SharedWithMePage-CiwHgRhN.js")), ab = p(() => import("./RequestsPage-C-lHjTeB.js")), ob = p(() => import("./InviteLinksPage-CC0s_y0e.js")), sb = p(() => import("./AcceptInvitePage-C3q92NGZ.js")), cb = p(() => import("./SearchPage-WHWdvuqF.js")), lb = p(() => import("./SecuritySettingsPage-BunMqSCR.js").then((e) => e.n)), ub = p(() => import("./DeviceSessionsPage-DoJwqfTM.js").then((e) => e.n)), db = p(() => import("./MusicAlbumPage-CEesQ-jU.js")), fb = p(() => import("./MusicArtistsPage-DNcW4Y5z.js")), pb = p(() => import("./MusicArtistPage-BM4Cwd2-.js")), mb = p(() => import("./MusicTracksPage-ChlKN6Ig.js")), hb = p(() => import("./MusicPlayerPage-Du4BcICo.js")), gb = p(() => import("./BooksPage-KvrwEkkT.js")), _b = p(() => import("./BookDetailPage-CXejzY6I.js")), e8 = p(() => import("./BookReaderPage-C1q2LJpi.js")), t8 = p(() => import("./AudiobooksPage-5egNlzRZ.js")), n8 = p(() => import("./AudiobookDetailPage-CIyDy2XG.js")), r8 = p(() => import("./AudiobookPlayerPage-h8cR-fcj.js")), i8 = p(() => import("./PhotoAlbumsPage-D-kBbv15.js")), a8 = p(() => import("./PhotoAlbumPage-BYrFualc.js")), o8 = p(() => import("./PhotoViewPage-C10qWtmF.js")), s8 = p(() => import("./PhotoSlideshowPage-BjTWnJcu.js"));
export { ir as ACTIVE_PROFILE_KEY, ad as ALL_LOGS, sb as AcceptInvitePage, uf as AdminBackupApi, df as AdminCastApi, hf as AdminCollectionsApi, od as AdminDashboardApi, ff as AdminDlnaServerApi, gf as AdminHistoryApi, pp as AdminHubDashboardApi, lf as AdminIntegrationsApi, np as AdminLibrariesApi, mf as AdminLiveTvApi, id as AdminLogsApi, fp as AdminMaintenanceApi, td as AdminMetadataSourcesApi, lp as AdminPluginsApi, pf as AdminRemoteAccessApi, cf as AdminServicesApi, rp as AdminSettingsApi, _f as AdminSyncPlayApi, nf as AdminUsersApi, of as AdminWebhooksApi, na as ApiClient, _r as ApiError, le as AppBackdrop, eg as AppLayout, n8 as AudiobookDetailPage, r8 as AudiobookPlayerPage, t8 as AudiobooksPage, mt as BUILT_IN_THEME_IDS, cu as Badge, _b as BookDetailPage, e8 as BookReaderPage, gb as BooksPage, Y as Button, il as CONNECTION_API_BASE_KEY, el as CONNECTION_CONFIRMED_ORIGIN_KEY, pc as CURRENT_SERVER_ID_KEY, dc as CURRENT_SERVER_NAME_KEY, rd as Card, du as Chip, pu as Combobox, mu as ConfirmDialog, mi as CookieTokenStore, pt as DEFAULT_CAPTION_STYLE, eu as DEFAULT_MESSAGES, dt as DEFAULT_PREFERENCES, hd as DEFAULT_THROTTLE_BPS, ub as DeviceSessionsPage, ii as ERROR_CATALOG_CODES, ra as ERROR_CATALOG_LOADERS, aa as ERROR_MESSAGES, ai as ERROR_TITLES, uc as EmptyState, _t as FOCUS_RING_MIN_CONTRAST, hn as FOCUS_TRAP_ATTR, tb as FederationPage, nb as FederationSharesPage, h6 as FilterBar, ia as GENERIC_ERROR_MESSAGE, sn as HUB_SYNC_PLAY_PORT, e2 as HelpPopover, sh as HelpText, _s as IDLE_ACTIVITY_EVENTS, q as Icon, V as IconButton, nd as Input, ob as InviteLinksPage, ns as Kbd, ep as LIBRARY_TYPES, fi as LOCALE_CODES, lr as LOCALE_LOADERS, g6 as LibraryScanPage, ui as LocalStorageTokenStore, gp as LoginForm, up as MAINTENANCE_ENDPOINTS, dp as MAINTENANCE_TASK_NAMES, st as MAX_EXTENDS_DEPTH, gv as MCP_TOKENS_ROUTE_NAME, _v as MCP_TOKENS_ROUTE_PATH, im as MEDIA_CACHE_TTL_MS, hi as MUSIC_PAGE_SIZE, lo as MalformedCastEnvelopeError, rb as ManageSharesPage, iu as MediaCard, p6 as MediaDetail, ou as MediaGrid, gu as MediaHomeRow, su as MediaRow, sa as Menu, m6 as MetadataMatchModal, oa as Modal, db as MusicAlbumPage, pb as MusicArtistPage, fb as MusicArtistsPage, hb as MusicPlayerPage, mb as MusicTracksPage, _6 as MyServersPage, ah as NOW_TICK_MS, ti as NetworkError, _n as OVERLAY_CLOSE_ATTR, ty as PLAYER_ROUTE_PATH, sp as PLUGIN_SECRET_MASK, fl as PLURAL_CATEGORIES, ef as PROFILE_LAST_ERROR_CODE, fd as PROFILE_LAST_ERROR_TEXT, nu as PageHint, fy as PageTransition, cv as PhlixApp, a8 as PhotoAlbumPage, i8 as PhotoAlbumsPage, s8 as PhotoSlideshowPage, o8 as PhotoViewPage, r6 as ProfileImageSettings, sd as RATING_LABELS, gd as RATING_MAX, tf as RATING_OPTIONS, cd as RATING_RANKS, pd as RATING_WRITE_ORDER, mm as REQUEST_SEARCH_DEBOUNCE_MS, gm as RESUME_MAX_RATIO, eh as RESUME_MIN_SECONDS, gt as RING_GROUND_KEYS, ey as ROUTER_BASE_DEFAULT, r2 as RatingBadge, ab as RequestsPage, dy as Reveal, tp as SCAN_JOB_TYPES, fs as SCREENSAVER_DEFAULT_DELAY_SECONDS, hs as SCREENSAVER_MAX_DELAY_SECONDS, ls as SCREENSAVER_MIN_DELAY_SECONDS, is as SCREENSAVER_POLL_MS, ps as SCREENSAVER_SLIDE_REQUEST_SECONDS, ip as SETTINGS_SECRET_MASK, dm as SORT_TITLE_ARTICLES, sf as SUBSCRIBABLE_EVENTS, cb as SearchPage, lb as SecuritySettingsPage, fu as Select, eb as ServerDetailPage, ib as SharedWithMePage, ue as Sheet, _p as SignupForm, hu as Skeleton, lu as Slider, ed as SourcePriorityEditor, nc as Spinner, uu as Switch, pa as SyncPlayControls, it as THEME_CACHE_KEY, fe as THEME_TOKEN_ALLOWLIST, mo as THEME_TV_ATTR, rf as THROTTLE_BPS_LEVELS, ld as THROTTLE_BPS_OPTIONS, ea as TMDB_UNCONFIGURED_CODE, _u as Tabs, au as ThumbRating, pr as TimeoutError, f1 as ToastHost, tc as Tooltip, o2 as UserRatingPicker, af as WEBHOOK_EVENT_CATEGORIES, nr as activeProfileStorageKey, ht as activeThemeStyle, l3 as adminMenu, ua as applyStoredThemeEarly, at as applyThemeTokens, s0 as bestCandidate, i6 as bindMediaStoreToRouter, o3 as buildAdminRoutes, c3 as buildHubAdminRoutes, ln as buildHubRelayUrl, hp as buildMediaQuery, mp as buildMediaUrl, s3 as buildServerAdminRoutes, om as cacheMediaItem, gs as clampScreensaverDelay, rm as clearMediaItemCache, me as clearThemeTokens, an as closeHubRelayConnection, t3 as commonAdminPages, lm as compareByStrippedTitle, pe as compositedContrastOver, uy as createPhlixApp, ml as createTranslator, pm as debounce, po as deriveAccentVars, as as elapsedSince, mr as errMessage, ni as errorCodeMessage, ur as errorCodeTitle, fm as fetchLibraries, th as fetchThemes, U as focusRingLawViolation, Z as focusable, Q as focusableRegistry, us as formatIdleDelay, ll as formatPageTitle, ts as fuzzyScore, ta as getApi, oi as getDefaultApiHeaders, nn as getHubRelaySocket, nm as getMediaItemCacheEntry, ec as hasPlayingMedia, ft as hasStoredPreferences, r3 as hubAdminPages, ic as installFocusable, nl as isAllowedBase, ut as isAllowedThemeToken, de as isBuiltInThemeId, os as isEditableFocusTarget, ri as isErrorCatalogLoaded, cn as isHubRelayCustodyStarved, am as isMediaItemCacheFresh, hr as isOffline, fr as isPhlixErrorLocaleCode, di as isPhlixLocaleCode, gc as isPlaintextPublic, ul as isPluralTemplate, mc as isPrivateHost, dr as isRegisteredErrorCode, or as isRewritableImagePath, lt as isSafeThemeTokenValue, pi as isTmdbUnconfigured, io as listAirPlayDevices, so as listCastDevices, to as listDlnaRenderers, fa as listRokuDevices, ei as loadErrorCatalog, gr as loadLocaleMessages, _o as matchCommand, ny as mcpTokensMenuItem, gl as mergeMessages, ss as nextSlideIndex, tl as normalizeBase, ud as normalizeRatingCode, et as normalizeServerTheme, un as openHubRelayConnection, rl as originOf, rn as parsePendingCommandFrame, tt as parseThemeColor, ao as pauseAirPlay, co as pauseCast, ma as pauseDlna, dv as phlixUiVersion, no as playAirPlay, uo as playCast, cp as pluginErrorCode, op as pluginValidationErrors, hl as plural, _l as pluralCategory, dl as pluralCount, pl as pluralize, hc as probeServer, _d as ratingDisplayLabel, md as ratingWriteIndex, nt as readCachedTheme, ct as readStoredPreferences, n0 as rectCenter, si as resetCookieSessionProbe, sr as resolveImageSrc, ar as resolveImageSrcset, gn as resolveOverlayLanding, dd as resolveRatingCode, he as resolveThemeBase, ge as resolveThemeTokens, li as resolveTokenStoreMode, lc as safeHref, _e as sanitizeThemeTokens, ms as screensaverHostEnabled, ha as seekCast, ga as seekDlna, tu as selectPluralTemplate, oo as sendToRoku, n3 as serverAdminPages, sl as setAppName, ci as setDefaultApiHeaders, _i as setDefaultTokenStore, on as setHubRelayCustodyStarveListener, cl as setPageTitle, rc as setSpatialStampsEnabled, rt as setThemeCacheOrigin, ds as shouldEngage, cs as slideshowIntervalMs, um as sortLibraries, ac as spatialStampsEnabled, ro as startAirPlay, eo as startDlna, _a as stopAirPlay, da as stopCast, fo as stopDlna, cm as stripLeadingArticle, ho as takeOverCast, en as themeCacheKey, H as themeCacheScopeFor, cc as useApiBase, J as useAuthStore, p1 as useCommandPaletteHotkey, go as useCommandStore, _c as useConnectionStore, er as useFocusTrap, m1 as useIdleScreensaver, cr as useImageSrc, rs as useLibrariesStore, sc as useMediaApiBase, tm as useMediaStore, G as useMessages, ih as useNow, rh as useOnline, ol as usePageTitle, _m as usePlayerStore, t0 as usePreconnect, W as usePreferencesStore, ru as usePrefetch, rr as useProfileStore, f6 as useResumeReporter, oh as useResumeSync, fc as useServerStore, ap as useSettingsPrefsStore, d0 as useSpatialNav, la as useTheme, nh as useThemesStore, X as useToastStore, sm as useUserItemDataStore, al as withScheme, ot as writeCachedTheme };

//# sourceMappingURL=phlix-ui.js.map