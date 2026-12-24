import { Fragment as e, Teleport as t, Transition as n, TransitionGroup as r, computed as i, createApp as a, createBlock as o, createCommentVNode as s, createElementBlock as c, createElementVNode as l, createTextVNode as u, createVNode as d, defineAsyncComponent as f, defineComponent as p, getCurrentScope as m, inject as h, nextTick as g, normalizeClass as _, normalizeStyle as v, onBeforeUnmount as y, onMounted as b, onScopeDispose as x, openBlock as S, provide as C, readonly as w, ref as T, renderList as E, renderSlot as D, resolveDynamicComponent as O, toDisplayString as k, toValue as A, unref as j, useId as M, watch as N, watchEffect as P, withCtx as F, withModifiers as I } from "vue";
import { createPinia as ee } from "pinia";
import { RouterLink as L, RouterView as te, createRouter as R, createWebHistory as z, routerKey as B, useRoute as ne, useRouter as V } from "vue-router";
import { i as H } from "./safeRedirect-Dz7XqYbC.js";
import { t as U } from "./IconButton-CwjZJXh8.js";
import { i as W, n as re, o as ie, t as ae } from "./useFocusTrap-DfJZHafb.js";
import { n as G, t as oe } from "./useMessages-CyjUQgsH.js";
import { a as se, c as K, d as q, f as J, i as ce, l as le, n as Y, o as ue, r as de, s as fe, t as pe, u as me } from "./messages-DNOvS52D.js";
import { A as he, C as ge, D as _e, E as et, F as tt, I as nt, L as rt, M as it, N as at, O as ot, P as st, S as ct, T as lt, _ as ut, a as dt, b as ft, i as pt, j as mt, k as ht, n as gt, r as _t, t as en, v as tn, w as nn, x as rn, y as an } from "./usePreferencesStore-DCF7U7J6.js";
import { t as X } from "./useAuthStore-wzXJJbqD.js";
import { n as on, r as sn, t as cn } from "./useProfileStore-CS22BYCW.js";
import { i as ln, n as un, r as dn, t as fn } from "./useImageSrc-CaP_4WBe.js";
import { A as pn, C as mn, D as hn, E as gn, F as _n, I as er, M as tr, N as nr, O as rr, P as ir, S as ar, T as or, _ as sr, b as cr, c as lr, d as ur, f as dr, g as fr, h as pr, j as mr, k as hr, l as gr, m as _r, n as ei, p as ti, r as ni, s as ri, t as ii, v as ai, w as oi, x as si, y as ci } from "./client-BcECtrP-.js";
import { t as li } from "./Modal-OX_eRDpc.js";
import { t as Z } from "./Button-BPdIqb1d.js";
import { t as ui } from "./Menu-BkIGf0LX.js";
import { a as di, i as fi, n as pi, r as mi } from "./usePlayerStore-Bo859OIS.js";
import { a as hi, c as gi, d as _i, f as ea, l as ta, o as na, s as ra, t as ia, u as aa } from "./useSyncPlayStore-DuLvJL7E.js";
import { a as oa, i as sa, n as ca, o as la, r as ua, s as da, t as fa } from "./ThumbRating-RaavGlSh.js";
import { n as pa, t as ma } from "./useApiBase-BXD5Hbq6.js";
import { S as ha, _ as ga, a as _a, b as eo, c as to, d as no, f as ro, g as io, h as ao, i as oo, l as so, m as co, n as lo, o as uo, p as fo, r as po, s as mo, t as ho, u as go, v as _o, x as es, y as ts } from "./cast-Cdwkl3tg.js";
import { t as ns } from "./NetworkHealthIndicator-JJpuqJOl.js";
import { t as Q } from "./useToastStore-C-q9iRWV.js";
import { n as rs, t as is } from "./useThemesStore-kmNTcg8j.js";
import { t as as } from "./useThemeSyncStore-BnvdSDwm.js";
import { a as os, i as ss, n as cs, r as ls, t as us } from "./Kbd-4GxaeoKd.js";
import { t as ds } from "./useLibrariesStore-BjJh1t1r.js";
import { t as fs } from "./Tooltip-B3Iv4Rs_.js";
import { t as ps } from "./Spinner-CxJjGR4n.js";
import { n as ms, t as hs } from "./HomeRow-mAQsPeYs.js";
import { a as gs, i as _s, n as $, r as ec, t as tc } from "./focusable-ahrMYzj0.js";
import { a as nc } from "./shortcuts-D8QozYmr.js";
import { t as rc } from "./safeHref-DBJvnC9v.js";
import { t as ic } from "./EmptyState-0x_3GxOz.js";
import { n as ac, r as oc, t as sc } from "./useServerStore-XMDpISqo.js";
import { a as cc, c as lc, i as uc, l as dc, n as fc, o as pc, r as mc, s as hc, t as gc, u as _c } from "./useConnectionStore-Bp5S0PX_.js";
import { i as el, n as tl, r as nl, t as rl } from "./usePageTitle-B0s_b3Ed.js";
import { t as il } from "./PageHint-CjVXuhQ7.js";
import { o as al, t as ol } from "./MediaCard-g8v-KAAt.js";
import { t as sl } from "./MediaGrid-CChCrzjb.js";
import { t as cl } from "./MediaRow-Ce3sQaNT.js";
import { t as ll } from "./Badge-C7GqPYGo.js";
import { t as ul } from "./Slider-Ca05Cnt-.js";
import { t as dl } from "./Switch-DVaqt9p5.js";
import { t as fl } from "./Chip-DlB-E5ff.js";
import { t as pl } from "./Select-DVeoh14h.js";
import { t as ml } from "./Combobox-DbnJANmX.js";
import { t as hl } from "./ConfirmDialog-DPAWyiN_.js";
import { t as gl } from "./Skeleton-DcwNpP2V.js";
import { n as _l, t as eu } from "./metadata-sources-CurgS20D.js";
import { t as tu } from "./Tabs-Dp0UBpC_.js";
import { n as nu, t as ru } from "./logs-BFSlAgSz.js";
import { t as iu } from "./Input-D34ps3FM.js";
import { t as au } from "./Card-BURAaWuO.js";
import { t as ou } from "./dashboard-LiA_fVn9.js";
import { a as su, c as cu, d as lu, f as uu, h as du, i as fu, l as pu, m as mu, n as hu, o as gu, p as _u, r as ed, s as td, t as nd, u as rd } from "./users-nPjgSxKb.js";
import { i as id, n as ad, r as od } from "./webhooks-8bg0I_hj.js";
import { t as sd } from "./services-B8Ni1Cxq.js";
import { t as cd } from "./integrations-Cdm3z8A8.js";
import { t as ld } from "./backup-BexBJPkM.js";
import { t as ud } from "./cast-Cu74jbm6.js";
import { t as dd } from "./dlnaServer-xcl2zr5R.js";
import { t as fd } from "./remoteAccess-Bx45rRY6.js";
import { t as pd } from "./liveTv-SYRj6Pef.js";
import { t as md } from "./collections-Dc5Ve6pY.js";
import { t as hd } from "./history-DggmJdO4.js";
import { t as gd } from "./syncPlay-Bn2k1bKo.js";
import { n as _d, r as ef, t as tf } from "./libraries-M7nXrrf5.js";
import { n as nf, r as rf, t as af } from "./useSettingsPrefs-CUuymjQ4.js";
import { i as of, n as sf, r as cf, t as lf } from "./plugins-llJQ3HKt.js";
import { n as uf, r as df, t as ff } from "./maintenance-Bf5LuOXQ.js";
import { t as pf } from "./hubDashboard-Ck1UeRLV.js";
import { n as mf, t as hf } from "./media-query-BSZV7EI8.js";
import { t as gf } from "./LoginForm-BYJ3oWX5.js";
import { t as _f } from "./SignupForm-B17VYBzu.js";
import { r as ep } from "./wireErrors-DUOMCmX8.js";
import { t as tp } from "./useMediaStore-Bu9uT5wp.js";
import { a as np, i as rp, n as ip, r as ap, t as op } from "./libraries-xOFhbkEV.js";
import { n as sp, t as cp } from "./debounce-Cz3OzTuk.js";
import { t as lp } from "./useOnline-BNl9otos.js";
import { t as up } from "./HelpText-B81i5ao2.js";
import { t as dp } from "./useAnchoredPlacement-BQatBxmG.js";
// src/components/ui/Sheet.vue?vue&type=script&setup=true&lang.ts
var fp = ["aria-labelledby"], pp = {
	key: 0,
	class: "phlix-sheet__header"
}, mp = ["id"], hp = { class: "phlix-sheet__body" }, gp = {
	key: 1,
	class: "phlix-sheet__footer"
}, _p = /*#__PURE__*/ J(/* @__PURE__ */ p({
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
	setup(e, { emit: r }) {
		let { t: a } = G(), u = e, f = r, p = i(() => u.modelValue), m = T(null), h = M();
		function g() {
			f("update:modelValue", !1), f("close");
		}
		function v() {
			u.dismissible && g();
		}
		return W(m, p, { onEscape: () => u.dismissible ? (g(), !0) : !1 }), (r, i) => (S(), o(t, { to: "body" }, [d(n, { name: `phlix-sheet-${e.side}` }, {
			default: F(() => [e.modelValue ? (S(), c("div", {
				key: 0,
				class: _(["phlix-sheet", `phlix-sheet--${e.side}`]),
				onPointerdown: I(v, ["self"])
			}, [l("aside", {
				ref_key: "panelEl",
				ref: m,
				class: "phlix-sheet__panel",
				role: "dialog",
				"aria-modal": "true",
				"aria-labelledby": e.title ? j(h) : void 0,
				tabindex: "-1"
			}, [
				e.title || !e.hideClose ? (S(), c("header", pp, [e.title ? (S(), c("h2", {
					key: 0,
					id: j(h),
					class: "phlix-sheet__title"
				}, k(e.title), 9, mp)) : s("", !0), e.hideClose ? s("", !0) : (S(), o(U, {
					key: 1,
					name: "x",
					label: j(a)("common.close"),
					size: "sm",
					onClick: g
				}, null, 8, ["label"]))])) : s("", !0),
				l("div", hp, [D(r.$slots, "default", {}, void 0, !0)]),
				r.$slots.footer ? (S(), c("footer", gp, [D(r.$slots, "footer", {}, void 0, !0)])) : s("", !0)
			], 8, fp)], 34)) : s("", !0)]),
			_: 3
		}, 8, ["name"])]));
	}
}), [["__scopeId", "data-v-a92a778e"]]);
// src/composables/useHeaderHideOnScroll.ts
function em(e) {
	let t = T(0), n = T("none"), r = T(!1), i = T(!1);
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
		if (typeof window.matchMedia == "function" && (c = window.matchMedia("(prefers-reduced-motion: reduce)"), i.value = c.matches, c.addEventListener("change", l)), window.addEventListener("scroll", s, { passive: !0 }), x(() => {
			window.removeEventListener("scroll", s), c?.removeEventListener("change", l), c = null;
		}), e) {
			let t = () => {
				r.value && o();
			}, n = null, i = N(e, (e) => {
				let r = e ?? null;
				r !== n && (n?.removeEventListener("focusin", t), n = r, n?.addEventListener("focusin", t));
			}, { immediate: !0 });
			x(() => {
				i(), n?.removeEventListener("focusin", t), n = null;
			});
		}
		s();
	}
	return {
		isHidden: w(r),
		scrollDirection: w(n),
		reveal: o
	};
}
// src/app/AppLayout.vue?vue&type=script&setup=true&lang.ts
var tm = { class: "shell" }, nm = {
	class: "shell__skip",
	href: "#main"
}, rm = { class: "shell__inner" }, im = { class: "shell__brand" }, am = ["aria-label"], om = { class: "shell__actions" }, sm = {
	id: "main",
	tabindex: "-1",
	class: "shell__main"
}, cm = {
	key: 0,
	class: "shell__footer"
}, lm = /*#__PURE__*/ J(/* @__PURE__ */ p({
	__name: "AppLayout",
	setup(e) {
		let t = dt(), n = T(!1), r = T(null), { t: i } = G(), { isHidden: a } = em(r);
		return (e, f) => (S(), c("div", tm, [
			l("a", nm, k(j(i)("shell.skipToContent")), 1),
			d(H, { enabled: j(t).atmosphere }, null, 8, ["enabled"]),
			l("header", {
				ref_key: "barRef",
				ref: r,
				class: _(["shell__bar", { "is-hidden": j(a) }])
			}, [l("div", rm, [
				l("div", im, [D(e.$slots, "logo", {}, () => [f[3] ||= l("span", { class: "shell__wordmark" }, [u("Phlix"), l("span", { class: "shell__dot" }, ".")], -1)], !0)]),
				l("nav", {
					class: "shell__nav",
					"aria-label": j(i)("shell.primaryNav")
				}, [D(e.$slots, "nav", {}, void 0, !0)], 8, am),
				f[4] ||= l("span", { class: "shell__spacer" }, null, -1),
				l("div", om, [D(e.$slots, "actions", {}, void 0, !0)]),
				e.$slots.nav ? (S(), o(U, {
					key: 0,
					class: "shell__hamburger",
					name: "menu",
					label: j(i)("shell.openMenu"),
					variant: "ghost",
					onClick: f[0] ||= (e) => n.value = !0
				}, null, 8, ["label"])) : s("", !0)
			])], 2),
			l("main", sm, [D(e.$slots, "default", {}, void 0, !0)]),
			e.$slots.footer ? (S(), c("footer", cm, [D(e.$slots, "footer", {}, void 0, !0)])) : s("", !0),
			d(_p, {
				modelValue: n.value,
				"onUpdate:modelValue": f[2] ||= (e) => n.value = e,
				side: "left",
				title: j(i)("shell.menu")
			}, {
				default: F(() => [l("nav", {
					class: "shell__drawer",
					onClick: f[1] ||= (e) => n.value = !1
				}, [D(e.$slots, "nav", {}, void 0, !0)])]),
				_: 3
			}, 8, ["modelValue", "title"])
		]));
	}
}), [["__scopeId", "data-v-d852cbda"]]), um = ["aria-label", "title"], dm = /*#__PURE__*/ J(/* @__PURE__ */ p({
	__name: "ThemeToggle",
	setup(e) {
		let t = dt(), { t: n } = G(), r = h(B, null), a = [
			"nocturne",
			"daylight",
			"midnight"
		], s = {
			nocturne: "moon",
			daylight: "sun",
			midnight: "monitor"
		}, l = {
			nocturne: "Nocturne",
			daylight: "Daylight",
			midnight: "Midnight"
		}, u = i(() => a.includes(t.theme)), f = i(() => !u.value && r?.hasRoute("settings") === !0), p = i(() => {
			let e = a.indexOf(t.theme);
			return a[(e + 1) % a.length];
		}), m = i(() => s[t.theme] ?? "moon"), g = i(() => n("shell.themeToggleLabel", {
			current: l[t.theme] ?? t.theme,
			next: l[p.value]
		}));
		function _() {
			u.value && (t.theme = p.value);
		}
		return (e, t) => u.value ? (S(), o(U, {
			key: 0,
			name: m.value,
			label: g.value,
			variant: "ghost",
			onClick: _
		}, null, 8, ["name", "label"])) : f.value ? (S(), o(j(L), {
			key: 1,
			to: { name: "settings" },
			class: "phlix-themetoggle phlix-themetoggle--link",
			"aria-label": g.value,
			title: g.value
		}, {
			default: F(() => [d(q, { name: m.value }, null, 8, ["name"])]),
			_: 1
		}, 8, ["aria-label", "title"])) : (S(), c("span", {
			key: 2,
			class: "phlix-themetoggle phlix-themetoggle--inert",
			role: "button",
			tabindex: "0",
			"aria-disabled": "true",
			"aria-label": g.value,
			title: g.value
		}, [d(q, { name: m.value }, null, 8, ["name"])], 8, um));
	}
}), [["__scopeId", "data-v-bfefba1b"]]);
function fm(e) {
	return e?.features?.profiles ?? e?.app !== "hub";
}
// src/app/shellPaths.ts
function pm(e) {
	return e?.routerBase ?? "/app";
}
// src/app/UserMenu.vue?vue&type=script&setup=true&lang.ts
var mm = ["aria-label", "aria-expanded"], hm = {
	key: 0,
	class: "usermenu__avatar"
}, gm = ["src", "alt"], _m = ["data-initials"], eh = ["aria-label"], th = { class: "usermenu__head" }, nh = { class: "usermenu__avatar usermenu__avatar--lg" }, rh = ["src", "alt"], ih = ["data-initials"], ah = { class: "usermenu__name" }, oh = /*#__PURE__*/ J(/* @__PURE__ */ p({
	__name: "UserMenu",
	setup(t) {
		let n = X(), r = sn(), a = V(), f = h("phlixConfig", null), p = i(() => pm(f)), m = i(() => fm(f)), { t: g } = G(), { imgSrc: _ } = fn(), v = T(!1), b = T(null), x = T(null), C = i(() => n.user?.username || n.user?.name || n.user?.email || g("shell.account")), w = T(!1);
		function E(e) {
			let t = e.trim().split(/\s+/).filter(Boolean);
			return t.length === 0 ? "?" : t.length === 1 ? t[0].slice(0, 2).toUpperCase() : (t[0][0] + t[t.length - 1][0]).toUpperCase();
		}
		N(() => n.user?.avatar_url, () => {
			w.value = !1;
		});
		function D() {
			v.value = !1;
		}
		function O(e) {
			D(), a.push(e);
		}
		function A() {
			D(), n.logout();
		}
		function M() {
			D(), r.openGate();
		}
		let P = i(() => !r.loaded || r.hasMultipleProfiles), F = i(() => r.activeProfileId === null ? null : `${p.value}/parental?profile=${r.activeProfileId}`), I = i(() => n.isAdmin && F.value !== null);
		function ee() {
			F.value !== null && O(F.value);
		}
		W(x, v, {
			lockScroll: !1,
			onEscape: () => (D(), !0)
		});
		function L(e, t) {
			e[(t + e.length) % e.length]?.focus();
		}
		function te(e) {
			let t = Array.from(x.value?.querySelectorAll("[role=\"menuitem\"]:not([disabled])") ?? []);
			if (t.length === 0) return;
			let n = t.indexOf(document.activeElement);
			switch (e.key) {
				case "ArrowDown":
					e.preventDefault(), L(t, n + 1);
					break;
				case "ArrowUp":
					e.preventDefault(), L(t, n === -1 ? -1 : n - 1);
					break;
				case "Home":
					e.preventDefault(), t[0]?.focus();
					break;
				case "End": e.preventDefault(), t[t.length - 1]?.focus();
			}
		}
		function R(e) {
			b.value && !b.value.contains(e.target) && D();
		}
		return N(v, (e) => {
			typeof document < "u" && (e ? document.addEventListener("pointerdown", R, !0) : document.removeEventListener("pointerdown", R, !0));
		}), y(() => {
			typeof document < "u" && document.removeEventListener("pointerdown", R, !0);
		}), (t, r) => (S(), c("div", {
			ref_key: "rootEl",
			ref: b,
			class: "usermenu"
		}, [l("button", {
			type: "button",
			class: "usermenu__trigger",
			"aria-label": j(n).isLoggedIn ? j(g)("shell.accountNamed", { name: C.value }) : j(g)("shell.account"),
			"aria-haspopup": "menu",
			"aria-expanded": v.value,
			onClick: r[1] ||= (e) => v.value = !v.value
		}, [j(n).isLoggedIn ? (S(), c("span", hm, [j(n).user?.avatar_url && !w.value ? (S(), c("img", {
			key: 0,
			src: j(_)(j(n).user.avatar_url),
			alt: C.value,
			class: "usermenu__avatar-img",
			onError: r[0] ||= (e) => w.value = !0
		}, null, 40, gm)) : (S(), c("span", {
			key: 1,
			class: "usermenu__avatar-initials",
			"data-initials": E(C.value),
			"aria-hidden": "true"
		}, null, 8, _m))])) : (S(), o(q, {
			key: 1,
			name: "user"
		}))], 8, mm), v.value ? (S(), c("div", {
			key: 0,
			ref_key: "panelEl",
			ref: x,
			class: "usermenu__panel",
			role: "menu",
			"aria-label": j(g)("shell.account"),
			tabindex: "-1",
			onKeydown: te
		}, [j(n).isLoggedIn ? (S(), c(e, { key: 0 }, [
			l("div", th, [l("span", nh, [j(n).user?.avatar_url && !w.value ? (S(), c("img", {
				key: 0,
				src: j(_)(j(n).user.avatar_url),
				alt: C.value,
				class: "usermenu__avatar-img",
				onError: r[2] ||= (e) => w.value = !0
			}, null, 40, rh)) : (S(), c("span", {
				key: 1,
				class: "usermenu__avatar-initials",
				"data-initials": E(C.value),
				"aria-hidden": "true"
			}, null, 8, ih))]), l("span", ah, k(C.value), 1)]),
			l("button", {
				type: "button",
				class: "usermenu__item",
				role: "menuitem",
				onClick: r[3] ||= (e) => O(`${p.value}/history`)
			}, [d(q, { name: "film" }), u(" " + k(j(g)("shell.watchHistory")), 1)]),
			l("button", {
				type: "button",
				class: "usermenu__item",
				role: "menuitem",
				"data-testid": "usermenu-playlists",
				onClick: r[4] ||= (e) => O(`${p.value}/playlists`)
			}, [d(q, { name: "list" }), u(" " + k(j(g)("shell.playlists")), 1)]),
			m.value ? (S(), c(e, { key: 0 }, [
				P.value ? (S(), c("button", {
					key: 0,
					type: "button",
					class: "usermenu__item",
					role: "menuitem",
					"data-testid": "usermenu-switch-profile",
					onClick: M
				}, [d(q, { name: "users" }), u(" " + k(j(g)("shell.switchProfile")), 1)])) : s("", !0),
				l("button", {
					type: "button",
					class: "usermenu__item",
					role: "menuitem",
					"data-testid": "usermenu-manage-profiles",
					onClick: r[5] ||= (e) => O(`${p.value}/profiles`)
				}, [d(q, { name: "settings" }), u(" " + k(j(g)("shell.manageProfiles")), 1)]),
				I.value ? (S(), c("button", {
					key: 1,
					type: "button",
					class: "usermenu__item",
					role: "menuitem",
					"data-testid": "usermenu-parental",
					onClick: ee
				}, [d(q, { name: "lock" }), u(" " + k(j(g)("shell.parentalControls")), 1)])) : s("", !0)
			], 64)) : s("", !0),
			l("button", {
				type: "button",
				class: "usermenu__item",
				role: "menuitem",
				onClick: r[6] ||= (e) => O(`${p.value}/settings`)
			}, [d(q, { name: "settings" }), u(" " + k(j(g)("shell.settings")), 1)]),
			l("button", {
				type: "button",
				class: "usermenu__item",
				role: "menuitem",
				onClick: A
			}, [d(q, { name: "log-out" }), u(" " + k(j(g)("shell.signOut")), 1)])
		], 64)) : (S(), c("button", {
			key: 1,
			type: "button",
			class: "usermenu__item",
			role: "menuitem",
			onClick: r[7] ||= (e) => O(`${p.value}/login`)
		}, [d(q, { name: "user" }), u(" " + k(j(g)("shell.signIn")), 1)]))], 40, eh)) : s("", !0)], 512));
	}
}), [["__scopeId", "data-v-a7848e73"]]), sh = { class: "pin-prompt__hint" }, ch = {
	class: "pin-prompt__label",
	for: "pin-prompt-field"
}, lh = [
	"disabled",
	"aria-describedby",
	"aria-invalid",
	"value"
], uh = ["id"], dh = { class: "pin-prompt__actions" }, fh = /*#__PURE__*/ J(/* @__PURE__ */ p({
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
		let n = e, r = t, a = sn(), { t: f } = G(), p = T(""), m = T(!1), h = T(""), _ = T(null), v = i(() => `pin-prompt-error-${n.profileId || "none"}`), y = i(() => p.value.length > 0 && !m.value);
		N(() => n.modelValue, (e) => {
			e && (p.value = "", h.value = "", m.value = !1, g(() => _.value?.focus()));
		}, { immediate: !0 });
		async function b() {
			if (m.value || p.value.length === 0) return;
			m.value = !0, h.value = "";
			let e = await a.verifyPin(n.profileId, p.value);
			switch (m.value = !1, e.kind) {
				case "ok":
					p.value = "", r("verified"), r("update:modelValue", !1);
					return;
				case "mismatch":
					h.value = e.message, p.value = "", g(() => _.value?.focus());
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
		return (t, n) => (S(), o(li, {
			"model-value": e.modelValue,
			title: j(f)("profiles.pinTitle"),
			"onUpdate:modelValue": n[1] ||= (e) => {
				e || x();
			}
		}, {
			default: F(() => [l("form", {
				class: "pin-prompt",
				onSubmit: I(b, ["prevent"])
			}, [
				l("p", sh, k(j(f)("profiles.pinHint", { name: e.profileName })), 1),
				l("label", ch, k(j(f)("profiles.pinLabel")), 1),
				l("input", {
					id: "pin-prompt-field",
					ref_key: "inputEl",
					ref: _,
					class: "pin-prompt__field",
					"data-testid": "pin-prompt-input",
					type: "password",
					inputmode: "numeric",
					maxlength: "6",
					autocomplete: "off",
					disabled: m.value,
					"aria-describedby": h.value ? v.value : void 0,
					"aria-invalid": h.value ? "true" : void 0,
					value: p.value,
					onInput: n[0] ||= (e) => p.value = e.target.value
				}, null, 40, lh),
				h.value ? (S(), c("p", {
					key: 0,
					id: v.value,
					class: "pin-prompt__error",
					"data-testid": "pin-prompt-error",
					role: "alert",
					"aria-live": "assertive"
				}, k(h.value), 9, uh)) : s("", !0),
				l("div", dh, [d(Z, {
					variant: "ghost",
					type: "button",
					disabled: m.value,
					onClick: x
				}, {
					default: F(() => [u(k(j(f)("profiles.cancel")), 1)]),
					_: 1
				}, 8, ["disabled"]), d(Z, {
					type: "submit",
					variant: "solid",
					loading: m.value,
					disabled: !y.value
				}, {
					default: F(() => [u(k(j(f)("profiles.pinUnlock")), 1)]),
					_: 1
				}, 8, ["loading", "disabled"])])
			], 32)]),
			_: 1
		}, 8, ["model-value", "title"]));
	}
}), [["__scopeId", "data-v-8e5e15e2"]]), ph = ["aria-label"], mh = { class: "whos__inner" }, hh = { class: "whos__title" }, gh = {
	key: 0,
	class: "whos__states",
	"data-testid": "whos-loading",
	"aria-live": "polite"
}, _h = { class: "whos__state-text" }, eg = {
	key: 1,
	class: "whos__states",
	"data-testid": "whos-error",
	role: "alert"
}, tg = { class: "whos__state-text" }, ng = {
	key: 2,
	class: "whos__grid"
}, rg = [
	"disabled",
	"data-testid",
	"onClick"
], ig = {
	class: "whos__avatar",
	"aria-hidden": "true"
}, ag = ["src"], og = {
	key: 1,
	class: "whos__avatar-initials"
}, sg = { class: "whos__name" }, cg = {
	key: 0,
	class: "whos__active-badge"
}, lg = {
	key: 3,
	class: "whos__inline-error",
	role: "alert"
}, ug = /*#__PURE__*/ J(/* @__PURE__ */ p({
	__name: "WhoIsWatching",
	setup(t) {
		let n = sn(), r = V(), { t: a } = G(), o = h("phlixConfig", null), u = i(() => {
			let e = n.error ?? "", t = n.errorCode;
			if (t === null) return e;
			if (gn(t)) return ar(t, o?.locale, e);
			let r = a(t);
			return r === t ? e : r;
		}), { imgSrc: f } = fn(), p = T(null), m = T(!0);
		W(p, m), N(() => n.loaded, (e) => {
			e && g(() => {
				let e = p.value?.querySelectorAll(".whos__tile:not([disabled])");
				e?.length && (p.value?.querySelector(".whos__tile--active:not([disabled])") ?? e[0]).focus();
			});
		}, { immediate: !0 }), b(() => {
			n.load();
		});
		let v = i(() => n.loading && !n.loaded), y = i(() => n.loaded === !1 && n.error !== null);
		function x(e) {
			let t = e.trim().split(/\s+/).filter(Boolean);
			return t.length === 0 ? "?" : t.length === 1 ? t[0].slice(0, 2).toUpperCase() : (t[0][0] + t[t.length - 1][0]).toUpperCase();
		}
		async function C(e) {
			n.switchingId === null && (e === n.activeProfileId ? await n.switchTo(e) : w.value = e);
		}
		let w = T(null), D = i(() => n.profiles.find((e) => e.id === w.value)?.name ?? "");
		async function O() {
			let e = w.value;
			w.value = null, e !== null && await n.switchTo(e);
		}
		function A() {
			let e = w.value;
			w.value = null, e !== null && r.push({
				name: "parental",
				query: { profile: e }
			});
		}
		return (t, r) => (S(), c("div", {
			ref_key: "rootEl",
			ref: p,
			class: "whos",
			role: "dialog",
			"aria-modal": "true",
			tabindex: "-1",
			"aria-label": j(a)("profiles.whoIsWatching")
		}, [l("div", mh, [
			l("h1", hh, k(j(a)("profiles.whoIsWatching")), 1),
			v.value ? (S(), c("div", gh, [r[2] ||= l("span", {
				class: "whos__spinner",
				"aria-hidden": "true"
			}, null, -1), l("p", _h, k(j(a)("profiles.loading")), 1)])) : y.value ? (S(), c("div", eg, [l("p", tg, k(u.value), 1), l("button", {
				type: "button",
				class: "whos__retry",
				onClick: r[0] ||= (e) => j(n).retry()
			}, k(j(a)("common.retry")), 1)])) : (S(), c("ul", ng, [(S(!0), c(e, null, E(j(n).profiles, (e) => (S(), c("li", {
				key: e.id,
				class: "whos__cell"
			}, [l("button", {
				type: "button",
				class: _(["whos__tile", {
					"whos__tile--active": e.is_active,
					"whos__tile--busy": j(n).switchingId === e.id
				}]),
				disabled: e.id === j(n).switchingId,
				"data-testid": `whos-tile-${e.id}`,
				onClick: (t) => C(e.id)
			}, [
				l("span", ig, [e.avatar_url ? (S(), c("img", {
					key: 0,
					src: j(f)(e.avatar_url),
					alt: "",
					class: "whos__avatar-img"
				}, null, 8, ag)) : (S(), c("span", og, k(x(e.name)), 1))]),
				l("span", sg, k(e.name), 1),
				e.is_active ? (S(), c("span", cg, k(j(a)("profiles.active")), 1)) : s("", !0)
			], 10, rg)]))), 128))])),
			j(n).error && j(n).loaded ? (S(), c("p", lg, k(u.value), 1)) : s("", !0),
			d(fh, {
				"model-value": w.value !== null,
				"profile-id": w.value ?? "",
				"profile-name": D.value,
				"onUpdate:modelValue": r[1] ||= (e) => {
					e || (w.value = null);
				},
				onVerified: O,
				onNoPin: A
			}, null, 8, [
				"model-value",
				"profile-id",
				"profile-name"
			])
		])], 8, ph));
	}
}), [["__scopeId", "data-v-76631c60"]]), dg = ["aria-label"], fg = ["src", "poster"], pg = { class: "mini__body" }, mg = { class: "mini__title" }, hg = { class: "mini__controls" }, gg = ["aria-label"], _g = ["aria-label", "aria-pressed"], e_ = ["aria-label"], t_ = ["aria-label"], n_ = {
	class: "mini__progress",
	"aria-hidden": "true"
}, r_ = /*#__PURE__*/ J(/* @__PURE__ */ p({
	__name: "MiniPlayer",
	emits: ["expand"],
	setup(e, { emit: t }) {
		let { imgSrc: r } = fn(), a = t, u = di(), f = ia(), { t: p } = G(), m = T(null), g = T(null), x = h("resumeReporter", null), C = !1, w = ca(), E = pa(), D = i(() => u.current ? w.isFavorite(u.current.id) : !1);
		function O() {
			let e = u.current?.id;
			e && w.toggleFavorite(e, E.value);
		}
		let A = i(() => u.miniPlayer && !!u.current && (!!u.streamUrl || !!u.hlsMasterUrl)), M = i(() => u.current?.name ?? ""), P = i(() => Math.max(0, Math.min(1, u.progress)));
		N(() => f.currentSession, (e) => {
			if (!A.value || !e) return;
			let t = m.value;
			if (t && (e.state === "playing" ? (t.play()?.catch(() => {}), u.play()) : e.state === "paused" && (t.pause(), u.pause()), f.updateLocalPosition(t.currentTime), Math.abs(f.driftAmount) > 2)) {
				let n = Math.min(t.duration || e.playbackPosition, Math.max(0, e.playbackPosition));
				t.currentTime = n, u.updateProgress(n, t.duration || u.duration);
			}
		});
		function I() {
			let e = m.value;
			e && (e.volume = u.volume, e.muted = u.muted, e.playbackRate = u.rate, u.position > 0 && (!e.duration || u.position < e.duration) && (e.currentTime = u.position), u.playing && e.play()?.catch(() => {}));
		}
		function ee() {
			u.play(), f.notifyTransportCommand("", "play");
		}
		function L() {
			u.pause(), f.notifyTransportCommand("", "pause");
		}
		function te() {
			let e = m.value;
			e && (u.updateProgress(e.currentTime, e.duration), f.isInRoom && f.updateLocalPosition(e.currentTime));
		}
		function R() {
			C || (C = !0, x?.finish());
		}
		function z() {
			let e = m.value;
			e && (e.paused ? e.play()?.catch(() => {}) : e.pause());
		}
		function B() {
			u.current && a("expand", u.current.id);
		}
		function ne() {
			x?.reportFinal?.(), u.closePlayer();
		}
		let V = 0;
		async function H() {
			let e = m.value;
			if (!e || !u.hlsMasterUrl) return;
			let t = ++V, n = u.hlsMasterUrl;
			g.value?.destroy(), g.value = null;
			try {
				let r = await ha(e, n, {
					startPosition: u.position,
					onReady: () => {
						let e = m.value;
						e && (e.volume = u.volume, e.muted = u.muted, e.playbackRate = u.rate, u.playing && e.play()?.catch(() => {}));
					}
				});
				if (t !== V || !A.value || u.hlsMasterUrl !== n) {
					r.destroy();
					return;
				}
				g.value = r;
			} catch {}
		}
		return N(() => [A.value, u.hlsMasterUrl], async ([e, t]) => {
			!e || !t ? (g.value?.destroy(), g.value = null) : await H();
		}, { flush: "post" }), b(async () => {
			A.value && u.hlsMasterUrl && await H();
		}), N(() => u.current?.id, () => {
			C = !1;
		}), N(() => u.playing, (e) => {
			let t = m.value;
			t && (e && t.paused ? t.play()?.catch(() => {}) : !e && !t.paused && t.pause());
		}), N(() => u.lastCommand, (e) => {
			let t = m.value;
			if (!e || !t) return;
			let n = e.type === "seekTo" ? e.value : u.position + e.value, r = t.duration && t.duration > 0 ? t.duration : u.duration, i = r > 0 ? Math.min(r, Math.max(0, n)) : Math.max(0, n);
			t.currentTime = i, u.updateProgress(i, t.duration || void 0), f.notifyTransportCommand("", "seek", { position: i });
		}), y(() => {
			x?.reportFinal?.(), V++, g.value?.destroy(), g.value = null, m.value?.pause?.();
		}), (e, t) => (S(), o(n, { name: "mini" }, {
			default: F(() => [A.value ? (S(), c("div", {
				key: 0,
				class: "mini",
				role: "region",
				"data-player-surface": "",
				"aria-label": j(p)("player.miniPlayer")
			}, [
				l("video", {
					ref_key: "videoRef",
					ref: m,
					class: "mini__video",
					src: j(u).streamUrl,
					poster: j(r)(j(u).current?.poster_url) ?? void 0,
					preload: "metadata",
					playsinline: "",
					onLoadedmetadata: I,
					onPlay: ee,
					onPause: L,
					onTimeupdate: te,
					onEnded: R,
					onClick: B
				}, null, 40, fg),
				l("div", pg, [l("p", mg, k(M.value), 1), l("div", hg, [
					l("button", {
						type: "button",
						class: "mini__btn",
						"aria-label": j(u).playing ? j(p)("player.pause") : j(p)("player.play"),
						onClick: z
					}, [d(q, { name: j(u).playing ? "pause" : "play" }, null, 8, ["name"])], 8, gg),
					j(u).current ? (S(), c("button", {
						key: 0,
						type: "button",
						class: _(["mini__btn mini__btn--favorite", { "is-on": D.value }]),
						"aria-label": D.value ? j(p)("itemActions.removeFavorite") : j(p)("itemActions.addFavorite"),
						"aria-pressed": D.value ? "true" : "false",
						onClick: O
					}, [d(q, { name: D.value ? "bookmark" : "bookmark-plus" }, null, 8, ["name"])], 10, _g)) : s("", !0),
					l("button", {
						type: "button",
						class: "mini__btn",
						"aria-label": j(p)("player.expand"),
						onClick: B
					}, [d(q, { name: "expand" })], 8, e_),
					l("button", {
						type: "button",
						class: "mini__btn mini__btn--close",
						"aria-label": j(p)("player.closePlayer"),
						onClick: ne
					}, [d(q, { name: "x" })], 8, t_)
				])]),
				l("div", n_, [l("div", {
					class: "mini__progress-fill",
					style: v({ transform: `scaleX(${P.value})` })
				}, null, 4)])
			], 8, dg)) : s("", !0)]),
			_: 1
		}));
	}
}), [["__scopeId", "data-v-eccd11b2"]]), i_ = ["aria-label"], a_ = [
	"role",
	"onPointerenter",
	"onPointerleave",
	"onFocusin",
	"onFocusout"
], o_ = { class: "phlix-toast__content" }, s_ = {
	key: 0,
	class: "phlix-toast__title"
}, c_ = { class: "phlix-toast__message" }, l_ = ["onClick"], u_ = 0, d_ = /*#__PURE__*/ J(/* @__PURE__ */ p({
	__name: "ToastHost",
	props: { position: { default: "bottom" } },
	setup(n) {
		let { t: i } = G(), a = Q(), u = {
			neutral: "info",
			success: "success",
			warning: "alert",
			error: "error",
			info: "info"
		}, f = (e) => e.icon ?? u[e.tone];
		return b(() => {
			u_++;
		}), y(() => {
			u_--;
		}), (u, p) => (S(), o(t, { to: "body" }, [l("div", {
			class: _(["phlix-toasts", `phlix-toasts--${n.position}`]),
			role: "region",
			"aria-label": j(i)("common.notifications")
		}, [d(r, { name: "phlix-toast" }, {
			default: F(() => [(S(!0), c(e, null, E(j(a).toasts, (e) => (S(), c("div", {
				key: e.id,
				class: _(["phlix-toast", `phlix-toast--${e.tone}`]),
				role: e.tone === "error" ? "alert" : "status",
				onPointerenter: (t) => j(a).hold(e.id, "pointer"),
				onPointerleave: (t) => j(a).release(e.id, "pointer"),
				onFocusin: (t) => j(a).hold(e.id, "focus"),
				onFocusout: (t) => j(a).release(e.id, "focus")
			}, [
				d(q, {
					name: f(e),
					class: "phlix-toast__icon"
				}, null, 8, ["name"]),
				l("div", o_, [e.title ? (S(), c("p", s_, k(e.title), 1)) : s("", !0), l("p", c_, k(e.message), 1)]),
				e.action ? (S(), c("button", {
					key: 0,
					type: "button",
					class: "phlix-toast__action",
					onClick: (t) => {
						e.action.onClick(), j(a).dismiss(e.id);
					}
				}, k(e.action.label), 9, l_)) : s("", !0),
				d(U, {
					name: "x",
					label: j(i)("common.dismiss"),
					size: "sm",
					class: "phlix-toast__close",
					onClick: (t) => j(a).dismiss(e.id)
				}, null, 8, ["label", "onClick"])
			], 42, a_))), 128))]),
			_: 1
		})], 10, i_)]));
	}
}), [["__scopeId", "data-v-835da51e"]]);
// node_modules/@phlix/tokens/dist/phlix-tokens.js
function f_(e) {
	let t = e.trim().replace(/^#/, "");
	return t.length === 3 && (t = t.split("").map((e) => e + e).join("")), /^[0-9a-fA-F]{6}$/.test(t) ? {
		r: parseInt(t.slice(0, 2), 16),
		g: parseInt(t.slice(2, 4), 16),
		b: parseInt(t.slice(4, 6), 16)
	} : null;
}
var p_ = (e) => Math.max(0, Math.min(255, Math.round(e))), m_ = ({ r: e, g: t, b: n }) => "#" + [
	e,
	t,
	n
].map((e) => p_(e).toString(16).padStart(2, "0")).join("");
function h_(e, t) {
	return {
		r: e.r * (1 - t),
		g: e.g * (1 - t),
		b: e.b * (1 - t)
	};
}
var g_ = ({ r: e, g: t, b: n }, r) => `rgba(${p_(e)}, ${p_(t)}, ${p_(n)}, ${r})`;
function __({ r: e, g: t, b: n }) {
	let r = [
		e,
		t,
		n
	].map((e) => {
		let t = e / 255;
		return t <= .03928 ? t / 12.92 : ((t + .055) / 1.055) ** 2.4;
	});
	return .2126 * r[0] + .7152 * r[1] + .0722 * r[2];
}
var e1 = "#2a1804", t1 = "#fff8ec", n1 = [
	"--accent",
	"--accent-hover",
	"--accent-active",
	"--accent-soft",
	"--accent-ring",
	"--accent-text",
	"--accent-contrast"
], r1 = "#e8dcc6", i1 = 4.5, a1 = 25;
function o1(e, t) {
	let n = __(e), r = __(t);
	return (Math.max(n, r) + .05) / (Math.min(n, r) + .05);
}
var s1 = "#ffffff", c1 = "#000000";
function l1(e) {
	let t = f_(e1), n = f_(t1);
	if (!t || !n) throw Error("ACCENT_INK_DARK/ACCENT_INK_LIGHT must be parseable hex — this is a source bug");
	let r = o1(e, t), i = o1(e, n);
	return r >= i1 || i >= i1 ? r >= i ? e1 : t1 : o1(e, {
		r: 255,
		g: 255,
		b: 255
	}) >= o1(e, {
		r: 0,
		g: 0,
		b: 0
	}) ? s1 : c1;
}
function u1(e) {
	let t = f_(r1);
	if (!t) throw Error("LIGHT_TEXT_REFERENCE must be a parseable hex — this is a source bug");
	let n = { ...e }, r = 0;
	for (; o1(n, t) < i1;) {
		if (r >= a1) throw Error(`accent-text could not clear AA within ${a1} passes`);
		n = h_(n, .1), r++;
	}
	return n;
}
function d1(e, t = "dark") {
	let n = f_(e);
	if (!n) return null;
	let r = l1(n);
	return {
		"--accent": m_(n),
		"--accent-hover": m_(function(e, t) {
			return {
				r: e.r + (255 - e.r) * t,
				g: e.g + (255 - e.g) * t,
				b: e.b + (255 - e.b) * t
			};
		}(n, .12)),
		"--accent-active": m_(h_(n, .12)),
		"--accent-soft": g_(n, .14),
		"--accent-ring": g_(n, .55),
		"--accent-text": m_(t === "light" ? u1(n) : n),
		"--accent-contrast": r
	};
}
// src/composables/useTheme.ts
var f1 = "data-tv";
function p1(e, t, n) {
	if (typeof document > "u") return;
	let r = document.documentElement;
	lt(r);
	for (let e of n1) r.style.removeProperty(e);
	r.setAttribute("data-theme", n === null ? e.theme : n.base), r.setAttribute("data-density", e.density), t ? r.setAttribute("data-reduced-motion", "true") : r.removeAttribute("data-reduced-motion"), e.tv ? r.setAttribute(f1, "true") : r.removeAttribute(f1), n !== null && nn(r, n.tokens);
	let i = e.accent ? d1(e.accent) : null;
	if (i) for (let [e, t] of Object.entries(i)) r.style.setProperty(e, t);
}
function m1(e, t) {
	let n = pt(), r = !_t();
	e && r && (n.theme = e), t !== void 0 && r && (n.tv = t);
	let i = n.reducedMotion === "on" || n.reducedMotion !== "off" && typeof window < "u" && typeof window.matchMedia == "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches, a = at();
	p1(n, i, a !== null && a.id === n.theme ? a : null);
}
function h1() {
	let e = dt(), t = is(), n = X(), r = ma(), i = as();
	return P(() => {
		n.isLoggedIn && t.load(r.value);
	}), P(() => {
		let n = t.styleFor(e.theme);
		p1({
			theme: e.theme,
			density: e.density,
			accent: e.accent,
			tv: e.tv
		}, e.effectiveReducedMotion, n), ht(e.theme) ? rt(null) : n !== null && rt(n);
	}), P(() => {
		n.isLoggedIn ? i.syncFromServer(r.value) : i.endSession();
	}), N(() => e.theme, (e) => i.queuePut(r.value, e)), e;
}
// src/composables/useCommandPaletteHotkey.ts
function g1() {
	let e = os(), t = (t) => {
		!t.metaKey && !t.ctrlKey || t.altKey || t.key !== "k" && t.key !== "K" || (t.preventDefault(), e.togglePalette());
	};
	typeof document < "u" && typeof document.addEventListener == "function" && (document.addEventListener("keydown", t), x(() => document.removeEventListener("keydown", t)));
}
// src/composables/usePreconnect.ts
function _1(e, t) {
	let n = (e ?? "").trim(), r;
	if (!n) return null;
	try {
		r = t ? new URL(n, t) : new URL(n);
	} catch {
		return null;
	}
	return r.protocol === "http:" || r.protocol === "https:" ? r.origin : null;
}
function e0(e) {
	let t = _1(e.documentOrigin) ?? void 0, n = (e.imageOrigin ?? "").trim() || (e.apiBase ?? "").trim();
	if (!n) return null;
	let r = _1(n, t);
	return !r || t && r === t ? null : r;
}
function t0(e, t) {
	let n = document.head.querySelectorAll(`link[rel~="${e}"]`);
	for (let e of Array.from(n)) if (_1(e.href) === t) return !0;
	return !1;
}
function n0(e, t, n, r) {
	if (t0(e, t)) return;
	let i = document.createElement("link");
	i.rel = e, i.href = t, n && (i.crossOrigin = "anonymous"), document.head.appendChild(i), r.push(i);
}
function r0(e, t = {}) {
	if (typeof document > "u" || typeof window > "u") return;
	let n = _1(window.location?.origin), r = Array.isArray(e) ? e : e == null ? [] : [e], i = [], a = /* @__PURE__ */ new Set();
	for (let e of r) {
		let r = _1(e);
		r && (n && r === n || a.has(r) || (a.add(r), n0("preconnect", r, t.crossOrigin === !0, i), n0("dns-prefetch", r, !1, i)));
	}
	i.length && x(() => {
		for (let e of i) e.remove();
		i.length = 0;
	});
}
// src/composables/useResumeReporter.ts
var i0 = "phlix.deviceId", a0 = 15e3;
function o0(e) {
	return e instanceof tr && (e.status === 401 || e.status === 404);
}
function s0() {
	if (typeof localStorage > "u") return "web";
	try {
		let e = localStorage.getItem(i0);
		return e || (e = typeof crypto < "u" && typeof crypto.randomUUID == "function" ? crypto.randomUUID() : `web-${Date.now()}-${Math.random().toString(36).slice(2)}`, localStorage.setItem(i0, e)), e;
	} catch {
		return "web";
	}
}
function c0() {
	let e = di(), t = X(), n = s0(), r = null, i = 0, a = !1, o = null;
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
		if (!(a || !n && l - i < a0)) {
			a = !0;
			try {
				let n = await s();
				if (!n) return;
				await t.client.post(`/api/v1/sessions/${encodeURIComponent(n)}/progress`, {
					media_item_id: c.id,
					position_ticks: Math.floor(e.position * fi),
					duration_ticks: Math.floor(e.duration * fi),
					is_paused: !e.playing
				}), i = l;
			} catch (e) {
				o0(e) && (r = null);
			} finally {
				a = !1;
			}
		}
	}
	let l = N(() => Math.floor(e.position), () => void c()), u = N(() => e.playing, () => void c(!0)), d = N(() => t.isLoggedIn, (e) => {
		e || (r = null);
	});
	return m() && x(() => {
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
				o0(e) && (r = null);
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
					position_ticks: Math.floor(i.position * fi),
					duration_ticks: Math.floor(i.duration * fi),
					is_paused: !i.playing
				});
			} catch (e) {
				o0(e) && (r = null);
			}
		}
	};
}
// src/composables/spatial-nav.ts
function l0(e) {
	return {
		x: (e.left + e.right) / 2,
		y: (e.top + e.bottom) / 2
	};
}
var u0 = .5, d0 = 2, f0 = 1e6;
function p0(e, t, n, r) {
	return e < r && n < t;
}
function m0(e, t, n) {
	let r = l0(e), i = null, a = 1e400;
	for (let o of n) {
		let n = l0(o.rect), s, c, l;
		switch (t) {
			case "right":
				if (n.x <= r.x + u0) continue;
				s = n.x - r.x, c = Math.abs(n.y - r.y), l = p0(e.top, e.bottom, o.rect.top, o.rect.bottom);
				break;
			case "left":
				if (n.x >= r.x - u0) continue;
				s = r.x - n.x, c = Math.abs(n.y - r.y), l = p0(e.top, e.bottom, o.rect.top, o.rect.bottom);
				break;
			case "down":
				if (n.y <= r.y + u0) continue;
				s = n.y - r.y, c = Math.abs(n.x - r.x), l = p0(e.left, e.right, o.rect.left, o.rect.right);
				break;
			case "up":
				if (n.y >= r.y - u0) continue;
				s = r.y - n.y, c = Math.abs(n.x - r.x), l = p0(e.left, e.right, o.rect.left, o.rect.right);
		}
		let u = s + d0 * c;
		l && (u -= f0), (u < a || u === a && (i === null || o.id < i.id)) && (a = u, i = o);
	}
	return i;
}
// src/composables/useSpatialNav.ts
var h0 = {
	up: ["ArrowUp"],
	down: ["ArrowDown"],
	left: ["ArrowLeft"],
	right: ["ArrowRight"]
};
function g0(e) {
	return {
		left: e.left,
		top: e.top,
		right: e.right,
		bottom: e.bottom
	};
}
function _0(e) {
	return e.width <= 0 && e.height <= 0;
}
function ev() {
	let e = Array.from($), t = (e) => {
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
function tv(e = {}) {
	let t = {
		...h0,
		...e.keymap
	};
	function n() {
		let e = [], t = /* @__PURE__ */ new Map(), n = 0;
		for (let r of $) {
			let i = r.getBoundingClientRect();
			if (_0(i)) continue;
			let a = String(n++);
			e.push({
				id: a,
				rect: g0(i)
			}), t.set(a, r);
		}
		return {
			candidates: e,
			byId: t
		};
	}
	function r(e) {
		let t = /* @__PURE__ */ new Set();
		for (let n of $) e.contains(n) && t.add(n);
		for (let n of re(e)) t.add(n);
		let n = [], r = /* @__PURE__ */ new Map(), i = 0;
		for (let e of t) {
			let t = e.getBoundingClientRect();
			if (_0(t)) continue;
			let a = String(i++);
			n.push({
				id: a,
				rect: g0(t)
			}), r.set(a, e);
		}
		return {
			candidates: n,
			byId: r
		};
	}
	function i(e, t, n = null) {
		let r = typeof document < "u" ? document.activeElement : null;
		if (n && r && n.contains(r)) {
			let e = r.getBoundingClientRect();
			if (!_0(e)) return g0(e);
		}
		if (r && $.has(r)) {
			let e = r.getBoundingClientRect();
			if (!_0(e)) return g0(e);
		}
		let i = t[0];
		return i && e.has(i.id) ? i.rect : null;
	}
	function a(t, a = null) {
		let { candidates: o, byId: s } = a ? r(a) : n();
		if (o.length === 0) return e.onEdge?.(t), !1;
		let c = i(s, o, a);
		if (!c) return e.onEdge?.(t), !1;
		let l = typeof document < "u" ? document.activeElement : null, u = m0(c, t, l ? o.filter((e) => s.get(e.id) !== l) : o);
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
		if (!A(e.enabled ?? !1) || t.defaultPrevented || t.ctrlKey || t.metaKey || t.altKey || nc(t.target)) return;
		let n = document.activeElement?.closest("[data-focus-trap]") ?? t.target?.closest?.("[data-focus-trap]"), r = o(t.key);
		r && a(r, n) && t.preventDefault();
	}
	return b(() => {
		typeof document < "u" && document.addEventListener("keydown", s);
	}), y(() => {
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
			ev()[0]?.focus();
		},
		layerDepth: () => ie.depth(),
		clearLayerFocus: () => ie.clear(),
		registry: $
	};
}
var nv = /^[A-Za-z][A-Za-z0-9_-]*$/;
function rv(e) {
	let t = e.tagName.toLowerCase(), n = e.parentElement;
	if (!n) return t;
	let r = 0, i = 0;
	for (let t of n.children) t.tagName === e.tagName && (r += 1, t === e && (i = r));
	return r > 1 ? `${t}:nth-of-type(${i})` : t;
}
function iv() {
	if (typeof document > "u") return null;
	let e = document.activeElement;
	if (!(e instanceof HTMLElement) || e === document.body || e === document.documentElement) return null;
	if (e.id && nv.test(e.id)) return `#${e.id}`;
	let t = [], n = e;
	for (; n && n !== document.body;) {
		if (t.unshift(rv(n)), n.id && nv.test(n.id)) return "#" + n.id + (t.length > 1 ? " > " + t.slice(1).join(" > ") : "");
		n = n.parentElement;
	}
	return t.length > 0 ? t.join(" > ") : null;
}
function av(e) {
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
var ov = /Macintosh|Mac OS X|iPhone|iPad|iPod/;
function sv(e) {
	return function(e) {
		let t = e ?? (typeof navigator < "u" ? navigator.userAgent : "");
		return ov.test(t);
	}(e) ? "⌘K" : "Ctrl+K";
}
// src/app/PhlixApp.vue?vue&type=script&setup=true&lang.ts
var cv = ["src", "alt"], lv = { class: "brand-wordmark" }, uv = {
	key: 1,
	class: "brand-tagline"
}, dv = ["aria-expanded"], fv = /*#__PURE__*/ J(/* @__PURE__ */ p({
	__name: "PhlixApp",
	setup(t) {
		h1();
		let n = os(), r = V(), a = ne(), { t: p } = G(), m = Q(), g = es(), v = i(() => a.meta?.fullBleed === !0 && g.theaterActive);
		if (g1(), typeof window < "u") {
			let e = () => {
				m.warning(p("auth.sessionExpired"));
				let e = r.currentRoute.value;
				e.name !== "login" && r.hasRoute("login") && r.replace({
					name: "login",
					query: { redirect: e.fullPath }
				});
			};
			window.addEventListener("phlix:auth-expired", e), x(() => window.removeEventListener("phlix:auth-expired", e));
		}
		let y = f(() => import("./CommandPalette-CESwrImo.js")), b = T(!1);
		N(() => n.open, (e) => {
			e && (b.value = !0);
		});
		function w(e) {
			r.push({
				name: "player",
				params: { id: e }
			});
		}
		let D = h("phlixConfig", null);
		if (D?.spatialNav) {
			let e = D.spatialNav;
			tv({
				enabled: () => A(e.enabled ?? !0),
				keymap: e.keymap,
				onEdge: e.onEdge
			});
		}
		r0(e0({
			imageOrigin: D?.imageOrigin ?? null,
			apiBase: D?.apiBase ?? null,
			documentOrigin: typeof window < "u" ? window.location.origin : null
		}));
		let M = X(), P = sn(), I = i(() => fm(D));
		N(() => M.isLoggedIn && I.value, (e) => {
			e && P.load();
		}, { immediate: !0 });
		let ee = D?.features?.resumeSync ?? D?.app !== "hub", { syncResume: R } = ms();
		N(() => M.isLoggedIn, (e) => {
			e && ee && R();
		}, { immediate: !0 }), C("resumeReporter", c0());
		let z = i(() => D?.branding ?? {}), B = i(() => z.value.wordmark ?? "Phlix"), H = ds();
		function W(e) {
			if (!H.loaded) return !1;
			let t = Array.isArray(e) ? e : [e];
			return H.items.some((e) => t.includes(e.type));
		}
		function re(e) {
			return (!e.requiresAdmin || M.isAdmin) && (!e.requiresLibraryType || W(e.requiresLibraryType));
		}
		let ie = i(() => (D?.menu ?? []).filter((e) => re(e)));
		function ae(e) {
			return (e.children ?? []).filter((e) => re(e));
		}
		function oe(e) {
			if (e.to) {
				r.push(e.to);
				return;
			}
			let t = e.href ? rc(e.href) : void 0;
			t && (e.target === "_blank" ? window.open(t, "_blank", "noopener,noreferrer") : window.location.assign(t));
		}
		let se = i(() => {
			var e = D;
			return e?.home ?? pm(e);
		}), K = i(() => pm(D)), J = i(() => (D?.menu ?? []).some((e) => e.libraryLinks || e.requiresLibraryType || (e.children ?? []).some((e) => e.requiresLibraryType))), ce = pa();
		return N(() => M.isLoggedIn && J.value ? ce.value : null, (e) => {
			e !== null && H.load(e);
		}, { immediate: !0 }), (t, r) => (S(), o(lm, { class: _({ "shell--flush": v.value }) }, {
			logo: F(() => [d(j(L), {
				to: se.value,
				class: "brand"
			}, {
				default: F(() => [
					z.value.logoSrc ? (S(), c("img", {
						key: 0,
						src: z.value.logoSrc,
						alt: z.value.logoAlt ?? B.value,
						class: "brand-logo"
					}, null, 8, cv)) : s("", !0),
					l("span", lv, [u(k(B.value), 1), r[1] ||= l("span", { class: "brand-dot" }, ".", -1)]),
					z.value.tagline ? (S(), c("span", uv, k(z.value.tagline), 1)) : s("", !0)
				]),
				_: 1
			}, 8, ["to"])]),
			nav: F(() => [ie.value.length ? (S(!0), c(e, { key: 0 }, E(ie.value, (t) => (S(), c(e, { key: t.id }, [ae(t).length ? (S(), o(ui, {
				key: 0,
				items: function(e) {
					return ae(e).map((e) => ({
						key: e.id,
						label: e.label,
						disabled: !(e.to || e.href && rc(e.href)),
						onClick: () => oe(e)
					}));
				}(t)
			}, {
				default: F(({ open: e }) => [l("button", {
					type: "button",
					class: _(["nav-link nav-link--group", { "nav-link--group-open": e }]),
					"aria-haspopup": "menu",
					"aria-expanded": e ? "true" : "false"
				}, [t.icon ? (S(), o(q, {
					key: 0,
					name: t.icon,
					class: "nav-link-icon"
				}, null, 8, ["name"])) : s("", !0), u(" " + k(t.label), 1)], 10, dv)]),
				_: 2
			}, 1032, ["items"])) : function(e) {
				return !!e.children?.length;
			}(t) ? s("", !0) : (S(), c(e, { key: 1 }, [(S(), o(O(t.href ? "a" : j(L)), {
				to: t.href ? void 0 : t.to,
				href: t.href ? j(rc)(t.href) : void 0,
				target: t.href ? t.target : void 0,
				rel: t.href && t.target === "_blank" ? "noopener noreferrer" : void 0,
				class: "nav-link"
			}, {
				default: F(() => [t.icon ? (S(), o(q, {
					key: 0,
					name: t.icon,
					class: "nav-link-icon"
				}, null, 8, ["name"])) : s("", !0), u(" " + k(t.label), 1)]),
				_: 2
			}, 1032, [
				"to",
				"href",
				"target",
				"rel"
			])), (S(!0), c(e, null, E(t.libraryLinks ? j(H).items : [], (e) => (S(), o(j(L), {
				key: `${t.id}-${e.id}`,
				to: {
					name: "library",
					params: { id: e.id }
				},
				class: "nav-link nav-link--sub"
			}, {
				default: F(() => [u(k(e.name), 1)]),
				_: 2
			}, 1032, ["to"]))), 128))], 64))], 64))), 128)) : (S(), c(e, { key: 1 }, [
				d(j(L), {
					to: se.value,
					class: "nav-link"
				}, {
					default: F(() => [u(k(j(p)("shell.browse")), 1)]),
					_: 1
				}, 8, ["to"]),
				d(j(L), {
					to: `${K.value}/recommendations`,
					class: "nav-link"
				}, {
					default: F(() => [u(k(j(p)("shell.recommendations")), 1)]),
					_: 1
				}, 8, ["to"]),
				d(j(L), {
					to: `${K.value}/explore`,
					class: "nav-link"
				}, {
					default: F(() => [u(k(j(p)("shell.explore")), 1)]),
					_: 1
				}, 8, ["to"]),
				d(j(L), {
					to: `${K.value}/syncplay`,
					class: "nav-link"
				}, {
					default: F(() => [u(k(j(p)("syncplay.syncPlay")), 1)]),
					_: 1
				}, 8, ["to"]),
				d(j(L), {
					to: `${K.value}/music`,
					class: "nav-link"
				}, {
					default: F(() => [u(k(j(p)("music.nav")), 1)]),
					_: 1
				}, 8, ["to"]),
				d(j(L), {
					to: `${K.value}/playlists`,
					class: "nav-link"
				}, {
					default: F(() => [u(k(j(p)("shell.playlists")), 1)]),
					_: 1
				}, 8, ["to"]),
				d(j(L), {
					to: `${K.value}/settings`,
					class: "nav-link"
				}, {
					default: F(() => [u(k(j(p)("shell.settings")), 1)]),
					_: 1
				}, 8, ["to"])
			], 64))]),
			actions: F(() => [
				d(U, {
					name: "search",
					label: j(p)("shell.openCommandPalette", { chord: j(sv)() }),
					variant: "ghost",
					onClick: r[0] ||= (e) => j(n).openPalette()
				}, null, 8, ["label"]),
				d(dm),
				j(M).isAdmin ? (S(), o(ns, { key: 0 })) : s("", !0),
				d(oh)
			]),
			default: F(() => [
				d(j(te)),
				j(P).gateOpen || j(P).arming && !j(P).loaded ? (S(), o(ug, { key: 0 })) : s("", !0),
				b.value ? (S(), o(j(y), { key: 1 })) : s("", !0),
				j(M).isLoggedIn ? (S(), o(r_, {
					key: 2,
					onExpand: w
				})) : s("", !0),
				d(d_)
			]),
			_: 1
		}, 8, ["class"]));
	}
}), [["__scopeId", "data-v-2d89d3e3"]]), pv = { class: "phlix-not-found" }, mv = /*#__PURE__*/ J(/* @__PURE__ */ p({
	__name: "NotFoundPage",
	setup(e) {
		let { t } = G(), n = V();
		function r() {
			n.hasRoute("browse") ? n.replace({ name: "browse" }) : n.replace("/");
		}
		return (e, n) => (S(), c("div", pv, [d(ic, {
			icon: "search",
			title: j(t)("notFound.title"),
			description: j(t)("notFound.description")
		}, {
			actions: F(() => [d(Z, {
				variant: "solid",
				size: "sm",
				onClick: r
			}, {
				default: F(() => [u(k(j(t)("notFound.goHome")), 1)]),
				_: 1
			})]),
			_: 1
		}, 8, ["title", "description"])]));
	}
}), [["__scopeId", "data-v-c6233715"]]), hv = "1.1.1", gv = null, _v = [
	"login",
	"signup",
	"connect"
], ey = /dynamically imported module|importing a module script failed|preload css|loading chunk|chunkloaderror/i;
function ty(e, t, n = !1, r = { name: "browse" }) {
	let i = typeof e.name == "string" ? e.name : "";
	return _v.includes(i) || e.meta?.public === !0 ? !0 : t ? e.meta?.requiresAdmin === !0 && !n ? r : !0 : {
		name: "login",
		query: e.fullPath ? { redirect: e.fullPath } : {}
	};
}
var ny = "mcp-tokens", ry = "mcp-tokens", iy = "/app", ay = "/player/:id";
function oy(e = iy, t) {
	return {
		id: ny,
		label: Y(t)("nav.mcpTokens"),
		icon: "key",
		to: `${e}/${ry}`
	};
}
var sy = "library", cy = "music", ly = "music";
function uy(e, t, n = !0) {
	return e.name === cy || e.name !== sy || !n || t !== ly ? null : { name: cy };
}
function dy(e, t) {
	var n;
	let r = e.meta?.title;
	if (typeof r == "string" && r) return t(r);
	let i = (n = typeof e.name == "string" ? e.name : "") ? gv?.(n) ?? null : null;
	return i ? t("shell.navAdminGroup", { label: i }) : null;
}
function fy(e, t) {
	if (e !== "hub" || t === null || t === "") return "";
	let n;
	try {
		n = new URL(t);
	} catch {
		return console.warn(`[phlix-ui] mediaDirectBaseFor: rejected currentServerUrl (${t}) — not an absolute URL (phlix-ui-shell-044); media falls back to the relay/api base.`), "";
	}
	return n.protocol !== "https:" && n.protocol !== "http:" ? (console.warn(`[phlix-ui] mediaDirectBaseFor: rejected currentServerUrl (${t}) — scheme ${n.protocol} is not https:/http: (phlix-ui-shell-044); media falls back to the relay/api base.`), "") : t.replace(/\/+$/, "");
}
function py(e) {
	let t = e.routerBase ?? "/app", n = [
		{
			path: t === "" ? "/" : t,
			name: "browse",
			meta: { title: "shell.browse" },
			component: () => import("./BrowsePage-CH1b05nc.js")
		},
		{
			path: `${t}/media/:id`,
			name: "media",
			component: () => import("./MediaDetailPage-CWZz6Gk2.js")
		},
		{
			path: `${t}/media/:id/season/:season`,
			name: "season",
			component: () => import("./SeasonPage-CIsANkuy.js")
		},
		{
			path: `${t}/library/:id`,
			name: "library",
			component: () => import("./LibraryPage-C2P36HCk.js")
		},
		{
			path: `${t}${ay}`,
			name: "player",
			meta: { fullBleed: !0 },
			component: () => import("./PlayerPage-2n2Rgmg6.js")
		},
		{
			path: `${t}/login`,
			name: "login",
			meta: { title: "auth.loginTitle" },
			component: () => import("./LoginPage-CHYCzoYb.js")
		},
		{
			path: `${t}/signup`,
			name: "signup",
			meta: { title: "auth.signupTitle" },
			component: () => import("./SignupPage-DSnDhf06.js")
		},
		{
			path: `${t}/connect`,
			name: "connect",
			meta: { title: "connect.title" },
			component: () => import("./ConnectPage-BmN6qvQ5.js")
		},
		{
			path: `${t}/settings`,
			name: "settings",
			meta: { title: "settings.title" },
			component: () => import("./SettingsPage-i2XmucUV.js")
		},
		{
			path: `${t}/explore`,
			name: "explore",
			meta: { title: "explore.title" },
			component: () => import("./ExplorePage-Lxuv9KfQ.js")
		},
		{
			path: `${t}/recommendations`,
			name: "recommendations",
			meta: { title: "recommendations.title" },
			component: () => import("./RecommendationsPage-BwBAxxC3.js")
		},
		{
			path: `${t}/history`,
			name: "history",
			meta: { title: "history.title" },
			component: () => import("./WatchHistoryPage-Dq6BtHwX.js")
		},
		{
			path: `${t}/syncplay`,
			name: "syncplay",
			meta: { title: "syncplay.syncPlay" },
			component: () => import("./SyncPlayPage-DO6PQXcl.js")
		},
		{
			path: `${t}/music`,
			name: "music",
			meta: { title: "music.title" },
			component: () => import("./MusicLibraryPage-CH7cTikc.js")
		},
		{
			path: `${t}/parental`,
			name: "parental",
			meta: { title: "parental.title" },
			component: () => import("./ParentalControlsPage-D03Fox_j.js")
		},
		{
			path: `${t}/profiles`,
			name: "profiles",
			meta: { title: "profiles.manageTitle" },
			component: () => import("./ProfilesPage-CSaNr1VX.js")
		},
		{
			path: `${t}/playlists`,
			name: "playlists",
			component: () => import("./PlaylistsPage-5hYvkuAM.js")
		},
		{
			path: `${t}/playlists/:id`,
			name: "playlist",
			component: () => import("./PlaylistDetailPage-B8Knpwzl.js")
		}
	];
	return e.app === "hub" && n.push({
		path: `${t}/${ry}`,
		name: ny,
		meta: { title: "mcpTokens.title" },
		component: () => import("./McpTokensPage-weWdRWOc.js")
	}), e.extraRoutes && n.push(...e.extraRoutes), n.push({
		path: `${t}/:pathMatch(.*)*`,
		name: "catchall",
		component: mv
	}), n;
}
function my(e) {
	typeof window < "u" && (window.__PHLIX_UI_VERSION__ = hv);
	let t = typeof window < "u" ? window.__PHLIX__ : void 0, n = {
		...typeof window < "u" && window.__PHLIX__ ? window.__PHLIX__ : {
			app: "server",
			apiBase: "",
			routerBase: iy,
			menu: [],
			extraRoutes: [],
			features: {},
			deviceHeaders: {}
		},
		...e,
		wsUrl: t?.wsUrl ?? e?.wsUrl,
		wsPath: t?.wsPath ?? e?.wsPath
	};
	typeof window < "u" && (window.__PHLIX__ = {
		...window.__PHLIX__ ?? {},
		...n
	}), dr(n.deviceHeaders ?? {}), ti(n.tokenStore ?? null), m1(n.defaultTheme, n.defaultTv);
	let r = typeof document < "u" && document.documentElement.getAttribute("data-tv") === "true";
	r && n.spatialNav === void 0 && (n.spatialNav = {});
	let o = /* @__PURE__ */ new Map();
	tl(n.branding?.wordmark), oe(n.locale);
	let s = Y(n.messages), c = ee();
	if (!_t()) {
		let e = dt(c);
		n.defaultTheme && (e.theme = n.defaultTheme), n.defaultTv !== void 0 && (e.tv = n.defaultTv);
	}
	let l = R({
		history: z(),
		routes: py(n),
		scrollBehavior(e, t, n) {
			if (r && n !== null) {
				let t = o.get(e.fullPath);
				t !== void 0 && av(t);
			}
			return n ?? { top: 0 };
		}
	}), u = n.home ? { path: n.home } : { name: "browse" }, d = dc(c);
	if (d.configure(n.onConnectionChange ?? null), n.hubRelay) try {
		aa(n.hubRelay);
	} catch (e) {
		console.warn("[phlix-ui] hub relay bootstrap failed — continuing without the relay.", e);
	}
	let f = () => d.apiBase || n.apiBase, p = oc(c), m = i(() => function(e, t, n) {
		return e === "hub" && n ? `${t}/api/v1/servers/${n}/proxy` : t;
	}(n.app, f(), p.currentServerId)), h = i(() => fy(n.app, p.currentServerUrl));
	function g(e) {
		if (e.name !== sy) return !0;
		let t = e.params.id, n = Array.isArray(t) ? t[0] : t;
		if (!n) return !0;
		let r = ds(c);
		return r.loaded ? uy(e, r.byId(n)?.type, l.hasRoute(cy)) ?? !0 : (r.load(m.value).catch(() => void 0), !0);
	}
	l.beforeEach(async (e, t) => {
		if (r && t.matched.length > 0) {
			let e = iv();
			if (e !== null) {
				if (!o.has(t.fullPath) && o.size >= 50) {
					let e = o.keys().next().value;
					e !== void 0 && o.delete(e);
				}
				o.set(t.fullPath, e);
			}
		}
		let i = function(e, t, n) {
			return !t || n ? null : e.name === "connect" || {
				name: "connect",
				query: e.fullPath ? { redirect: e.fullPath } : {}
			};
		}(e, n.requireConnection === !0, f() !== "");
		if (i !== null) return i;
		let a = X(c), s;
		return e.meta?.requiresAdmin === !0 ? (await a.init(), s = ty(e, a.isLoggedIn, a.isAdmin, u)) : a.isLoggedIn === !0 ? (a.init(), s = ty(e, !0, !1, u)) : (await a.init(), s = ty(e, a.isLoggedIn, a.isAdmin, u)), s === !0 ? g(e) : s;
	}), l.afterEach((e) => {
		nl(dy(e, s));
	});
	let _ = !1, v = !1;
	l.onError((e) => {
		(typeof e == "string" ? ey.test(e) : e instanceof Error && ey.test(e.message)) && (_ || (_ = !0, console.warn("[phlix-ui] Route chunk failed to load — a reload fetches the current version.", e)), typeof window > "u" || v || (v = !0, Q(c).show({
			message: s("shell.chunkLoadFailed"),
			tone: "warning",
			duration: 0,
			action: {
				label: s("shell.reload"),
				onClick: () => window.location.reload()
			}
		})));
	});
	let y = a(fv);
	y.provide("apiBase", i(() => f())), y.provide("mediaApiBase", m), y.provide("mediaDirectBase", h), y.provide("loginPath", i(() => `${n.routerBase ?? "/app"}/login`)), y.provide(cs, n.commands ?? []), y.provide("phlixConfig", n), y.use(c), y.provide("auth", X(c)), y.use(l), ec(y), _s(!!n.spatialNav);
	let b = n.hubRelay;
	if (b) {
		let e = X(c), t = N(() => e.accessToken, (e) => {
			if (e === null) ra();
			else if (gi() === null) try {
				aa(b);
			} catch (e) {
				console.warn("[phlix-ui] hub relay re-open failed — continuing without the relay.", e);
			}
		}), n = y.unmount;
		y.unmount = () => {
			t(), ra(), n();
		};
	}
	return y;
}
// src/components/ui/Reveal.vue
var hy = /*#__PURE__*/ J(/* @__PURE__ */ p({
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
		let t = e, n = T(null), r = T(!1), i = T(!1), a = null, s = typeof window < "u" && typeof window.matchMedia == "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		return b(() => {
			s ? r.value = !0 : t.whenVisible && typeof IntersectionObserver < "u" ? (a = new IntersectionObserver((e) => {
				e.some((e) => e.isIntersecting) && (r.value = !0, a?.disconnect(), a = null);
			}, { threshold: .1 }), n.value && a.observe(n.value)) : requestAnimationFrame(() => requestAnimationFrame(() => r.value = !0));
		}), y(() => {
			a?.disconnect(), a = null;
		}), (t, a) => (S(), o(O(e.tag), {
			ref_key: "el",
			ref: n,
			class: _(["phlix-reveal", {
				"is-revealed": r.value,
				"is-settled": i.value
			}]),
			style: v({
				"--reveal-delay": `${e.delay}ms`,
				"--reveal-y": `${e.y}px`
			}),
			onTransitionend: a[0] ||= (e) => i.value = !0
		}, {
			default: F(() => [D(t.$slots, "default", {}, void 0, !0)]),
			_: 3
		}, 40, ["class", "style"]));
	}
}), [["__scopeId", "data-v-9ef4ad05"]]), gy = /*#__PURE__*/ J(/* @__PURE__ */ p({
	__name: "PageTransition",
	props: { mode: { default: "fade" } },
	setup(e) {
		return (t, r) => (S(), o(n, {
			name: `phlix-page-${e.mode}`,
			mode: "out-in"
		}, {
			default: F(() => [D(t.$slots, "default", {}, void 0, !0)]),
			_: 3
		}, 8, ["name"]));
	}
}), [["__scopeId", "data-v-06639673"]]), _y = { class: "phlix-help-popover" }, e2 = [
	"aria-expanded",
	"aria-controls",
	"aria-label"
], t2 = { class: "phlix-help-popover__header" }, n2 = { class: "phlix-help-popover__title" }, r2 = { class: "phlix-help-popover__body" }, i2 = /*#__PURE__*/ J(/* @__PURE__ */ p({
	__name: "HelpPopover",
	props: {
		helpText: {},
		helpLinks: { default: void 0 },
		title: { default: void 0 },
		fieldLabel: { default: void 0 }
	},
	setup(e) {
		let { t: r } = G(), a = e, u = `phlix-help-popover-${M()}`, f = i(() => a.fieldLabel ? r("common.helpFor", { field: a.fieldLabel }) : r("common.help")), p = T(!1), m = T(null), h = T(null), { style: _, updatePosition: b } = dp(m, h, {
			gap: 6,
			fallbackWidth: 320,
			fallbackHeight: 200
		}, p);
		function x() {
			p.value = !1, m.value?.focus();
		}
		function C() {
			p.value ? x() : p.value || (p.value = !0, g(() => {
				b(), h.value?.querySelector("button,[contenteditable]")?.focus?.();
			}));
		}
		function w(e) {
			p.value && m.value && h.value && !m.value.contains(e.target) && !h.value.contains(e.target) && x();
		}
		return N(p, (e) => {
			e ? document.addEventListener("pointerdown", w, !0) : document.removeEventListener("pointerdown", w, !0);
		}), y(() => {
			document.removeEventListener("pointerdown", w, !0);
		}), W(h, p, {
			lockScroll: !1,
			onEscape: () => (x(), !0)
		}), (i, a) => (S(), c("span", _y, [l("button", {
			ref_key: "triggerEl",
			ref: m,
			type: "button",
			class: "phlix-help-popover__trigger",
			"aria-expanded": p.value,
			"aria-controls": p.value ? u : void 0,
			"aria-label": f.value,
			onClick: C
		}, [d(q, {
			name: "info",
			size: .9
		}), a[0] ||= l("span", { class: "phlix-help-popover__badge" }, "?", -1)], 8, e2), (S(), o(t, { to: "body" }, [d(n, { name: "phlix-help-popover" }, {
			default: F(() => [p.value ? (S(), c("div", {
				key: 0,
				id: u,
				ref_key: "panelEl",
				ref: h,
				class: "phlix-help-popover__panel",
				style: v(j(_)),
				role: "dialog",
				"aria-modal": "false"
			}, [l("header", t2, [l("span", n2, k(e.title ?? "Help"), 1), d(U, {
				name: "x",
				label: j(r)("common.close"),
				size: "sm",
				class: "phlix-help-popover__close",
				onClick: x
			}, null, 8, ["label"])]), l("div", r2, [d(up, {
				text: e.helpText,
				links: e.helpLinks
			}, null, 8, ["text", "links"])])], 4)) : s("", !0)]),
			_: 1
		})]))]));
	}
}), [["__scopeId", "data-v-d59d1e14"]]), a2 = ["aria-label", "role"], o2 = {
	key: 1,
	class: "rating-badge__no-rating"
}, s2 = /*#__PURE__*/ J(/* @__PURE__ */ p({
	__name: "RatingBadge",
	props: {
		rating: {},
		maxStars: { default: 5 },
		size: { default: "md" }
	},
	setup(t) {
		let { t: n } = G(), r = t, a = i(() => r.rating === null ? 0 : Math.round(r.rating / 10 * r.maxStars)), s = i(() => r.rating !== null), l = i(() => `rating-badge--${r.size}`), u = i(() => r.rating === null ? n("rating.none") : n("rating.outOfTen", { score: r.rating.toFixed(1) }));
		return (r, i) => (S(), c("div", {
			class: _(["rating-badge", [l.value, { "is-unrated": !s.value }]]),
			"aria-label": u.value,
			role: s.value ? "img" : void 0
		}, [s.value ? (S(!0), c(e, { key: 0 }, E(t.maxStars, (e) => (S(), o(q, {
			key: e,
			name: "star",
			class: _(["rating-badge__star", { "is-filled": e <= a.value }])
		}, null, 8, ["class"]))), 128)) : (S(), c("span", o2, k(j(n)("rating.none")), 1))], 10, a2));
	}
}), [["__scopeId", "data-v-c160b8ff"]]), c2 = { class: "user-rating-picker__signin" }, l2 = [
	"disabled",
	"aria-label",
	"onMouseenter",
	"onClick"
], u2 = /*#__PURE__*/ J(/* @__PURE__ */ p({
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
	setup(t, { emit: n }) {
		let { t: r } = G(), a = t, u = n, f = X(), p = Q(), m = T(null), h = T(!1), g = pa();
		function v() {
			return new ii({ baseUrl: g.value });
		}
		let y = i(() => !h.value || m.value === null ? a.modelValue : m.value / a.size * 10), b = i(() => y.value === null ? 0 : Math.round(y.value / 10 * a.size)), x = i(() => f.isLoggedIn), C = T(!1);
		function w() {
			h.value = !1, m.value = null;
		}
		async function D(e) {
			if (a.readonly || !x.value || C.value) return;
			let t = Math.round(e / a.size * 10 * 10) / 10;
			C.value = !0;
			try {
				await v().post(`/api/v1/media/${encodeURIComponent(a.mediaId)}/ratings`, {
					source: "user",
					type: "user",
					score: t
				}), u("update:modelValue", t), p.success(r("rating.saved"));
			} catch {
				p.error(r("itemActions.ratingSaveError"));
			} finally {
				C.value = !1, h.value = !1, m.value = null;
			}
		}
		return (n, i) => (S(), c("div", {
			class: _(["user-rating-picker", { "is-readonly": t.readonly }]),
			onMouseleave: w
		}, [x.value ? (S(), c(e, { key: 1 }, [(S(!0), c(e, null, E(t.size, (e) => (S(), c("button", {
			key: e,
			type: "button",
			class: _(["user-rating-picker__star", {
				"is-filled": e <= b.value,
				"is-hovered": h.value && e <= m.value
			}]),
			disabled: t.readonly || C.value,
			"aria-label": j(r)("rating.rateStar", {
				star: e,
				max: t.size
			}),
			onMouseenter: (t) => function(e) {
				!a.readonly && x.value && (h.value = !0, m.value = e);
			}(e),
			onClick: (t) => D(e)
		}, [d(q, { name: "star" })], 42, l2))), 128)), C.value ? (S(), o(q, {
			key: 0,
			name: "spinner",
			class: "user-rating-picker__spinner"
		})) : s("", !0)], 64)) : (S(), c(e, { key: 0 }, [d(q, {
			name: "lock",
			class: "user-rating-picker__lock"
		}), l("span", c2, k(j(r)("rating.signInToRate")), 1)], 64))], 34));
	}
}), [["__scopeId", "data-v-3b89fc61"]]), d2 = {
	name: "admin-dashboard",
	path: "dashboard",
	label: "nav.dashboard",
	icon: "speed",
	component: () => import("./DashboardPage-CQBN3bqQ.js")
}, f2 = {
	name: "admin-users",
	path: "users",
	label: "nav.users",
	icon: "user",
	component: () => import("./UsersPage-sBsk6Xti.js")
}, p2 = {
	name: "admin-logs",
	path: "logs",
	label: "nav.logs",
	icon: "list",
	component: () => import("./LogsPage-l-uJQn__.js")
}, m2 = {
	name: "admin-webhooks",
	path: "webhooks",
	label: "nav.webhooks",
	icon: "settings",
	component: () => import("./WebhooksPage-t4fZOUtD.js")
}, h2 = {
	name: "admin-webhook-logs",
	path: "webhook-logs",
	label: "nav.webhookLogs",
	icon: "list",
	component: () => import("./WebhookLogsPage-CxJJvdJP.js")
}, g2 = {
	name: "admin-services",
	path: "services",
	label: "nav.services",
	icon: "star",
	component: () => import("./ServicesPage-BujY1btW.js")
}, _2 = {
	name: "admin-integrations",
	path: "integrations",
	label: "nav.integrations",
	icon: "settings",
	component: () => import("./IntegrationsPage-BvrJaMh8.js")
}, e4 = {
	name: "admin-backup",
	path: "backup",
	label: "nav.backup",
	icon: "bookmark",
	component: () => import("./BackupPage-BsYlIKNm.js")
}, t4 = {
	name: "admin-cast",
	path: "cast-devices",
	label: "nav.castDevices",
	icon: "cast",
	component: () => import("./CastDevicesPage-BjaV5A_C.js")
}, n4 = {
	name: "admin-dlna",
	path: "dlna",
	label: "nav.dlnaServer",
	icon: "monitor",
	component: () => import("./DlnaServerPage-BqFoL0sC.js")
}, r4 = {
	name: "admin-remote-access",
	path: "remote-access",
	label: "nav.remoteAccess",
	icon: "expand",
	component: () => import("./RemoteAccessPage-CxtnAwfB.js")
}, i4 = {
	name: "admin-livetv",
	path: "livetv",
	label: "nav.liveTv",
	icon: "tv",
	component: () => import("./LiveTvPage-N9JNkq3P.js")
}, a4 = {
	name: "admin-collections",
	path: "collections",
	label: "nav.collections",
	icon: "list",
	component: () => import("./CollectionsPage-rwT1zfBS.js")
}, o4 = {
	name: "admin-history",
	path: "history",
	label: "nav.watchHistory",
	icon: "film",
	component: () => import("./HistoryPage-DkoBdB9O.js")
}, s4 = {
	name: "admin-syncplay",
	path: "syncplay",
	label: "nav.syncPlay",
	icon: "play",
	component: () => import("./SyncPlayPage-C9c0Srpb.js")
}, c4 = {
	name: "admin-libraries",
	path: "libraries",
	label: "nav.libraries",
	icon: "image",
	component: () => import("./LibrariesPage-BYbHQwQV.js")
}, l4 = {
	name: "admin-duplicates",
	path: "duplicates",
	label: "nav.duplicates",
	icon: "filter",
	component: () => import("./DuplicatesPage-2suxC_5o.js")
}, u4 = {
	name: "admin-plugins",
	path: "plugins",
	label: "nav.plugins",
	icon: "settings",
	component: () => import("./PluginsPage-BfJHsTtz.js")
}, d4 = {
	name: "admin-tasks",
	path: "tasks",
	label: "nav.tasks",
	icon: "refresh",
	component: () => import("./TasksPage-CIHshL0O.js")
}, f4 = {
	name: "admin-transcoding",
	path: "transcoding",
	label: "nav.transcoding",
	icon: "play",
	component: () => import("./TranscodingSettingsPage-U9PhbaSH.js")
}, p4 = {
	name: "admin-settings",
	path: "settings",
	label: "nav.settings",
	icon: "settings",
	component: () => import("./SettingsPage-CI4LFQuE.js")
}, m4 = {
	name: "admin-hub-dashboard",
	path: "dashboard",
	label: "nav.dashboard",
	icon: "speed",
	component: () => import("./HubDashboardPage-BiCLIeoT.js")
}, h4 = {
	name: "admin-metrics",
	path: "metrics",
	label: "nav.serverTraffic",
	icon: "speed",
	component: () => import("./MetricsPage-A6rkH6aK.js").then((e) => e.t)
}, g4 = {
	name: "admin-audit-logs",
	path: "audit-logs",
	label: "nav.auditLogs",
	icon: "eye",
	component: () => import("./AuditLogsPage-D41f80Wn.js")
}, _4 = {
	name: "admin-requests",
	path: "requests",
	label: "nav.requestQueue",
	icon: "list",
	component: () => import("./RequestsPage-CTr96Wo0.js")
}, e3 = [
	d2,
	h4,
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
	s4,
	c4,
	l4,
	u4,
	f4,
	d4,
	p4,
	m4,
	g4,
	_4
], t3 = null, n3 = null;
function r3(e, t) {
	return (t ? Y(t) : n3 ??= Y())(e);
}
function i3(e, t) {
	if (!e) return null;
	t3 ??= Object.fromEntries(e3.map((e) => [e.name, e.label]));
	let n = t3[e];
	return n === void 0 ? null : r3(n, t);
}
var a3 = [
	f2,
	p2,
	p4
], o3 = [
	d2,
	h4,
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
	f4,
	d4
], s3 = [
	m4,
	h4,
	g4,
	_4
], c3 = [
	d2,
	h4,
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
	s4,
	c4,
	l4,
	u4,
	f4,
	d4,
	p4
], l3 = [
	m4,
	h4,
	...a3,
	g4,
	_4
];
function u3(e = "/app", t = c3, n) {
	(function(e) {
		gv = e;
	})((e) => i3(e, n));
	let r = `${e}/admin`, i = t.map((e) => ({
		...e,
		label: r3(e.label, n)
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
		component: () => import("./AdminLayout-BB5lIpZH.js"),
		props: {
			base: e,
			pages: i
		},
		children: a
	}];
}
function d3(e = "/app", t) {
	return u3(e, c3, t);
}
function f3(e = "/app", t) {
	return u3(e, l3, t);
}
function p3(e = "/app", t = c3, n) {
	let r = `${e}/admin`;
	return [{
		id: "admin",
		label: r3("nav.admin", n),
		icon: "settings",
		children: t.map((e) => ({
			id: e.name,
			label: r3(e.label, n),
			icon: e.icon,
			to: `${r}/${e.path}`
		}))
	}];
}
// src/components/ProfileImageSettings.vue?vue&type=script&setup=true&lang.ts
var m3 = { class: "pis" }, h3 = { class: "pis__group" }, g3 = { class: "pis__avatar-wrap" }, _3 = { class: "pis__avatar" }, e6 = ["src"], t6 = {
	key: 1,
	class: "pis__avatar-initials",
	"aria-hidden": "true"
}, n6 = {
	key: 0,
	class: "pis__pending"
}, r6 = { class: "pis__pending-name" }, i6 = { class: "pis__pending-size" }, a6 = { class: "pis__actions" }, o6 = 5242880, s6 = /*#__PURE__*/ J(/* @__PURE__ */ p({
	__name: "ProfileImageSettings",
	setup(e) {
		let { imgSrc: t } = fn(), n = [
			"image/png",
			"image/jpeg",
			"image/webp"
		], r = X(), a = Q(), o = h("phlixConfig", null), { t: f } = G(), p = T(null), m = T(null), g = T(null), _ = T(!1), v = T(!1);
		function b() {
			g.value &&= (URL.revokeObjectURL(g.value), null);
		}
		y(b);
		function x(e) {
			let t = e.currentTarget.files?.[0] ?? null;
			t && (n.includes(t.type) ? t.size > o6 ? (a.error(f("profiles.avatarTooLarge")), C()) : (b(), m.value = t, g.value = URL.createObjectURL(t)) : (a.error(f("profiles.avatarInvalidType")), C()));
		}
		function C() {
			p.value && (p.value.value = ""), m.value = null;
		}
		function w() {
			b(), m.value = null, C();
		}
		let E = i(() => g.value ? g.value : r.user?.avatar_url ? r.user.avatar_url : null), D = i(() => {
			let e = (r.user?.name ?? r.user?.username ?? "").trim().split(/\s+/).filter(Boolean);
			return e.length === 0 ? "?" : e.length === 1 ? e[0].slice(0, 2).toUpperCase() : (e[0][0] + e[e.length - 1][0]).toUpperCase();
		}), O = i(() => r.user?.avatar_url != null);
		async function A() {
			if (m.value && !_.value) {
				_.value = !0;
				try {
					await r.uploadAvatar(m.value), a.success(f("profiles.avatarUpdated")), m.value = null;
				} catch (e) {
					a.error(ep(e, f("profiles.avatarUploadFailed"), o?.locale));
				} finally {
					_.value = !1;
				}
			}
		}
		async function M() {
			if (!v.value) {
				v.value = !0;
				try {
					await r.deleteAvatar(), a.success(f("profiles.avatarRemoved")), w();
				} catch (e) {
					a.error(ep(e, f("profiles.avatarRemoveFailed"), o?.locale));
				} finally {
					v.value = !1;
				}
			}
		}
		let N = i(() => _.value || v.value);
		return (e, n) => (S(), c("div", m3, [l("section", h3, [
			n[2] ||= l("h3", { class: "pis__title" }, "Profile Image", -1),
			l("div", g3, [l("div", _3, [E.value ? (S(), c("img", {
				key: 0,
				src: j(t)(E.value),
				alt: "Your profile image",
				class: "pis__avatar-img"
			}, null, 8, e6)) : (S(), c("span", t6, k(D.value), 1))]), m.value ? (S(), c("div", n6, [l("p", r6, k(m.value.name), 1), l("p", i6, k((m.value.size / 1024).toFixed(1)) + " KB", 1)])) : s("", !0)]),
			l("input", {
				ref_key: "fileInput",
				ref: p,
				type: "file",
				accept: "image/png,image/jpeg,image/webp",
				class: "pis__file-input",
				onChange: x
			}, null, 544),
			l("div", a6, [d(Z, {
				variant: "solid",
				"left-icon": m.value ? "arrow-up" : "image",
				loading: _.value,
				disabled: N.value,
				onClick: n[0] ||= (e) => m.value ? A() : (p.value?.click(), void 0)
			}, {
				default: F(() => [u(k(m.value ? "Upload" : "Choose Image"), 1)]),
				_: 1
			}, 8, [
				"left-icon",
				"loading",
				"disabled"
			]), d(Z, {
				variant: "ghost",
				"left-icon": (m.value, "x"),
				loading: v.value,
				disabled: N.value || !m.value && !O.value,
				onClick: n[1] ||= (e) => m.value ? w() : M()
			}, {
				default: F(() => [u(k(m.value ? "Cancel" : "Remove"), 1)]),
				_: 1
			}, 8, [
				"left-icon",
				"loading",
				"disabled"
			])]),
			n[3] ||= l("p", { class: "pis__hint" }, "PNG, JPEG, or WEBP — max 5 MB.", -1)
		])]));
	}
}), [["__scopeId", "data-v-6f599274"]]);
// src/composables/useMediaUrlSync.ts
function c6(e, t) {
	let n = tp(), r = !1;
	n.setLibraryId(void 0), n.applyQuery(e.currentRoute.value.query), n.fetchMedia(t);
	let i = N(() => JSON.stringify(n.toQuery()), () => {
		r || (r = !0, e.replace({ query: n.toQuery() }).finally(() => {
			r = !1;
		}), n.scheduleFetch(t));
	}), a = N(() => e.currentRoute.value.query, (e) => {
		r || JSON.stringify(e) !== JSON.stringify(n.toQuery()) && (r = !0, n.applyQuery(e), r = !1, n.fetchMedia(t));
	});
	return () => {
		i(), a(), n.cancelScheduled();
	};
}
// src/index.ts
var l6 = f(() => import("./MediaDetail-D1Hcy5s-.js").then((e) => e.n)), u6 = f(() => import("./MetadataMatchModal-Bh1Z_jx0.js").then((e) => e.n)), d6 = f(() => import("./FilterBar-CJ08eULX.js").then((e) => e.n)), f6 = f(() => import("./LibraryScanPage-BBlCTPf7.js")), p6 = f(() => import("./MyServersPage-DVcWlkwH.js")), m6 = f(() => import("./ServerDetailPage-ILAkGyXY.js")), h6 = f(() => import("./FederationPage-Dv95F5Ij.js")), g6 = f(() => import("./FederationSharesPage-DP7zOs1C.js")), _6 = f(() => import("./ManageSharesPage-CLyi2XrZ.js")), eb = f(() => import("./SharedWithMePage-DbtIBW5r.js")), tb = f(() => import("./RequestsPage-6VZiTgO6.js")), nb = f(() => import("./InviteLinksPage-ZGPOonov.js")), rb = f(() => import("./AcceptInvitePage-Dr94x4kK.js")), ib = f(() => import("./SearchPage-DJH6h1nn.js")), ab = f(() => import("./SecuritySettingsPage-BOcXhFfb.js").then((e) => e.n)), ob = f(() => import("./DeviceSessionsPage-BWKtz8YX.js").then((e) => e.n)), sb = f(() => import("./MusicAlbumPage-JfnwRTXq.js")), cb = f(() => import("./MusicArtistsPage-BT7UIeYH.js")), lb = f(() => import("./MusicArtistPage-BXI59jGZ.js")), ub = f(() => import("./MusicTracksPage-BLTkUNy8.js")), db = f(() => import("./MusicPlayerPage-BiqnfByx.js")), fb = f(() => import("./BooksPage-D8sVgukH.js")), pb = f(() => import("./BookDetailPage-DdOJXEL0.js")), mb = f(() => import("./BookReaderPage-BW5kFcHL.js")), hb = f(() => import("./AudiobooksPage-BkMNrFXz.js")), gb = f(() => import("./AudiobookDetailPage-TX8erI7W.js")), _b = f(() => import("./AudiobookPlayerPage-_RxN9tcF.js")), e8 = f(() => import("./PhotoAlbumsPage-4O_LW_mf.js")), t8 = f(() => import("./PhotoAlbumPage-D2qd6Cf4.js")), n8 = f(() => import("./PhotoViewPage-BgjVum63.js")), r8 = f(() => import("./PhotoSlideshowPage-Cl9Z9kaP.js"));
export { cn as ACTIVE_PROFILE_KEY, ru as ALL_LOGS, rb as AcceptInvitePage, ld as AdminBackupApi, ud as AdminCastApi, md as AdminCollectionsApi, ou as AdminDashboardApi, dd as AdminDlnaServerApi, hd as AdminHistoryApi, pf as AdminHubDashboardApi, cd as AdminIntegrationsApi, tf as AdminLibrariesApi, pd as AdminLiveTvApi, nu as AdminLogsApi, ff as AdminMaintenanceApi, eu as AdminMetadataSourcesApi, lf as AdminPluginsApi, fd as AdminRemoteAccessApi, sd as AdminServicesApi, nf as AdminSettingsApi, gd as AdminSyncPlayApi, nd as AdminUsersApi, ad as AdminWebhooksApi, ii as ApiClient, tr as ApiError, H as AppBackdrop, lm as AppLayout, gb as AudiobookDetailPage, _b as AudiobookPlayerPage, hb as AudiobooksPage, ut as BUILT_IN_THEME_IDS, ll as Badge, pb as BookDetailPage, mb as BookReaderPage, fb as BooksPage, Z as Button, gc as CONNECTION_API_BASE_KEY, fc as CONNECTION_CONFIRMED_ORIGIN_KEY, sc as CURRENT_SERVER_ID_KEY, ac as CURRENT_SERVER_NAME_KEY, au as Card, fl as Chip, ml as Combobox, hl as ConfirmDialog, _r as CookieTokenStore, en as DEFAULT_CAPTION_STYLE, pe as DEFAULT_MESSAGES, gt as DEFAULT_PREFERENCES, hu as DEFAULT_THROTTLE_BPS, ob as DeviceSessionsPage, sr as ERROR_CATALOG_CODES, ai as ERROR_CATALOG_LOADERS, ci as ERROR_MESSAGES, cr as ERROR_TITLES, ic as EmptyState, tn as FOCUS_RING_MIN_CONTRAST, ae as FOCUS_TRAP_ATTR, h6 as FederationPage, g6 as FederationSharesPage, d6 as FilterBar, si as GENERIC_ERROR_MESSAGE, hi as HUB_SYNC_PLAY_PORT, i2 as HelpPopover, up as HelpText, q as Icon, U as IconButton, iu as Input, nb as InviteLinksPage, us as Kbd, _d as LIBRARY_TYPES, rr as LOCALE_CODES, hr as LOCALE_LOADERS, f6 as LibraryScanPage, pr as LocalStorageTokenStore, gf as LoginForm, uf as MAINTENANCE_ENDPOINTS, df as MAINTENANCE_TASK_NAMES, an as MAX_EXTENDS_DEPTH, ny as MCP_TOKENS_ROUTE_NAME, ry as MCP_TOKENS_ROUTE_PATH, ua as MEDIA_CACHE_TTL_MS, ei as MUSIC_PAGE_SIZE, ho as MalformedCastEnvelopeError, _6 as ManageSharesPage, ol as MediaCard, l6 as MediaDetail, sl as MediaGrid, hs as MediaHomeRow, cl as MediaRow, ui as Menu, u6 as MetadataMatchModal, li as Modal, sb as MusicAlbumPage, lb as MusicArtistPage, cb as MusicArtistsPage, db as MusicPlayerPage, ub as MusicTracksPage, p6 as MyServersPage, nr as NetworkError, ay as PLAYER_ROUTE_PATH, sf as PLUGIN_SECRET_MASK, ce as PLURAL_CATEGORIES, ed as PROFILE_LAST_ERROR_CODE, fu as PROFILE_LAST_ERROR_TEXT, il as PageHint, gy as PageTransition, fv as PhlixApp, t8 as PhotoAlbumPage, e8 as PhotoAlbumsPage, r8 as PhotoSlideshowPage, n8 as PhotoViewPage, s6 as ProfileImageSettings, su as RATING_LABELS, gu as RATING_MAX, td as RATING_OPTIONS, cu as RATING_RANKS, pu as RATING_WRITE_ORDER, cp as REQUEST_SEARCH_DEBOUNCE_MS, pi as RESUME_MAX_RATIO, mi as RESUME_MIN_SECONDS, ft as RING_GROUND_KEYS, iy as ROUTER_BASE_DEFAULT, s2 as RatingBadge, tb as RequestsPage, hy as Reveal, ef as SCAN_JOB_TYPES, rf as SETTINGS_SECRET_MASK, ap as SORT_TITLE_ARTICLES, od as SUBSCRIBABLE_EVENTS, ib as SearchPage, ab as SecuritySettingsPage, pl as Select, m6 as ServerDetailPage, eb as SharedWithMePage, _p as Sheet, _f as SignupForm, gl as Skeleton, ul as Slider, _l as SourcePriorityEditor, ps as Spinner, dl as Switch, eo as SyncPlayControls, rn as THEME_CACHE_KEY, ct as THEME_TOKEN_ALLOWLIST, f1 as THEME_TV_ATTR, rd as THROTTLE_BPS_LEVELS, lu as THROTTLE_BPS_OPTIONS, ni as TMDB_UNCONFIGURED_CODE, tu as Tabs, fa as ThumbRating, ir as TimeoutError, d_ as ToastHost, fs as Tooltip, u2 as UserRatingPicker, id as WEBHOOK_EVENT_CATEGORIES, on as activeProfileStorageKey, ge as activeThemeStyle, p3 as adminMenu, m1 as applyStoredThemeEarly, nn as applyThemeTokens, m0 as bestCandidate, c6 as bindMediaStoreToRouter, u3 as buildAdminRoutes, f3 as buildHubAdminRoutes, na as buildHubRelayUrl, hf as buildMediaQuery, mf as buildMediaUrl, d3 as buildServerAdminRoutes, sa as cacheMediaItem, oa as clearMediaItemCache, lt as clearThemeTokens, ra as closeHubRelayConnection, a3 as commonAdminPages, rp as compareByStrippedTitle, et as compositedContrastOver, my as createPhlixApp, Y as createTranslator, sp as debounce, d1 as deriveAccentVars, _n as errMessage, ar as errorCodeMessage, mn as errorCodeTitle, op as fetchLibraries, rs as fetchThemes, _e as focusRingLawViolation, tc as focusable, $ as focusableRegistry, rl as formatPageTitle, ls as fuzzyScore, ri as getApi, lr as getDefaultApiHeaders, gi as getHubRelaySocket, la as getMediaItemCacheEntry, _t as hasStoredPreferences, s3 as hubAdminPages, ec as installFocusable, mc as isAllowedBase, ot as isAllowedThemeToken, ht as isBuiltInThemeId, oi as isErrorCatalogLoaded, ta as isHubRelayCustodyStarved, da as isMediaItemCacheFresh, er as isOffline, or as isPhlixErrorLocaleCode, pn as isPhlixLocaleCode, uc as isPlaintextPublic, se as isPluralTemplate, cc as isPrivateHost, gn as isRegisteredErrorCode, un as isRewritableImagePath, he as isSafeThemeTokenValue, gr as isTmdbUnconfigured, lo as listAirPlayDevices, po as listCastDevices, oo as listDlnaRenderers, _a as listRokuDevices, hn as loadErrorCatalog, mr as loadLocaleMessages, ss as matchCommand, oy as mcpTokensMenuItem, de as mergeMessages, pc as normalizeBase, uu as normalizeRatingCode, mt as normalizeServerTheme, aa as openHubRelayConnection, hc as originOf, _i as parsePendingCommandFrame, it as parseThemeColor, uo as pauseAirPlay, mo as pauseCast, to as pauseDlna, hv as phlixUiVersion, so as playAirPlay, go as playCast, cf as pluginErrorCode, of as pluginValidationErrors, ue as plural, fe as pluralCategory, K as pluralCount, le as pluralize, lc as probeServer, _u as ratingDisplayLabel, mu as ratingWriteIndex, at as readCachedTheme, pt as readStoredPreferences, l0 as rectCenter, ur as resetCookieSessionProbe, dn as resolveImageSrc, ln as resolveImageSrcset, du as resolveRatingCode, st as resolveThemeBase, tt as resolveThemeTokens, fr as resolveTokenStoreMode, rc as safeHref, nt as sanitizeThemeTokens, no as seekCast, ro as seekDlna, me as selectPluralTemplate, fo as sendToRoku, o3 as serverAdminPages, tl as setAppName, dr as setDefaultApiHeaders, ti as setDefaultTokenStore, ea as setHubRelayCustodyStarveListener, nl as setPageTitle, _s as setSpatialStampsEnabled, ip as sortLibraries, gs as spatialStampsEnabled, co as startAirPlay, ao as startDlna, io as stopAirPlay, ga as stopCast, _o as stopDlna, np as stripLeadingArticle, ts as takeOverCast, ma as useApiBase, X as useAuthStore, g1 as useCommandPaletteHotkey, os as useCommandStore, dc as useConnectionStore, W as useFocusTrap, fn as useImageSrc, ds as useLibrariesStore, pa as useMediaApiBase, tp as useMediaStore, G as useMessages, lp as useOnline, el as usePageTitle, di as usePlayerStore, r0 as usePreconnect, dt as usePreferencesStore, al as usePrefetch, sn as useProfileStore, c0 as useResumeReporter, ms as useResumeSync, oc as useServerStore, af as useSettingsPrefsStore, tv as useSpatialNav, h1 as useTheme, is as useThemesStore, Q as useToastStore, ca as useUserItemDataStore, _c as withScheme, rt as writeCachedTheme };

//# sourceMappingURL=phlix-ui.js.map