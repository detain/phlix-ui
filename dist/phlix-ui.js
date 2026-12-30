import { Fragment as e, Teleport as t, Transition as n, TransitionGroup as r, computed as i, createApp as a, createBlock as o, createCommentVNode as s, createElementBlock as c, createElementVNode as l, createTextVNode as u, createVNode as d, defineAsyncComponent as f, defineComponent as p, getCurrentScope as m, inject as h, mergeModels as g, nextTick as _, normalizeClass as v, normalizeStyle as y, onBeforeUnmount as b, onMounted as x, onScopeDispose as S, openBlock as C, provide as w, readonly as T, ref as E, renderList as D, renderSlot as O, resolveDynamicComponent as k, toDisplayString as A, toValue as j, unref as M, useId as N, useModel as P, watch as F, withCtx as I, withDirectives as L, withModifiers as R } from "vue";
import { createPinia as ee } from "pinia";
import { RouterLink as z, RouterView as te, createRouter as B, createWebHistory as ne, routerKey as V, useRoute as re, useRouter as ie } from "vue-router";
import { i as ae } from "./safeRedirect-DmjXopCC.js";
import { t as H } from "./IconButton-C4NYqY8y.js";
import { i as U, n as oe, o as se, t as ce } from "./useFocusTrap-DIGnCghz.js";
import { n as W, t as le } from "./useMessages-Io0kI8ve.js";
import { a as G, c as ue, d as K, f as q, i as de, l as fe, n as pe, o as me, r as he, s as ge, t as _e, u as et } from "./messages-DK5SZmXa.js";
import { A as tt, B as nt, C as rt, D as it, E as at, F as ot, I as st, L as ct, M as lt, N as ut, O as dt, P as ft, R as pt, S as mt, T as ht, _ as gt, a as J, b as _t, i as en, j as tn, k as nn, n as rn, r as an, t as on, v as sn, w as cn, x as ln, y as un, z as dn } from "./usePreferencesStore-BFGGFj-4.js";
import { a as fn, c as pn, i as mn, l as hn, n as gn, o as _n, r as er, s as tr, t as nr } from "./useSyncPlayStore-FVSaTqqb.js";
import { t as Y } from "./useAuthStore-DuBL258u.js";
import { n as rr, r as ir, t as ar } from "./useProfileStore-I7I0L57G.js";
import { i as or, n as sr, r as cr, t as lr } from "./useImageSrc-CaP_4WBe.js";
import { A as ur, C as dr, D as fr, E as pr, F as mr, I as hr, L as gr, M as _r, N as ei, O as ti, P as ni, S as ri, T as ii, _ as ai, b as oi, c as si, d as ci, f as li, g as ui, h as di, j as fi, k as pi, l as mi, m as hi, n as gi, p as _i, r as ea, s as ta, t as na, v as ra, x as ia, y as aa } from "./client-Co1_PrmT.js";
import { t as oa } from "./Modal-Djzb0abX.js";
import { t as X } from "./Button-QQDb-ndZ.js";
import { t as sa } from "./Menu-BnoMQ5Lq.js";
import { a as ca, i as la, n as ua, r as da } from "./usePlayerStore-86lwh__m.js";
import { a as fa, i as pa, n as ma, o as ha, r as ga, s as _a, t as eo } from "./ThumbRating-uKh_5X4q.js";
import { n as to, t as no } from "./useApiBase-BXD5Hbq6.js";
import { C as ro, E as io, S as ao, T as oo, _ as so, a as co, b as lo, c as uo, d as fo, f as po, g as mo, h as ho, i as go, l as _o, m as es, n as ts, o as ns, p as rs, r as is, s as as, t as os, u as ss, v as cs, w as ls, x as us, y as ds } from "./cast-CfeTLJB3.js";
import { t as fs } from "./NetworkHealthIndicator-CeowyEYh.js";
import { t as Z } from "./useToastStore-C-q9iRWV.js";
import { a as ps, i as ms, n as hs, r as gs, t as _s } from "./Kbd-jMcDioYe.js";
import { t as ec } from "./useLibrariesStore-CX2U9Dbi.js";
import { n as tc, t as nc } from "./HomeRow-DD6jDOcM.js";
import { a as rc, i as ic, n as Q, r as ac, t as $ } from "./focusable-ZipMrs2x.js";
import { t as oc } from "./Tooltip-D-SlJLzq.js";
import { t as sc } from "./Spinner-gbG0tP-6.js";
import { a as cc } from "./shortcuts-L7XCGyIu.js";
import { t as lc } from "./safeHref-DBJvnC9v.js";
import { t as uc } from "./EmptyState-BBZbW_A-.js";
import { n as dc, r as fc, t as pc } from "./useServerStore-XMDpISqo.js";
import { a as mc, c as hc, i as gc, l as _c, n as el, o as tl, r as nl, s as rl, t as il, u as al } from "./useConnectionStore-Bp5S0PX_.js";
import { i as ol, n as sl, r as cl, t as ll } from "./usePageTitle-B0s_b3Ed.js";
import { t as ul } from "./PageHint-Beg3zXrl.js";
import { o as dl, t as fl } from "./MediaCard-xStOZLp1.js";
import { t as pl } from "./MediaGrid-BtY6HEQP.js";
import { t as ml } from "./MediaRow-B0lXdfk4.js";
import { n as hl, t as gl } from "./metadata-sources-Xlcd60yP.js";
import { t as _l } from "./Badge-FwbmCPFd.js";
import { t as eu } from "./Slider-eV7oWs2b.js";
import { t as tu } from "./Switch-1uIzLPnQ.js";
import { t as nu } from "./Chip-CaMtvN0k.js";
import { t as ru } from "./Select-BAhdpval.js";
import { t as iu } from "./Combobox-Cke1nVIK.js";
import { t as au } from "./ConfirmDialog-BatD-S-a.js";
import { t as ou } from "./Skeleton-DCfE7n-J.js";
import { n as su, t as cu } from "./logs-BQ3JLafh.js";
import { t as lu } from "./Tabs-CwGOSVlk.js";
import { t as uu } from "./dashboard-B50rteti.js";
import { t as du } from "./Input-BM1XPzej.js";
import { t as fu } from "./Card-C25Eg7jX.js";
import { a as pu, c as mu, d as hu, f as gu, h as _u, i as ed, l as td, m as nd, n as rd, o as id, p as ad, r as od, s as sd, t as cd, u as ld } from "./users-CxVF0YWX.js";
import { i as ud, n as dd, r as fd } from "./webhooks-CjZ7TTvI.js";
import { t as pd } from "./services-BijSMDpk.js";
import { t as md } from "./integrations-C7lRz74B.js";
import { t as hd } from "./backup-De3ymA7M.js";
import { t as gd } from "./cast-Dowyz58c.js";
import { t as _d } from "./dlnaServer-Dbfy6wWk.js";
import { t as ef } from "./remoteAccess-BMQ6GPVn.js";
import { t as tf } from "./liveTv-DUBF6fTn.js";
import { t as nf } from "./collections-B3U0pjI6.js";
import { t as rf } from "./history-DGBneNBX.js";
import { t as af } from "./syncPlay-BohOVgtZ.js";
import { n as of, r as sf, t as cf } from "./libraries-CjOsQDiJ.js";
import { n as lf, r as uf, t as df } from "./useSettingsPrefs-CjDpZri-.js";
import { i as ff, n as pf, r as mf, t as hf } from "./plugins-Brxrp6E3.js";
import { n as gf, r as _f, t as ep } from "./maintenance-DOJaWXX_.js";
import { t as tp } from "./hubDashboard-DOtN2YDQ.js";
import { n as np, t as rp } from "./media-query-BSZV7EI8.js";
import { t as ip } from "./LoginForm-D3Tsec_H.js";
import { t as ap } from "./SignupForm-CsANxNdt.js";
import { r as op } from "./wireErrors-hjG3P0iL.js";
import { t as sp } from "./useMediaStore-WalaZkuH.js";
import { a as cp, i as lp, n as up, r as dp, t as fp } from "./libraries-eYuB7oTa.js";
import { n as pp, t as mp } from "./debounce-Cz3OzTuk.js";
import { n as hp, t as gp } from "./useThemesStore-R1b4MlQr.js";
import { t as _p } from "./useOnline-BNl9otos.js";
import { n as em, t as tm } from "./useNow-rr-491h2.js";
import { t as nm } from "./HelpText-MHVjRdj5.js";
import { t as rm } from "./useAnchoredPlacement-BQatBxmG.js";
// src/components/ui/Sheet.vue?vue&type=script&setup=true&lang.ts
var im = ["aria-labelledby"], am = {
	key: 0,
	class: "phlix-sheet__header"
}, om = ["id"], sm = { class: "phlix-sheet__body" }, cm = {
	key: 1,
	class: "phlix-sheet__footer"
}, lm = /*#__PURE__*/ q(/* @__PURE__ */ p({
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
		let { t: a } = W(), u = e, f = r, p = i(() => u.modelValue), m = E(null), h = N();
		function g() {
			f("update:modelValue", !1), f("close");
		}
		function _() {
			u.dismissible && g();
		}
		return U(m, p, { onEscape: () => u.dismissible ? (g(), !0) : !1 }), (r, i) => (C(), o(t, { to: "body" }, [d(n, { name: `phlix-sheet-${e.side}` }, {
			default: I(() => [e.modelValue ? (C(), c("div", {
				key: 0,
				class: v(["phlix-sheet", `phlix-sheet--${e.side}`]),
				onPointerdown: R(_, ["self"])
			}, [l("aside", {
				ref_key: "panelEl",
				ref: m,
				class: "phlix-sheet__panel",
				role: "dialog",
				"aria-modal": "true",
				"aria-labelledby": e.title ? M(h) : void 0,
				tabindex: "-1"
			}, [
				e.title || !e.hideClose ? (C(), c("header", am, [e.title ? (C(), c("h2", {
					key: 0,
					id: M(h),
					class: "phlix-sheet__title"
				}, A(e.title), 9, om)) : s("", !0), e.hideClose ? s("", !0) : (C(), o(H, {
					key: 1,
					name: "x",
					label: M(a)("common.close"),
					size: "sm",
					onClick: g
				}, null, 8, ["label"]))])) : s("", !0),
				l("div", sm, [O(r.$slots, "default", {}, void 0, !0)]),
				r.$slots.footer ? (C(), c("footer", cm, [O(r.$slots, "footer", {}, void 0, !0)])) : s("", !0)
			], 8, im)], 34)) : s("", !0)]),
			_: 3
		}, 8, ["name"])]));
	}
}), [["__scopeId", "data-v-a92a778e"]]);
// src/composables/useHeaderHideOnScroll.ts
function um(e) {
	let t = E(0), n = E("none"), r = E(!1), i = E(!1);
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
		if (typeof window.matchMedia == "function" && (c = window.matchMedia("(prefers-reduced-motion: reduce)"), i.value = c.matches, c.addEventListener("change", l)), window.addEventListener("scroll", s, { passive: !0 }), S(() => {
			window.removeEventListener("scroll", s), c?.removeEventListener("change", l), c = null;
		}), e) {
			let t = () => {
				r.value && o();
			}, n = null, i = F(e, (e) => {
				let r = e ?? null;
				r !== n && (n?.removeEventListener("focusin", t), n = r, n?.addEventListener("focusin", t));
			}, { immediate: !0 });
			S(() => {
				i(), n?.removeEventListener("focusin", t), n = null;
			});
		}
		s();
	}
	return {
		isHidden: T(r),
		scrollDirection: T(n),
		reveal: o
	};
}
// src/app/AppLayout.vue?vue&type=script&setup=true&lang.ts
var dm = { class: "shell" }, fm = {
	class: "shell__skip",
	href: "#main"
}, pm = { class: "shell__inner" }, mm = { class: "shell__brand" }, hm = ["aria-label"], gm = { class: "shell__actions" }, _m = {
	id: "main",
	tabindex: "-1",
	class: "shell__main"
}, eh = {
	key: 0,
	class: "shell__footer"
}, th = /*#__PURE__*/ q(/* @__PURE__ */ p({
	__name: "AppLayout",
	setup(e) {
		let t = J(), n = E(!1), r = E(null), { t: i } = W(), { isHidden: a } = um(r);
		return (e, f) => (C(), c("div", dm, [
			l("a", fm, A(M(i)("shell.skipToContent")), 1),
			d(ae, { enabled: M(t).atmosphere }, null, 8, ["enabled"]),
			l("header", {
				ref_key: "barRef",
				ref: r,
				class: v(["shell__bar", { "is-hidden": M(a) }])
			}, [l("div", pm, [
				l("div", mm, [O(e.$slots, "logo", {}, () => [f[3] ||= l("span", { class: "shell__wordmark" }, [u("Phlix"), l("span", { class: "shell__dot" }, ".")], -1)], !0)]),
				l("nav", {
					class: "shell__nav",
					"aria-label": M(i)("shell.primaryNav")
				}, [O(e.$slots, "nav", {}, void 0, !0)], 8, hm),
				f[4] ||= l("span", { class: "shell__spacer" }, null, -1),
				l("div", gm, [O(e.$slots, "actions", {}, void 0, !0)]),
				e.$slots.nav ? (C(), o(H, {
					key: 0,
					class: "shell__hamburger",
					name: "menu",
					label: M(i)("shell.openMenu"),
					variant: "ghost",
					onClick: f[0] ||= (e) => n.value = !0
				}, null, 8, ["label"])) : s("", !0)
			])], 2),
			l("main", _m, [O(e.$slots, "default", {}, void 0, !0)]),
			e.$slots.footer ? (C(), c("footer", eh, [O(e.$slots, "footer", {}, void 0, !0)])) : s("", !0),
			d(lm, {
				modelValue: n.value,
				"onUpdate:modelValue": f[2] ||= (e) => n.value = e,
				side: "left",
				title: M(i)("shell.menu")
			}, {
				default: I(() => [l("nav", {
					class: "shell__drawer",
					onClick: f[1] ||= (e) => n.value = !1
				}, [O(e.$slots, "nav", {}, void 0, !0)])]),
				_: 3
			}, 8, ["modelValue", "title"])
		]));
	}
}), [["__scopeId", "data-v-d852cbda"]]), nh = {
	key: 0,
	class: "custody-starve",
	role: "status",
	"aria-live": "polite"
}, rh = { class: "custody-starve__copy" }, ih = /*#__PURE__*/ q(/* @__PURE__ */ p({
	__name: "CustodyStarveBanner",
	setup(e) {
		let t = nr(), { t: n } = W(), r = i(() => t.syncPlayCustodyStarved || t.hubRelayCustodyStarved), a = E(!1);
		F(r, (e, t) => {
			e && !t && (a.value = !1);
		});
		let o = i(() => r.value && !a.value);
		return (e, t) => o.value ? (C(), c("div", nh, [
			d(K, {
				name: "alert",
				class: "custody-starve__icon"
			}),
			l("span", rh, A(M(n)("shell.custodyStarveBanner")), 1),
			l("button", {
				type: "button",
				class: "custody-starve__dismiss",
				onClick: t[0] ||= (e) => a.value = !0
			}, A(M(n)("common.dismiss")), 1)
		])) : s("", !0);
	}
}), [["__scopeId", "data-v-78f27d2e"]]), ah = ["aria-label", "title"], oh = /*#__PURE__*/ q(/* @__PURE__ */ p({
	__name: "ThemeToggle",
	setup(e) {
		let t = J(), { t: n } = W(), r = h(V, null), a = [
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
		return (e, t) => u.value ? (C(), o(H, {
			key: 0,
			name: m.value,
			label: g.value,
			variant: "ghost",
			onClick: _
		}, null, 8, ["name", "label"])) : f.value ? (C(), o(M(z), {
			key: 1,
			to: { name: "settings" },
			class: "phlix-themetoggle phlix-themetoggle--link",
			"aria-label": g.value,
			title: g.value
		}, {
			default: I(() => [d(K, { name: m.value }, null, 8, ["name"])]),
			_: 1
		}, 8, ["aria-label", "title"])) : (C(), c("span", {
			key: 2,
			class: "phlix-themetoggle phlix-themetoggle--inert",
			role: "button",
			tabindex: "0",
			"aria-disabled": "true",
			"aria-label": g.value,
			title: g.value
		}, [d(K, { name: m.value }, null, 8, ["name"])], 8, ah));
	}
}), [["__scopeId", "data-v-bfefba1b"]]);
function sh(e) {
	return e?.features?.profiles ?? e?.app !== "hub";
}
// src/app/shellPaths.ts
function ch(e) {
	return e?.routerBase ?? "/app";
}
// src/app/UserMenu.vue?vue&type=script&setup=true&lang.ts
var lh = ["aria-label", "aria-expanded"], uh = {
	key: 0,
	class: "usermenu__avatar"
}, dh = ["src", "alt"], fh = ["data-initials"], ph = ["aria-label"], mh = { class: "usermenu__head" }, hh = { class: "usermenu__avatar usermenu__avatar--lg" }, gh = ["src", "alt"], _h = ["data-initials"], eg = { class: "usermenu__name" }, tg = /*#__PURE__*/ q(/* @__PURE__ */ p({
	__name: "UserMenu",
	setup(t) {
		let n = Y(), r = ir(), a = ie(), f = h("phlixConfig", null), p = i(() => ch(f)), m = i(() => sh(f)), { t: g } = W(), { imgSrc: _ } = lr(), v = E(!1), y = E(null), x = E(null), S = i(() => n.user?.username || n.user?.name || n.user?.email || g("shell.account")), w = E(!1);
		function T(e) {
			let t = e.trim().split(/\s+/).filter(Boolean);
			return t.length === 0 ? "?" : t.length === 1 ? t[0].slice(0, 2).toUpperCase() : (t[0][0] + t[t.length - 1][0]).toUpperCase();
		}
		F(() => n.user?.avatar_url, () => {
			w.value = !1;
		});
		function D() {
			v.value = !1;
		}
		function O(e) {
			D(), a.push(e);
		}
		function k() {
			D(), n.logout();
		}
		function j() {
			D(), r.openGate();
		}
		let N = i(() => !r.loaded || r.hasMultipleProfiles), P = i(() => r.activeProfileId === null ? null : `${p.value}/parental?profile=${r.activeProfileId}`), I = i(() => n.isAdmin && P.value !== null);
		function L() {
			P.value !== null && O(P.value);
		}
		U(x, v, {
			lockScroll: !1,
			onEscape: () => (D(), !0)
		});
		function R(e, t) {
			e[(t + e.length) % e.length]?.focus();
		}
		function ee(e) {
			let t = Array.from(x.value?.querySelectorAll("[role=\"menuitem\"]:not([disabled])") ?? []);
			if (t.length === 0) return;
			let n = t.indexOf(document.activeElement);
			switch (e.key) {
				case "ArrowDown":
					e.preventDefault(), R(t, n + 1);
					break;
				case "ArrowUp":
					e.preventDefault(), R(t, n === -1 ? -1 : n - 1);
					break;
				case "Home":
					e.preventDefault(), t[0]?.focus();
					break;
				case "End": e.preventDefault(), t[t.length - 1]?.focus();
			}
		}
		function z(e) {
			y.value && !y.value.contains(e.target) && D();
		}
		return F(v, (e) => {
			typeof document < "u" && (e ? document.addEventListener("pointerdown", z, !0) : document.removeEventListener("pointerdown", z, !0));
		}), b(() => {
			typeof document < "u" && document.removeEventListener("pointerdown", z, !0);
		}), (t, r) => (C(), c("div", {
			ref_key: "rootEl",
			ref: y,
			class: "usermenu"
		}, [l("button", {
			type: "button",
			class: "usermenu__trigger",
			"aria-label": M(n).isLoggedIn ? M(g)("shell.accountNamed", { name: S.value }) : M(g)("shell.account"),
			"aria-haspopup": "menu",
			"aria-expanded": v.value,
			onClick: r[1] ||= (e) => v.value = !v.value
		}, [M(n).isLoggedIn ? (C(), c("span", uh, [M(n).user?.avatar_url && !w.value ? (C(), c("img", {
			key: 0,
			src: M(_)(M(n).user.avatar_url),
			alt: S.value,
			class: "usermenu__avatar-img",
			onError: r[0] ||= (e) => w.value = !0
		}, null, 40, dh)) : (C(), c("span", {
			key: 1,
			class: "usermenu__avatar-initials",
			"data-initials": T(S.value),
			"aria-hidden": "true"
		}, null, 8, fh))])) : (C(), o(K, {
			key: 1,
			name: "user"
		}))], 8, lh), v.value ? (C(), c("div", {
			key: 0,
			ref_key: "panelEl",
			ref: x,
			class: "usermenu__panel",
			role: "menu",
			"aria-label": M(g)("shell.account"),
			tabindex: "-1",
			onKeydown: ee
		}, [M(n).isLoggedIn ? (C(), c(e, { key: 0 }, [
			l("div", mh, [l("span", hh, [M(n).user?.avatar_url && !w.value ? (C(), c("img", {
				key: 0,
				src: M(_)(M(n).user.avatar_url),
				alt: S.value,
				class: "usermenu__avatar-img",
				onError: r[2] ||= (e) => w.value = !0
			}, null, 40, gh)) : (C(), c("span", {
				key: 1,
				class: "usermenu__avatar-initials",
				"data-initials": T(S.value),
				"aria-hidden": "true"
			}, null, 8, _h))]), l("span", eg, A(S.value), 1)]),
			l("button", {
				type: "button",
				class: "usermenu__item",
				role: "menuitem",
				onClick: r[3] ||= (e) => O(`${p.value}/history`)
			}, [d(K, { name: "film" }), u(" " + A(M(g)("shell.watchHistory")), 1)]),
			l("button", {
				type: "button",
				class: "usermenu__item",
				role: "menuitem",
				"data-testid": "usermenu-playlists",
				onClick: r[4] ||= (e) => O(`${p.value}/playlists`)
			}, [d(K, { name: "list" }), u(" " + A(M(g)("shell.playlists")), 1)]),
			m.value ? (C(), c(e, { key: 0 }, [
				N.value ? (C(), c("button", {
					key: 0,
					type: "button",
					class: "usermenu__item",
					role: "menuitem",
					"data-testid": "usermenu-switch-profile",
					onClick: j
				}, [d(K, { name: "users" }), u(" " + A(M(g)("shell.switchProfile")), 1)])) : s("", !0),
				l("button", {
					type: "button",
					class: "usermenu__item",
					role: "menuitem",
					"data-testid": "usermenu-manage-profiles",
					onClick: r[5] ||= (e) => O(`${p.value}/profiles`)
				}, [d(K, { name: "settings" }), u(" " + A(M(g)("shell.manageProfiles")), 1)]),
				I.value ? (C(), c("button", {
					key: 1,
					type: "button",
					class: "usermenu__item",
					role: "menuitem",
					"data-testid": "usermenu-parental",
					onClick: L
				}, [d(K, { name: "lock" }), u(" " + A(M(g)("shell.parentalControls")), 1)])) : s("", !0)
			], 64)) : s("", !0),
			l("button", {
				type: "button",
				class: "usermenu__item",
				role: "menuitem",
				onClick: r[6] ||= (e) => O(`${p.value}/settings`)
			}, [d(K, { name: "settings" }), u(" " + A(M(g)("shell.settings")), 1)]),
			l("button", {
				type: "button",
				class: "usermenu__item",
				role: "menuitem",
				onClick: k
			}, [d(K, { name: "log-out" }), u(" " + A(M(g)("shell.signOut")), 1)])
		], 64)) : (C(), c("button", {
			key: 1,
			type: "button",
			class: "usermenu__item",
			role: "menuitem",
			onClick: r[7] ||= (e) => O(`${p.value}/login`)
		}, [d(K, { name: "user" }), u(" " + A(M(g)("shell.signIn")), 1)]))], 40, ph)) : s("", !0)], 512));
	}
}), [["__scopeId", "data-v-a7848e73"]]), ng = { class: "pin-prompt__hint" }, rg = {
	class: "pin-prompt__label",
	for: "pin-prompt-field"
}, ig = [
	"disabled",
	"aria-describedby",
	"aria-invalid",
	"value"
], ag = ["id"], og = { class: "pin-prompt__actions" }, sg = /*#__PURE__*/ q(/* @__PURE__ */ p({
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
		let n = e, r = t, a = ir(), { t: f } = W(), p = E(""), m = E(!1), h = E(""), g = E(null), v = i(() => `pin-prompt-error-${n.profileId || "none"}`), y = i(() => p.value.length > 0 && !m.value);
		F(() => n.modelValue, (e) => {
			e && (p.value = "", h.value = "", m.value = !1, _(() => g.value?.focus()));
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
					h.value = e.message, p.value = "", _(() => g.value?.focus());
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
		return (t, n) => (C(), o(oa, {
			"model-value": e.modelValue,
			title: M(f)("profiles.pinTitle"),
			"onUpdate:modelValue": n[1] ||= (e) => {
				e || x();
			}
		}, {
			default: I(() => [l("form", {
				class: "pin-prompt",
				onSubmit: R(b, ["prevent"])
			}, [
				l("p", ng, A(M(f)("profiles.pinHint", { name: e.profileName })), 1),
				l("label", rg, A(M(f)("profiles.pinLabel")), 1),
				l("input", {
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
					"aria-describedby": h.value ? v.value : void 0,
					"aria-invalid": h.value ? "true" : void 0,
					value: p.value,
					onInput: n[0] ||= (e) => p.value = e.target.value
				}, null, 40, ig),
				h.value ? (C(), c("p", {
					key: 0,
					id: v.value,
					class: "pin-prompt__error",
					"data-testid": "pin-prompt-error",
					role: "alert",
					"aria-live": "assertive"
				}, A(h.value), 9, ag)) : s("", !0),
				l("div", og, [d(X, {
					variant: "ghost",
					type: "button",
					disabled: m.value,
					onClick: x
				}, {
					default: I(() => [u(A(M(f)("profiles.cancel")), 1)]),
					_: 1
				}, 8, ["disabled"]), d(X, {
					type: "submit",
					variant: "solid",
					loading: m.value,
					disabled: !y.value
				}, {
					default: I(() => [u(A(M(f)("profiles.pinUnlock")), 1)]),
					_: 1
				}, 8, ["loading", "disabled"])])
			], 32)]),
			_: 1
		}, 8, ["model-value", "title"]));
	}
}), [["__scopeId", "data-v-8e5e15e2"]]), cg = ["aria-label"], lg = { class: "whos__inner" }, ug = { class: "whos__title" }, dg = {
	key: 0,
	class: "whos__states",
	"data-testid": "whos-loading",
	"aria-live": "polite"
}, fg = { class: "whos__state-text" }, pg = {
	key: 1,
	class: "whos__states",
	"data-testid": "whos-error",
	role: "alert"
}, mg = { class: "whos__state-text" }, hg = {
	key: 2,
	class: "whos__grid"
}, gg = [
	"disabled",
	"data-testid",
	"onClick"
], _g = {
	class: "whos__avatar",
	"aria-hidden": "true"
}, e_ = ["src"], t_ = {
	key: 1,
	class: "whos__avatar-initials"
}, n_ = { class: "whos__name" }, r_ = {
	key: 0,
	class: "whos__active-badge"
}, i_ = {
	key: 3,
	class: "whos__inline-error",
	role: "alert"
}, a_ = /*#__PURE__*/ q(/* @__PURE__ */ p({
	__name: "WhoIsWatching",
	setup(t) {
		let n = ir(), r = Y(), a = ie(), { t: o } = W(), u = h("phlixConfig", null), f = i(() => {
			let e = n.error ?? "", t = n.errorCode;
			if (t === null) return e;
			if (fr(t)) return ri(t, u?.locale, e);
			let r = o(t);
			return r === t ? e : r;
		}), { imgSrc: p } = lr(), m = i(() => n.loading && !n.loaded), g = i(() => n.loaded === !1 && n.error !== null), y = E(null), b = E(!0);
		function S() {
			r.logout();
		}
		U(y, b, { onEscape: () => g.value ? (S(), !0) : !1 }), F(() => n.loaded, (e) => {
			e && _(() => {
				let e = y.value?.querySelectorAll(".whos__tile:not([disabled])");
				e?.length && (y.value?.querySelector(".whos__tile--active:not([disabled])") ?? e[0]).focus();
			});
		}, { immediate: !0 }), x(() => {
			n.load();
		});
		function w(e) {
			let t = e.trim().split(/\s+/).filter(Boolean);
			return t.length === 0 ? "?" : t.length === 1 ? t[0].slice(0, 2).toUpperCase() : (t[0][0] + t[t.length - 1][0]).toUpperCase();
		}
		async function T(e) {
			n.switchingId === null && (e === n.activeProfileId ? await n.switchTo(e) : O.value = e);
		}
		let O = E(null), k = i(() => n.profiles.find((e) => e.id === O.value)?.name ?? "");
		async function j() {
			let e = O.value;
			O.value = null, e !== null && await n.switchTo(e);
		}
		function N() {
			let e = O.value;
			O.value = null, e !== null && a.push({
				name: "parental",
				query: { profile: e }
			});
		}
		return (t, r) => (C(), c("div", {
			ref_key: "rootEl",
			ref: y,
			class: "whos",
			role: "dialog",
			"aria-modal": "true",
			tabindex: "-1",
			"aria-label": M(o)("profiles.whoIsWatching")
		}, [l("div", lg, [
			l("h1", ug, A(M(o)("profiles.whoIsWatching")), 1),
			m.value ? (C(), c("div", dg, [r[3] ||= l("span", {
				class: "whos__spinner",
				"aria-hidden": "true"
			}, null, -1), l("p", fg, A(M(o)("profiles.loading")), 1)])) : g.value ? (C(), c("div", pg, [
				l("p", mg, A(f.value), 1),
				l("button", {
					type: "button",
					class: "whos__retry",
					onClick: r[0] ||= (e) => M(n).retry()
				}, A(M(o)("common.retry")), 1),
				l("button", {
					type: "button",
					class: "whos__signout",
					"data-testid": "whos-signout",
					onClick: r[1] ||= (e) => S()
				}, A(M(o)("shell.signOut")), 1)
			])) : (C(), c("ul", hg, [(C(!0), c(e, null, D(M(n).profiles, (e) => (C(), c("li", {
				key: e.id,
				class: "whos__cell"
			}, [l("button", {
				type: "button",
				class: v(["whos__tile", {
					"whos__tile--active": e.is_active,
					"whos__tile--busy": M(n).switchingId === e.id
				}]),
				disabled: e.id === M(n).switchingId,
				"data-testid": `whos-tile-${e.id}`,
				onClick: (t) => T(e.id)
			}, [
				l("span", _g, [e.avatar_url ? (C(), c("img", {
					key: 0,
					src: M(p)(e.avatar_url),
					alt: "",
					class: "whos__avatar-img"
				}, null, 8, e_)) : (C(), c("span", t_, A(w(e.name)), 1))]),
				l("span", n_, A(e.name), 1),
				e.is_active ? (C(), c("span", r_, A(M(o)("profiles.active")), 1)) : s("", !0)
			], 10, gg)]))), 128))])),
			M(n).error && M(n).loaded ? (C(), c("p", i_, A(f.value), 1)) : s("", !0),
			d(sg, {
				"model-value": O.value !== null,
				"profile-id": O.value ?? "",
				"profile-name": k.value,
				"onUpdate:modelValue": r[2] ||= (e) => {
					e || (O.value = null);
				},
				onVerified: j,
				onNoPin: N
			}, null, 8, [
				"model-value",
				"profile-id",
				"profile-name"
			])
		])], 8, cg));
	}
}), [["__scopeId", "data-v-9d3b6003"]]), o_ = ["aria-label"], s_ = ["src", "poster"], c_ = { class: "mini__body" }, l_ = { class: "mini__title" }, u_ = { class: "mini__controls" }, d_ = ["aria-label"], f_ = ["aria-label", "aria-pressed"], p_ = ["aria-label"], m_ = ["aria-label"], h_ = {
	class: "mini__progress",
	"aria-hidden": "true"
}, g_ = /*#__PURE__*/ q(/* @__PURE__ */ p({
	__name: "MiniPlayer",
	emits: ["expand"],
	setup(e, { emit: t }) {
		let { imgSrc: r } = lr(), a = t, u = ca(), f = nr(), { t: p } = W(), m = E(null), g = E(null), _ = h("resumeReporter", null), S = !1, w = ma(), T = to(), D = i(() => u.current ? w.isFavorite(u.current.id) : !1);
		function O() {
			let e = u.current?.id;
			e && w.toggleFavorite(e, T.value);
		}
		let k = i(() => u.miniPlayer && !!u.current && (!!u.streamUrl || !!u.hlsMasterUrl)), j = i(() => u.current?.name ?? ""), N = i(() => Math.max(0, Math.min(1, u.progress)));
		F(() => f.currentSession, (e) => {
			if (!k.value || !e) return;
			let t = m.value;
			if (t && (e.state === "playing" ? (t.play()?.catch(() => {}), u.play()) : e.state === "paused" && (t.pause(), u.pause()), f.updateLocalPosition(t.currentTime), Math.abs(f.driftAmount) > 2)) {
				let n = Math.min(t.duration || e.playbackPosition, Math.max(0, e.playbackPosition));
				t.currentTime = n, u.updateProgress(n, t.duration || u.duration);
			}
		});
		function P() {
			let e = m.value;
			e && (e.volume = u.volume, e.muted = u.muted, e.playbackRate = u.rate, u.position > 0 && (!e.duration || u.position < e.duration) && (e.currentTime = u.position), u.playing && e.play()?.catch(() => {}));
		}
		function L() {
			u.play(), f.notifyTransportCommand("", "play");
		}
		function R() {
			u.pause(), f.notifyTransportCommand("", "pause");
		}
		function ee() {
			let e = m.value;
			e && (u.updateProgress(e.currentTime, e.duration), f.isInRoom && f.updateLocalPosition(e.currentTime));
		}
		function z() {
			S || (S = !0, _?.finish());
		}
		function te() {
			let e = m.value;
			e && (e.paused ? e.play()?.catch(() => {}) : e.pause());
		}
		function B() {
			u.current && a("expand", u.current.id);
		}
		function ne() {
			_?.reportFinal?.(), u.closePlayer();
		}
		let V = 0;
		async function re() {
			let e = m.value;
			if (!e || !u.hlsMasterUrl) return;
			let t = ++V, n = u.hlsMasterUrl;
			g.value?.destroy(), g.value = null;
			try {
				let r = await io(e, n, {
					startPosition: u.position,
					onReady: () => {
						let e = m.value;
						e && (e.volume = u.volume, e.muted = u.muted, e.playbackRate = u.rate, u.playing && e.play()?.catch(() => {}));
					}
				});
				if (t !== V || !k.value || u.hlsMasterUrl !== n) {
					r.destroy();
					return;
				}
				g.value = r;
			} catch {}
		}
		return F(() => [k.value, u.hlsMasterUrl], async ([e, t]) => {
			!e || !t ? (g.value?.destroy(), g.value = null) : await re();
		}, { flush: "post" }), x(async () => {
			k.value && u.hlsMasterUrl && await re();
		}), F(() => u.current?.id, () => {
			S = !1;
		}), F(() => u.playing, (e) => {
			let t = m.value;
			t && (e && t.paused ? t.play()?.catch(() => {}) : !e && !t.paused && t.pause());
		}), F(() => u.lastCommand, (e) => {
			let t = m.value;
			if (!e || !t) return;
			let n = e.type === "seekTo" ? e.value : u.position + e.value, r = t.duration && t.duration > 0 ? t.duration : u.duration, i = r > 0 ? Math.min(r, Math.max(0, n)) : Math.max(0, n);
			t.currentTime = i, u.updateProgress(i, t.duration || void 0), f.notifyTransportCommand("", "seek", { position: i });
		}), b(() => {
			_?.reportFinal?.(), V++, g.value?.destroy(), g.value = null, m.value?.pause?.();
		}), (e, t) => (C(), o(n, { name: "mini" }, {
			default: I(() => [k.value ? (C(), c("div", {
				key: 0,
				class: "mini",
				role: "region",
				"data-player-surface": "",
				"aria-label": M(p)("player.miniPlayer")
			}, [
				l("video", {
					ref_key: "videoRef",
					ref: m,
					class: "mini__video",
					src: M(u).streamUrl,
					poster: M(r)(M(u).current?.poster_url) ?? void 0,
					preload: "metadata",
					playsinline: "",
					onLoadedmetadata: P,
					onPlay: L,
					onPause: R,
					onTimeupdate: ee,
					onEnded: z,
					onClick: B
				}, null, 40, s_),
				l("div", c_, [l("p", l_, A(j.value), 1), l("div", u_, [
					l("button", {
						type: "button",
						class: "mini__btn",
						"aria-label": M(u).playing ? M(p)("player.pause") : M(p)("player.play"),
						onClick: te
					}, [d(K, { name: M(u).playing ? "pause" : "play" }, null, 8, ["name"])], 8, d_),
					M(u).current ? (C(), c("button", {
						key: 0,
						type: "button",
						class: v(["mini__btn mini__btn--favorite", { "is-on": D.value }]),
						"aria-label": D.value ? M(p)("itemActions.removeFavorite") : M(p)("itemActions.addFavorite"),
						"aria-pressed": D.value ? "true" : "false",
						onClick: O
					}, [d(K, { name: D.value ? "bookmark" : "bookmark-plus" }, null, 8, ["name"])], 10, f_)) : s("", !0),
					l("button", {
						type: "button",
						class: "mini__btn",
						"aria-label": M(p)("player.expand"),
						onClick: B
					}, [d(K, { name: "expand" })], 8, p_),
					l("button", {
						type: "button",
						class: "mini__btn mini__btn--close",
						"aria-label": M(p)("player.closePlayer"),
						onClick: ne
					}, [d(K, { name: "x" })], 8, m_)
				])]),
				l("div", h_, [l("div", {
					class: "mini__progress-fill",
					style: y({ transform: `scaleX(${N.value})` })
				}, null, 4)])
			], 8, o_)) : s("", !0)]),
			_: 1
		}));
	}
}), [["__scopeId", "data-v-eccd11b2"]]), __ = ["aria-label"], e1 = [
	"role",
	"onPointerenter",
	"onPointerleave",
	"onFocusin",
	"onFocusout"
], t1 = { class: "phlix-toast__content" }, n1 = {
	key: 0,
	class: "phlix-toast__title"
}, r1 = { class: "phlix-toast__message" }, i1 = ["onClick"], a1 = 0, o1 = /*#__PURE__*/ q(/* @__PURE__ */ p({
	__name: "ToastHost",
	props: { position: { default: "bottom" } },
	setup(n) {
		let { t: i } = W(), a = Z(), u = {
			neutral: "info",
			success: "success",
			warning: "alert",
			error: "error",
			info: "info"
		}, f = (e) => e.icon ?? u[e.tone];
		return x(() => {
			a1++;
		}), b(() => {
			a1--;
		}), (u, p) => (C(), o(t, { to: "body" }, [l("div", {
			class: v(["phlix-toasts", `phlix-toasts--${n.position}`]),
			role: "region",
			"aria-label": M(i)("common.notifications")
		}, [d(r, { name: "phlix-toast" }, {
			default: I(() => [(C(!0), c(e, null, D(M(a).toasts, (e) => (C(), c("div", {
				key: e.id,
				class: v(["phlix-toast", `phlix-toast--${e.tone}`]),
				role: e.tone === "error" ? "alert" : "status",
				onPointerenter: (t) => M(a).hold(e.id, "pointer"),
				onPointerleave: (t) => M(a).release(e.id, "pointer"),
				onFocusin: (t) => M(a).hold(e.id, "focus"),
				onFocusout: (t) => M(a).release(e.id, "focus")
			}, [
				d(K, {
					name: f(e),
					class: "phlix-toast__icon"
				}, null, 8, ["name"]),
				l("div", t1, [e.title ? (C(), c("p", n1, A(e.title), 1)) : s("", !0), l("p", r1, A(e.message), 1)]),
				e.action ? (C(), c("button", {
					key: 0,
					type: "button",
					class: "phlix-toast__action",
					onClick: (t) => {
						e.action.onClick(), M(a).dismiss(e.id);
					}
				}, A(e.action.label), 9, i1)) : s("", !0),
				d(H, {
					name: "x",
					label: M(i)("common.dismiss"),
					size: "sm",
					class: "phlix-toast__close",
					onClick: (t) => M(a).dismiss(e.id)
				}, null, 8, ["label", "onClick"])
			], 42, e1))), 128))]),
			_: 1
		})], 10, __)]));
	}
}), [["__scopeId", "data-v-835da51e"]]);
// src/composables/useCommandPaletteHotkey.ts
function s1() {
	let e = ps(), t = (t) => {
		!t.metaKey && !t.ctrlKey || t.altKey || t.key !== "k" && t.key !== "K" || (t.preventDefault(), e.togglePalette());
	};
	typeof document < "u" && typeof document.addEventListener == "function" && (document.addEventListener("keydown", t), S(() => document.removeEventListener("keydown", t)));
}
// src/composables/usePreconnect.ts
function c1(e, t) {
	let n = (e ?? "").trim(), r;
	if (!n) return null;
	try {
		r = t ? new URL(n, t) : new URL(n);
	} catch {
		return null;
	}
	return r.protocol === "http:" || r.protocol === "https:" ? r.origin : null;
}
function l1(e) {
	let t = c1(e.documentOrigin) ?? void 0, n = (e.imageOrigin ?? "").trim() || (e.apiBase ?? "").trim();
	if (!n) return null;
	let r = c1(n, t);
	return !r || t && r === t ? null : r;
}
function u1(e, t) {
	let n = document.head.querySelectorAll(`link[rel~="${e}"]`);
	for (let e of Array.from(n)) if (c1(e.href) === t) return !0;
	return !1;
}
function d1(e, t, n, r) {
	if (u1(e, t)) return;
	let i = document.createElement("link");
	i.rel = e, i.href = t, n && (i.crossOrigin = "anonymous"), document.head.appendChild(i), r.push(i);
}
function f1(e, t = {}) {
	if (typeof document > "u" || typeof window > "u") return;
	let n = c1(window.location?.origin), r = Array.isArray(e) ? e : e == null ? [] : [e], i = [], a = /* @__PURE__ */ new Set();
	for (let e of r) {
		let r = c1(e);
		r && (n && r === n || a.has(r) || (a.add(r), d1("preconnect", r, t.crossOrigin === !0, i), d1("dns-prefetch", r, !1, i)));
	}
	i.length && S(() => {
		for (let e of i) e.remove();
		i.length = 0;
	});
}
// src/composables/useResumeReporter.ts
var p1 = "phlix.deviceId", m1 = 15e3;
function h1(e) {
	return e instanceof ei && (e.status === 401 || e.status === 404);
}
function g1() {
	if (typeof localStorage > "u") return "web";
	try {
		let e = localStorage.getItem(p1);
		return e || (e = typeof crypto < "u" && typeof crypto.randomUUID == "function" ? crypto.randomUUID() : `web-${Date.now()}-${Math.random().toString(36).slice(2)}`, localStorage.setItem(p1, e)), e;
	} catch {
		return "web";
	}
}
function _1() {
	let e = ca(), t = Y(), n = g1(), r = null, i = 0, a = !1, o = null;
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
		if (!(a || !n && l - i < m1)) {
			a = !0;
			try {
				let n = await s();
				if (!n) return;
				await t.client.post(`/api/v1/sessions/${encodeURIComponent(n)}/progress`, {
					media_item_id: c.id,
					position_ticks: Math.floor(e.position * la),
					duration_ticks: Math.floor(e.duration * la),
					is_paused: !e.playing
				}), i = l;
			} catch (e) {
				h1(e) && (r = null);
			} finally {
				a = !1;
			}
		}
	}
	let l = F(() => Math.floor(e.position), () => void c()), u = F(() => e.playing, () => void c(!0)), d = F(() => t.isLoggedIn, (e) => {
		e || (r = null);
	});
	return m() && S(() => {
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
				h1(e) && (r = null);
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
					position_ticks: Math.floor(i.position * la),
					duration_ticks: Math.floor(i.duration * la),
					is_paused: !i.playing
				});
			} catch (e) {
				h1(e) && (r = null);
			}
		}
	};
}
// src/composables/spatial-nav.ts
function e0(e) {
	return {
		x: (e.left + e.right) / 2,
		y: (e.top + e.bottom) / 2
	};
}
var t0 = .5, n0 = 2, r0 = 1e6;
function i0(e, t, n, r) {
	return e < r && n < t;
}
function a0(e, t, n) {
	let r = e0(e), i = null, a = 1e400;
	for (let o of n) {
		let n = e0(o.rect), s, c, l;
		switch (t) {
			case "right":
				if (n.x <= r.x + t0) continue;
				s = n.x - r.x, c = Math.abs(n.y - r.y), l = i0(e.top, e.bottom, o.rect.top, o.rect.bottom);
				break;
			case "left":
				if (n.x >= r.x - t0) continue;
				s = r.x - n.x, c = Math.abs(n.y - r.y), l = i0(e.top, e.bottom, o.rect.top, o.rect.bottom);
				break;
			case "down":
				if (n.y <= r.y + t0) continue;
				s = n.y - r.y, c = Math.abs(n.x - r.x), l = i0(e.left, e.right, o.rect.left, o.rect.right);
				break;
			case "up":
				if (n.y >= r.y - t0) continue;
				s = r.y - n.y, c = Math.abs(n.x - r.x), l = i0(e.left, e.right, o.rect.left, o.rect.right);
		}
		let u = s + n0 * c;
		l && (u -= r0), (u < a || u === a && (i === null || o.id < i.id)) && (a = u, i = o);
	}
	return i;
}
// src/composables/useSpatialNav.ts
var o0 = {
	up: ["ArrowUp"],
	down: ["ArrowDown"],
	left: ["ArrowLeft"],
	right: ["ArrowRight"]
};
function s0(e) {
	return {
		left: e.left,
		top: e.top,
		right: e.right,
		bottom: e.bottom
	};
}
function c0(e) {
	return e.width <= 0 && e.height <= 0;
}
function l0() {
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
function u0(e = {}) {
	let t = {
		...o0,
		...e.keymap
	};
	function n() {
		let e = [], t = /* @__PURE__ */ new Map(), n = 0;
		for (let r of Q) {
			let i = r.getBoundingClientRect();
			if (c0(i)) continue;
			let a = String(n++);
			e.push({
				id: a,
				rect: s0(i)
			}), t.set(a, r);
		}
		return {
			candidates: e,
			byId: t
		};
	}
	function r(e) {
		let t = /* @__PURE__ */ new Set();
		for (let n of Q) e.contains(n) && t.add(n);
		for (let n of oe(e)) t.add(n);
		let n = [], r = /* @__PURE__ */ new Map(), i = 0;
		for (let e of t) {
			let t = e.getBoundingClientRect();
			if (c0(t)) continue;
			let a = String(i++);
			n.push({
				id: a,
				rect: s0(t)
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
			if (!c0(e)) return s0(e);
		}
		if (t && Q.has(t)) {
			let e = t.getBoundingClientRect();
			if (!c0(e)) return s0(e);
		}
		if (t && t !== document.body && t !== document.documentElement) {
			let e = t.getBoundingClientRect();
			if (!c0(e) && function(e) {
				return typeof window > "u" ? !1 : e.left < window.innerWidth && e.right > 0 && e.top < window.innerHeight && e.bottom > 0;
			}(s0(e))) return s0(e);
		}
		return null;
	}
	function a(t, a = null) {
		let { candidates: o, byId: s } = a ? r(a) : n();
		if (o.length === 0) return e.onEdge?.(t), !1;
		let c = i(a);
		if (!c) return e.onEdge?.(t), !1;
		let l = typeof document < "u" ? document.activeElement : null, u = a0(c, t, l ? o.filter((e) => s.get(e.id) !== l) : o);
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
		if (!j(e.enabled ?? !1) || t.defaultPrevented || t.ctrlKey || t.metaKey || t.altKey || cc(t.target)) return;
		let n = document.activeElement?.closest("[data-focus-trap]") ?? t.target?.closest?.("[data-focus-trap]"), r = o(t.key);
		r && a(r, n) && t.preventDefault();
	}
	return x(() => {
		typeof document < "u" && document.addEventListener("keydown", s);
	}), b(() => {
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
			l0()[0]?.focus();
		},
		layerDepth: () => se.depth(),
		clearLayerFocus: () => se.clear(),
		registry: Q
	};
}
var d0 = /^[A-Za-z][A-Za-z0-9_-]*$/;
function f0(e) {
	let t = e.tagName.toLowerCase(), n = e.parentElement;
	if (!n) return t;
	let r = 0, i = 0;
	for (let t of n.children) t.tagName === e.tagName && (r += 1, t === e && (i = r));
	return r > 1 ? `${t}:nth-of-type(${i})` : t;
}
function p0() {
	if (typeof document > "u") return null;
	let e = document.activeElement;
	if (!(e instanceof HTMLElement) || e === document.body || e === document.documentElement) return null;
	if (e.id && d0.test(e.id)) return `#${e.id}`;
	let t = [], n = e;
	for (; n && n !== document.body;) {
		if (t.unshift(f0(n)), n.id && d0.test(n.id)) return "#" + n.id + (t.length > 1 ? " > " + t.slice(1).join(" > ") : "");
		n = n.parentElement;
	}
	return t.length > 0 ? t.join(" > ") : null;
}
function m0(e) {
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
var h0 = /Macintosh|Mac OS X|iPhone|iPad|iPod/;
function g0(e) {
	return function(e) {
		let t = e ?? (typeof navigator < "u" ? navigator.userAgent : "");
		return h0.test(t);
	}(e) ? "⌘K" : "Ctrl+K";
}
// src/app/PhlixApp.vue?vue&type=script&setup=true&lang.ts
var _0 = ["src", "alt"], ev = { class: "brand-wordmark" }, tv = {
	key: 1,
	class: "brand-tagline"
}, nv = ["aria-expanded"], rv = /*#__PURE__*/ q(/* @__PURE__ */ p({
	__name: "PhlixApp",
	setup(t) {
		ls();
		let n = ps(), r = ie(), a = re(), { t: p } = W(), m = Z(), g = us(), _ = i(() => a.meta?.fullBleed === !0 && g.theaterActive);
		if (s1(), typeof window < "u") {
			let e = () => {
				m.warning(p("auth.sessionExpired"));
				let e = r.currentRoute.value;
				e.name !== "login" && r.hasRoute("login") && r.replace({
					name: "login",
					query: { redirect: e.fullPath }
				});
			};
			window.addEventListener("phlix:auth-expired", e), S(() => window.removeEventListener("phlix:auth-expired", e));
		}
		let y = f(() => import("./CommandPalette-DWClAXpV.js"));
		function b(e) {
			r.push({
				name: "player",
				params: { id: e }
			});
		}
		let x = h("phlixConfig", null), T = J(), E = x?.spatialNav;
		u0({
			enabled: E ? () => j(E.enabled ?? !0) : () => T.tv,
			keymap: E?.keymap,
			onEdge: E?.onEdge
		}), f1(l1({
			imageOrigin: x?.imageOrigin ?? null,
			apiBase: x?.apiBase ?? null,
			documentOrigin: typeof window < "u" ? window.location.origin : null
		}));
		let O = Y(), N = ir(), P = i(() => sh(x));
		F(() => O.isLoggedIn && P.value, (e) => {
			e && N.load();
		}, { immediate: !0 });
		let R = x?.features?.resumeSync ?? x?.app !== "hub", { syncResume: ee } = tc();
		F(() => O.isLoggedIn, (e) => {
			e && R && ee();
		}, { immediate: !0 }), w("resumeReporter", _1());
		let B = i(() => x?.branding ?? {}), ne = i(() => B.value.wordmark ?? "Phlix"), V = ec();
		function ae(e) {
			if (!V.loaded) return !1;
			let t = Array.isArray(e) ? e : [e];
			return V.items.some((e) => t.includes(e.type));
		}
		function U(e) {
			return (!e.requiresAdmin || O.isAdmin) && (!e.requiresLibraryType || ae(e.requiresLibraryType));
		}
		let oe = i(() => (x?.menu ?? []).filter((e) => U(e)));
		function se(e) {
			return (e.children ?? []).filter((e) => U(e));
		}
		function ce(e) {
			if (e.to) {
				r.push(e.to);
				return;
			}
			let t = e.href ? lc(e.href) : void 0;
			t && (e.target === "_blank" ? window.open(t, "_blank", "noopener,noreferrer") : window.location.assign(t));
		}
		let le = i(() => {
			var e = x;
			return e?.home ?? ch(e);
		}), G = i(() => ch(x)), ue = i(() => (x?.menu ?? []).some((e) => e.libraryLinks || e.requiresLibraryType || (e.children ?? []).some((e) => e.requiresLibraryType))), q = to();
		return F(() => O.isLoggedIn && ue.value ? q.value : null, (e) => {
			e !== null && V.load(e);
		}, { immediate: !0 }), (t, r) => (C(), o(th, { class: v({ "shell--flush": _.value }) }, {
			logo: I(() => [L((C(), o(M(z), {
				to: le.value,
				class: "brand"
			}, {
				default: I(() => [
					B.value.logoSrc ? (C(), c("img", {
						key: 0,
						src: B.value.logoSrc,
						alt: B.value.logoAlt ?? ne.value,
						class: "brand-logo"
					}, null, 8, _0)) : s("", !0),
					l("span", ev, [u(A(ne.value), 1), r[1] ||= l("span", { class: "brand-dot" }, ".", -1)]),
					B.value.tagline ? (C(), c("span", tv, A(B.value.tagline), 1)) : s("", !0)
				]),
				_: 1
			}, 8, ["to"])), [[M($)]])]),
			nav: I(() => [oe.value.length ? (C(!0), c(e, { key: 0 }, D(oe.value, (t) => (C(), c(e, { key: t.id }, [se(t).length ? (C(), o(sa, {
				key: 0,
				items: function(e) {
					return se(e).map((e) => ({
						key: e.id,
						label: e.label,
						disabled: !(e.to || e.href && lc(e.href)),
						onClick: () => ce(e)
					}));
				}(t)
			}, {
				default: I(({ open: e }) => [L((C(), c("button", {
					type: "button",
					class: v(["nav-link nav-link--group", { "nav-link--group-open": e }]),
					"aria-haspopup": "menu",
					"aria-expanded": e ? "true" : "false"
				}, [t.icon ? (C(), o(K, {
					key: 0,
					name: t.icon,
					class: "nav-link-icon"
				}, null, 8, ["name"])) : s("", !0), u(" " + A(t.label), 1)], 10, nv)), [[M($)]])]),
				_: 2
			}, 1032, ["items"])) : function(e) {
				return !!e.children?.length;
			}(t) ? s("", !0) : (C(), c(e, { key: 1 }, [L((C(), o(k(t.href ? "a" : M(z)), {
				to: t.href ? void 0 : t.to,
				href: t.href ? M(lc)(t.href) : void 0,
				target: t.href ? t.target : void 0,
				rel: t.href && t.target === "_blank" ? "noopener noreferrer" : void 0,
				class: "nav-link"
			}, {
				default: I(() => [t.icon ? (C(), o(K, {
					key: 0,
					name: t.icon,
					class: "nav-link-icon"
				}, null, 8, ["name"])) : s("", !0), u(" " + A(t.label), 1)]),
				_: 2
			}, 1032, [
				"to",
				"href",
				"target",
				"rel"
			])), [[M($)]]), (C(!0), c(e, null, D(t.libraryLinks ? M(V).items : [], (e) => L((C(), o(M(z), {
				key: `${t.id}-${e.id}`,
				to: {
					name: "library",
					params: { id: e.id }
				},
				class: "nav-link nav-link--sub"
			}, {
				default: I(() => [u(A(e.name), 1)]),
				_: 2
			}, 1032, ["to"])), [[M($)]])), 128))], 64))], 64))), 128)) : (C(), c(e, { key: 1 }, [
				L((C(), o(M(z), {
					to: le.value,
					class: "nav-link"
				}, {
					default: I(() => [u(A(M(p)("shell.browse")), 1)]),
					_: 1
				}, 8, ["to"])), [[M($)]]),
				L((C(), o(M(z), {
					to: `${G.value}/recommendations`,
					class: "nav-link"
				}, {
					default: I(() => [u(A(M(p)("shell.recommendations")), 1)]),
					_: 1
				}, 8, ["to"])), [[M($)]]),
				L((C(), o(M(z), {
					to: `${G.value}/explore`,
					class: "nav-link"
				}, {
					default: I(() => [u(A(M(p)("shell.explore")), 1)]),
					_: 1
				}, 8, ["to"])), [[M($)]]),
				L((C(), o(M(z), {
					to: `${G.value}/syncplay`,
					class: "nav-link"
				}, {
					default: I(() => [u(A(M(p)("syncplay.syncPlay")), 1)]),
					_: 1
				}, 8, ["to"])), [[M($)]]),
				L((C(), o(M(z), {
					to: `${G.value}/music`,
					class: "nav-link"
				}, {
					default: I(() => [u(A(M(p)("music.nav")), 1)]),
					_: 1
				}, 8, ["to"])), [[M($)]]),
				L((C(), o(M(z), {
					to: `${G.value}/playlists`,
					class: "nav-link"
				}, {
					default: I(() => [u(A(M(p)("shell.playlists")), 1)]),
					_: 1
				}, 8, ["to"])), [[M($)]]),
				L((C(), o(M(z), {
					to: `${G.value}/settings`,
					class: "nav-link"
				}, {
					default: I(() => [u(A(M(p)("shell.settings")), 1)]),
					_: 1
				}, 8, ["to"])), [[M($)]])
			], 64))]),
			actions: I(() => [
				L(d(H, {
					name: "search",
					label: M(p)("shell.openCommandPalette", { chord: M(g0)() }),
					variant: "ghost",
					onClick: r[0] ||= (e) => M(n).openPalette()
				}, null, 8, ["label"]), [[M($)]]),
				d(oh),
				M(O).isAdmin ? (C(), o(fs, { key: 0 })) : s("", !0),
				d(tg)
			]),
			default: I(() => [
				_.value ? s("", !0) : (C(), o(ih, { key: 0 })),
				d(M(te)),
				M(N).gateOpen || M(N).arming && !M(N).loaded ? (C(), o(a_, { key: 1 })) : s("", !0),
				M(n).open ? (C(), o(M(y), { key: 2 })) : s("", !0),
				M(O).isLoggedIn ? (C(), o(g_, {
					key: 3,
					onExpand: b
				})) : s("", !0),
				d(o1)
			]),
			_: 1
		}, 8, ["class"]));
	}
}), [["__scopeId", "data-v-81dab4d6"]]), iv = { class: "phlix-not-found" }, av = /*#__PURE__*/ q(/* @__PURE__ */ p({
	__name: "NotFoundPage",
	setup(e) {
		let { t } = W(), n = ie();
		function r() {
			n.hasRoute("browse") ? n.replace({ name: "browse" }) : n.replace("/");
		}
		return (e, n) => (C(), c("div", iv, [d(uc, {
			icon: "search",
			title: M(t)("notFound.title"),
			description: M(t)("notFound.description")
		}, {
			actions: I(() => [d(X, {
				variant: "solid",
				size: "sm",
				onClick: r
			}, {
				default: I(() => [u(A(M(t)("notFound.goHome")), 1)]),
				_: 1
			})]),
			_: 1
		}, 8, ["title", "description"])]));
	}
}), [["__scopeId", "data-v-c6233715"]]), ov = "1.1.2", sv = null, cv = [
	"login",
	"signup",
	"connect"
], lv = /dynamically imported module|importing a module script failed|preload css|loading chunk|chunkloaderror/i;
function uv(e, t, n = !1, r = { name: "browse" }) {
	let i = typeof e.name == "string" ? e.name : "";
	return cv.includes(i) || e.meta?.public === !0 ? !0 : t ? e.meta?.requiresAdmin === !0 && !n ? r : !0 : {
		name: "login",
		query: e.fullPath ? { redirect: e.fullPath } : {}
	};
}
var dv = "mcp-tokens", fv = "mcp-tokens", pv = "/app", mv = "/player/:id";
function hv(e = pv, t) {
	return {
		id: dv,
		label: pe(t)("nav.mcpTokens"),
		icon: "key",
		to: `${e}/${fv}`
	};
}
var gv = "library", _v = "music", ey = "music";
function ty(e, t, n = !0) {
	return e.name === _v || e.name !== gv || !n || t !== ey ? null : { name: _v };
}
function ny(e, t) {
	var n;
	let r = e.meta?.title;
	if (typeof r == "string" && r) return t(r);
	let i = (n = typeof e.name == "string" ? e.name : "") ? sv?.(n) ?? null : null;
	return i ? t("shell.navAdminGroup", { label: i }) : null;
}
function ry(e, t) {
	if (e !== "hub" || t === null || t === "") return "";
	let n;
	try {
		n = new URL(t);
	} catch {
		return console.warn(`[phlix-ui] mediaDirectBaseFor: rejected currentServerUrl (${t}) — not an absolute URL (phlix-ui-shell-044); media falls back to the relay/api base.`), "";
	}
	return n.protocol !== "https:" && n.protocol !== "http:" ? (console.warn(`[phlix-ui] mediaDirectBaseFor: rejected currentServerUrl (${t}) — scheme ${n.protocol} is not https:/http: (phlix-ui-shell-044); media falls back to the relay/api base.`), "") : t.replace(/\/+$/, "");
}
function iy(e) {
	let t = e.routerBase ?? "/app", n = [
		{
			path: t === "" ? "/" : t,
			name: "browse",
			meta: { title: "shell.browse" },
			component: () => import("./BrowsePage-CUKwT1Ba.js")
		},
		{
			path: `${t}/media/:id`,
			name: "media",
			component: () => import("./MediaDetailPage-It22gzku.js")
		},
		{
			path: `${t}/media/:id/season/:season`,
			name: "season",
			component: () => import("./SeasonPage-DTzWhTML.js")
		},
		{
			path: `${t}/library/:id`,
			name: "library",
			component: () => import("./LibraryPage-Dr1-Goue.js")
		},
		{
			path: `${t}${mv}`,
			name: "player",
			meta: { fullBleed: !0 },
			component: () => import("./PlayerPage-B6EvzZyJ.js")
		},
		{
			path: `${t}/login`,
			name: "login",
			meta: { title: "auth.loginTitle" },
			component: () => import("./LoginPage-CWLj-5b9.js")
		},
		{
			path: `${t}/signup`,
			name: "signup",
			meta: { title: "auth.signupTitle" },
			component: () => import("./SignupPage-EpUZhJbn.js")
		},
		{
			path: `${t}/connect`,
			name: "connect",
			meta: { title: "connect.title" },
			component: () => import("./ConnectPage-DASdp5cE.js")
		},
		{
			path: `${t}/settings`,
			name: "settings",
			meta: { title: "settings.title" },
			component: () => import("./SettingsPage-BQhKrXdl.js")
		},
		{
			path: `${t}/explore`,
			name: "explore",
			meta: { title: "explore.title" },
			component: () => import("./ExplorePage-COE-gJ69.js")
		},
		{
			path: `${t}/recommendations`,
			name: "recommendations",
			meta: { title: "recommendations.title" },
			component: () => import("./RecommendationsPage-BnJ_cOD5.js")
		},
		{
			path: `${t}/history`,
			name: "history",
			meta: { title: "history.title" },
			component: () => import("./WatchHistoryPage-Cbj7XBfO.js")
		},
		{
			path: `${t}/syncplay`,
			name: "syncplay",
			meta: { title: "syncplay.syncPlay" },
			component: () => import("./SyncPlayPage-CpmKLca9.js")
		},
		{
			path: `${t}/music`,
			name: "music",
			meta: { title: "music.title" },
			component: () => import("./MusicLibraryPage-BX2lUAVu.js")
		},
		{
			path: `${t}/parental`,
			name: "parental",
			meta: { title: "parental.title" },
			component: () => import("./ParentalControlsPage-MY-JH193.js")
		},
		{
			path: `${t}/profiles`,
			name: "profiles",
			meta: { title: "profiles.manageTitle" },
			component: () => import("./ProfilesPage-CebSCbtg.js")
		},
		{
			path: `${t}/playlists`,
			name: "playlists",
			component: () => import("./PlaylistsPage-BjudyREA.js")
		},
		{
			path: `${t}/playlists/:id`,
			name: "playlist",
			component: () => import("./PlaylistDetailPage-CQiQex5L.js")
		}
	];
	return e.app === "hub" && n.push({
		path: `${t}/${fv}`,
		name: dv,
		meta: { title: "mcpTokens.title" },
		component: () => import("./McpTokensPage-D_GvH2uv.js")
	}), e.extraRoutes && n.push(...e.extraRoutes), n.push({
		path: `${t}/:pathMatch(.*)*`,
		name: "catchall",
		component: av
	}), n;
}
function ay(e) {
	typeof window < "u" && (window.__PHLIX_UI_VERSION__ = ov);
	let t = typeof window < "u" ? window.__PHLIX__ : void 0, n = {
		...typeof window < "u" && window.__PHLIX__ ? window.__PHLIX__ : {
			app: "server",
			apiBase: "",
			routerBase: pv,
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
	}), li(n.deviceHeaders ?? {}), _i(n.tokenStore ?? null);
	try {
		r = (typeof window > "u" ? null : window.localStorage.getItem("phlix.connection.apiBase")) || n.apiBase || "";
	} catch {
		r = n.apiBase || "";
	}
	ct(r), ro(n.defaultTheme, n.defaultTv);
	let o = E(typeof document < "u" && document.documentElement.getAttribute("data-tv") === "true"), s = n.spatialNav !== void 0;
	o.value && n.spatialNav === void 0 && (n.spatialNav = { enabled: () => o.value });
	let c = /* @__PURE__ */ new Map();
	sl(n.branding?.wordmark), le(n.locale);
	let l = pe(n.messages), u = ee();
	if (!an()) {
		let e = J(u);
		n.defaultTheme && (e.theme = n.defaultTheme), n.defaultTv !== void 0 && (e.tv = n.defaultTv);
	}
	let d = B({
		history: ne(),
		routes: iy(n),
		scrollBehavior(e, t, n) {
			if (o.value && n !== null) {
				let t = c.get(e.fullPath);
				t !== void 0 && m0(t);
			}
			return n ?? { top: 0 };
		}
	}), f = n.home ? { path: n.home } : { name: "browse" }, p = _c(u);
	if (p.configure(n.onConnectionChange ?? null), n.hubRelay) try {
		tr(n.hubRelay);
	} catch (e) {
		console.warn("[phlix-ui] hub relay bootstrap failed — continuing without the relay.", e);
	}
	let m = () => p.apiBase || n.apiBase, h = fc(u), g = i(() => function(e, t, n) {
		return e === "hub" && n ? `${t}/api/v1/servers/${n}/proxy` : t;
	}(n.app, m(), h.currentServerId)), _ = i(() => ry(n.app, h.currentServerUrl));
	function v(e) {
		if (e.name !== gv) return !0;
		let t = e.params.id, n = Array.isArray(t) ? t[0] : t;
		if (!n) return !0;
		let r = ec(u);
		return r.loaded ? ty(e, r.byId(n)?.type, d.hasRoute(_v)) ?? !0 : (r.load(g.value).catch(() => void 0), !0);
	}
	d.beforeEach(async (e, t) => {
		if (o.value && t.matched.length > 0) {
			let e = p0();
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
		let i = Y(u), a;
		return e.meta?.requiresAdmin === !0 ? i.isLoggedIn === !0 && i.user === null ? (a = uv(e, !0, !0, f), i.init().then(() => {
			if (d.currentRoute.value.fullPath !== e.fullPath) return;
			let t = uv(e, i.isLoggedIn, i.isAdmin, f);
			t !== !0 && d.replace(t).catch(() => void 0);
		}).catch(() => void 0)) : (await i.init(), a = uv(e, i.isLoggedIn, i.isAdmin, f)) : i.isLoggedIn === !0 ? (i.init().catch(() => void 0), a = uv(e, !0, !1, f)) : (await i.init(), a = uv(e, i.isLoggedIn, i.isAdmin, f)), a === !0 ? v(e) : a;
	}), d.afterEach((e) => {
		cl(ny(e, l));
	});
	let y = !1, b = !1;
	d.onError((e) => {
		(typeof e == "string" ? lv.test(e) : e instanceof Error && lv.test(e.message)) && (y || (y = !0, console.warn("[phlix-ui] Route chunk failed to load — a reload fetches the current version.", e)), typeof window > "u" || b || (b = !0, Z(u).show({
			message: l("shell.chunkLoadFailed"),
			tone: "warning",
			duration: 0,
			action: {
				label: l("shell.reload"),
				onClick: () => window.location.reload()
			}
		})));
	});
	let x = a(rv);
	if (x.provide("apiBase", i(() => m())), x.provide("mediaApiBase", g), x.provide("mediaDirectBase", _), x.provide("loginPath", i(() => `${n.routerBase ?? "/app"}/login`)), x.provide(hs, n.commands ?? []), x.provide("phlixConfig", n), x.use(u), x.provide("auth", Y(u)), x.use(d), ac(x), ic(!!n.spatialNav), !s) {
		let e = J(u), t = F(() => e.tv, (e) => {
			o.value = e, ic(e), e || Q.clear();
		}), n = x.unmount;
		x.unmount = () => {
			t(), ic(!1), Q.clear(), n();
		};
	}
	let S = n.hubRelay;
	if (S) {
		let e = Y(u), t = F(() => e.accessToken, (e) => {
			if (e === null) mn();
			else if (fn() === null) try {
				tr(S);
			} catch (e) {
				console.warn("[phlix-ui] hub relay re-open failed — continuing without the relay.", e);
			}
		}), n = x.unmount;
		x.unmount = () => {
			t(), mn(), n();
		};
	}
	let C = F(() => p.apiBase, () => ct(m())), w = x.unmount;
	return x.unmount = () => {
		C(), w();
	}, x;
}
// src/components/ui/Reveal.vue
var oy = /*#__PURE__*/ q(/* @__PURE__ */ p({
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
		let t = e, n = E(null), r = E(!1), i = E(!1), a = null, s = typeof window < "u" && typeof window.matchMedia == "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		return x(() => {
			s ? r.value = !0 : t.whenVisible && typeof IntersectionObserver < "u" ? (a = new IntersectionObserver((e) => {
				e.some((e) => e.isIntersecting) && (r.value = !0, a?.disconnect(), a = null);
			}, { threshold: .1 }), n.value && a.observe(n.value)) : requestAnimationFrame(() => requestAnimationFrame(() => r.value = !0));
		}), b(() => {
			a?.disconnect(), a = null;
		}), (t, a) => (C(), o(k(e.tag), {
			ref_key: "el",
			ref: n,
			class: v(["phlix-reveal", {
				"is-revealed": r.value,
				"is-settled": i.value
			}]),
			style: y({
				"--reveal-delay": `${e.delay}ms`,
				"--reveal-y": `${e.y}px`
			}),
			onTransitionend: a[0] ||= (e) => i.value = !0
		}, {
			default: I(() => [O(t.$slots, "default", {}, void 0, !0)]),
			_: 3
		}, 40, ["class", "style"]));
	}
}), [["__scopeId", "data-v-9ef4ad05"]]), sy = /*#__PURE__*/ q(/* @__PURE__ */ p({
	__name: "PageTransition",
	props: { mode: { default: "fade" } },
	setup(e) {
		return (t, r) => (C(), o(n, {
			name: `phlix-page-${e.mode}`,
			mode: "out-in"
		}, {
			default: I(() => [O(t.$slots, "default", {}, void 0, !0)]),
			_: 3
		}, 8, ["name"]));
	}
}), [["__scopeId", "data-v-06639673"]]), cy = { class: "phlix-help-popover" }, ly = [
	"aria-expanded",
	"aria-controls",
	"aria-label"
], uy = { class: "phlix-help-popover__header" }, dy = { class: "phlix-help-popover__title" }, fy = { class: "phlix-help-popover__body" }, py = /*#__PURE__*/ q(/* @__PURE__ */ p({
	__name: "HelpPopover",
	props: /*@__PURE__*/ g({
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
		let { t: r } = W(), a = e, u = `phlix-help-popover-${N()}`, f = i(() => a.fieldLabel ? r("common.helpFor", { field: a.fieldLabel }) : r("common.help")), p = P(e, "open"), m = E(null), h = E(null), { style: g, updatePosition: v } = rm(m, h, {
			gap: 6,
			fallbackWidth: 320,
			fallbackHeight: 200
		}, p);
		function x() {
			p.value = !1, m.value?.focus();
		}
		function S() {
			p.value ? x() : p.value || (p.value = !0, _(() => {
				v(), h.value?.querySelector("button,[contenteditable]")?.focus?.();
			}));
		}
		function w(e) {
			p.value && m.value && h.value && !m.value.contains(e.target) && !h.value.contains(e.target) && x();
		}
		return F(p, (e) => {
			e ? document.addEventListener("pointerdown", w, !0) : document.removeEventListener("pointerdown", w, !0);
		}, { immediate: !0 }), b(() => {
			document.removeEventListener("pointerdown", w, !0);
		}), U(h, p, {
			lockScroll: !1,
			onEscape: () => (x(), !0)
		}), (i, a) => (C(), c("span", cy, [l("button", {
			ref_key: "triggerEl",
			ref: m,
			type: "button",
			class: "phlix-help-popover__trigger",
			"aria-expanded": p.value,
			"aria-controls": p.value ? u : void 0,
			"aria-label": f.value,
			onClick: S
		}, [d(K, {
			name: "info",
			size: .9
		}), a[0] ||= l("span", { class: "phlix-help-popover__badge" }, "?", -1)], 8, ly), (C(), o(t, { to: "body" }, [d(n, { name: "phlix-help-popover" }, {
			default: I(() => [p.value ? (C(), c("div", {
				key: 0,
				id: u,
				ref_key: "panelEl",
				ref: h,
				class: "phlix-help-popover__panel",
				style: y(M(g)),
				role: "dialog",
				"aria-modal": "false"
			}, [l("header", uy, [l("span", dy, A(e.title ?? M(r)("help.defaultTitle")), 1), d(H, {
				name: "x",
				label: M(r)("common.close"),
				size: "sm",
				class: "phlix-help-popover__close",
				onClick: x
			}, null, 8, ["label"])]), l("div", fy, [d(nm, {
				text: e.helpText,
				links: e.helpLinks
			}, null, 8, ["text", "links"])])], 4)) : s("", !0)]),
			_: 1
		})]))]));
	}
}), [["__scopeId", "data-v-01f8fdf8"]]), my = ["aria-label", "role"], hy = {
	key: 1,
	class: "rating-badge__no-rating"
}, gy = /*#__PURE__*/ q(/* @__PURE__ */ p({
	__name: "RatingBadge",
	props: {
		rating: {},
		maxStars: { default: 5 },
		size: { default: "md" }
	},
	setup(t) {
		let { t: n } = W(), r = t, a = i(() => r.rating === null ? 0 : Math.round(r.rating / 10 * r.maxStars)), s = i(() => r.rating !== null), l = i(() => `rating-badge--${r.size}`), u = i(() => r.rating === null ? n("rating.none") : n("rating.outOfTen", { score: r.rating.toFixed(1) }));
		return (r, i) => (C(), c("div", {
			class: v(["rating-badge", [l.value, { "is-unrated": !s.value }]]),
			"aria-label": u.value,
			role: s.value ? "img" : void 0
		}, [s.value ? (C(!0), c(e, { key: 0 }, D(t.maxStars, (e) => (C(), o(K, {
			key: e,
			name: "star",
			class: v(["rating-badge__star", { "is-filled": e <= a.value }])
		}, null, 8, ["class"]))), 128)) : (C(), c("span", hy, A(M(n)("rating.none")), 1))], 10, my));
	}
}), [["__scopeId", "data-v-c160b8ff"]]), _y = { class: "user-rating-picker__signin" }, e2 = [
	"disabled",
	"aria-label",
	"onMouseenter",
	"onClick"
], t2 = /*#__PURE__*/ q(/* @__PURE__ */ p({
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
		let { t: r } = W(), a = t, u = n, f = Y(), p = Z(), m = E(null), h = E(!1), g = to();
		function _() {
			return new na({ baseUrl: g.value });
		}
		let y = i(() => !h.value || m.value === null ? a.modelValue : m.value / a.size * 10), b = i(() => y.value === null ? 0 : Math.round(y.value / 10 * a.size)), x = i(() => f.isLoggedIn), S = E(!1);
		function w() {
			h.value = !1, m.value = null;
		}
		async function T(e) {
			if (a.readonly || !x.value || S.value) return;
			let t = Math.round(e / a.size * 10 * 10) / 10;
			S.value = !0;
			try {
				await _().post(`/api/v1/media/${encodeURIComponent(a.mediaId)}/ratings`, {
					source: "user",
					type: "user",
					score: t
				}), u("update:modelValue", t), p.success(r("rating.saved"));
			} catch {
				p.error(r("itemActions.ratingSaveError"));
			} finally {
				S.value = !1, h.value = !1, m.value = null;
			}
		}
		return (n, i) => (C(), c("div", {
			class: v(["user-rating-picker", { "is-readonly": t.readonly }]),
			onMouseleave: w
		}, [x.value ? (C(), c(e, { key: 1 }, [(C(!0), c(e, null, D(t.size, (e) => (C(), c("button", {
			key: e,
			type: "button",
			class: v(["user-rating-picker__star", {
				"is-filled": e <= b.value,
				"is-hovered": h.value && e <= m.value
			}]),
			disabled: t.readonly || S.value,
			"aria-label": M(r)("rating.rateStar", {
				star: e,
				max: t.size
			}),
			onMouseenter: (t) => function(e) {
				!a.readonly && x.value && (h.value = !0, m.value = e);
			}(e),
			onClick: (t) => T(e)
		}, [d(K, { name: "star" })], 42, e2))), 128)), S.value ? (C(), o(K, {
			key: 0,
			name: "spinner",
			class: "user-rating-picker__spinner"
		})) : s("", !0)], 64)) : (C(), c(e, { key: 0 }, [d(K, {
			name: "lock",
			class: "user-rating-picker__lock"
		}), l("span", _y, A(M(r)("rating.signInToRate")), 1)], 64))], 34));
	}
}), [["__scopeId", "data-v-3b89fc61"]]), n2 = {
	name: "admin-dashboard",
	path: "dashboard",
	label: "nav.dashboard",
	icon: "speed",
	component: () => import("./DashboardPage-BZecW-WP.js")
}, r2 = {
	name: "admin-users",
	path: "users",
	label: "nav.users",
	icon: "user",
	component: () => import("./UsersPage-CY4Nf5yQ.js")
}, i2 = {
	name: "admin-logs",
	path: "logs",
	label: "nav.logs",
	icon: "list",
	component: () => import("./LogsPage-7KuQg5Ns.js")
}, a2 = {
	name: "admin-webhooks",
	path: "webhooks",
	label: "nav.webhooks",
	icon: "settings",
	component: () => import("./WebhooksPage-BsxjHnf-.js")
}, o2 = {
	name: "admin-webhook-logs",
	path: "webhook-logs",
	label: "nav.webhookLogs",
	icon: "list",
	component: () => import("./WebhookLogsPage-CuzfYKuy.js")
}, s2 = {
	name: "admin-services",
	path: "services",
	label: "nav.services",
	icon: "star",
	component: () => import("./ServicesPage-DngJH7fO.js")
}, c2 = {
	name: "admin-integrations",
	path: "integrations",
	label: "nav.integrations",
	icon: "settings",
	component: () => import("./IntegrationsPage-CbhQ55Tm.js")
}, l2 = {
	name: "admin-backup",
	path: "backup",
	label: "nav.backup",
	icon: "bookmark",
	component: () => import("./BackupPage-BN1ox7sz.js")
}, u2 = {
	name: "admin-cast",
	path: "cast-devices",
	label: "nav.castDevices",
	icon: "cast",
	component: () => import("./CastDevicesPage-C7k4REmc.js")
}, d2 = {
	name: "admin-dlna",
	path: "dlna",
	label: "nav.dlnaServer",
	icon: "monitor",
	component: () => import("./DlnaServerPage-BhwprORY.js")
}, f2 = {
	name: "admin-remote-access",
	path: "remote-access",
	label: "nav.remoteAccess",
	icon: "expand",
	component: () => import("./RemoteAccessPage-CB7Xuy_r.js")
}, p2 = {
	name: "admin-livetv",
	path: "livetv",
	label: "nav.liveTv",
	icon: "tv",
	component: () => import("./LiveTvPage-CwA05jlC.js")
}, m2 = {
	name: "admin-collections",
	path: "collections",
	label: "nav.collections",
	icon: "list",
	component: () => import("./CollectionsPage-DutojpH3.js")
}, h2 = {
	name: "admin-history",
	path: "history",
	label: "nav.watchHistory",
	icon: "film",
	component: () => import("./HistoryPage-zvKHGzvV.js")
}, g2 = {
	name: "admin-syncplay",
	path: "syncplay",
	label: "nav.syncPlay",
	icon: "play",
	component: () => import("./SyncPlayPage-Cq93dxSd.js")
}, _2 = {
	name: "admin-libraries",
	path: "libraries",
	label: "nav.libraries",
	icon: "image",
	component: () => import("./LibrariesPage-4GlPfZ7F.js")
}, e4 = {
	name: "admin-duplicates",
	path: "duplicates",
	label: "nav.duplicates",
	icon: "filter",
	component: () => import("./DuplicatesPage-xYVZ4F0w.js")
}, t4 = {
	name: "admin-plugins",
	path: "plugins",
	label: "nav.plugins",
	icon: "settings",
	component: () => import("./PluginsPage-D5XYeTwT.js")
}, n4 = {
	name: "admin-tasks",
	path: "tasks",
	label: "nav.tasks",
	icon: "refresh",
	component: () => import("./TasksPage-D2snlz1t.js")
}, r4 = {
	name: "admin-transcoding",
	path: "transcoding",
	label: "nav.transcoding",
	icon: "play",
	component: () => import("./TranscodingSettingsPage-D5jK0a6x.js")
}, i4 = {
	name: "admin-settings",
	path: "settings",
	label: "nav.settings",
	icon: "settings",
	component: () => import("./SettingsPage-CTcUZY_P.js")
}, a4 = {
	name: "admin-hub-dashboard",
	path: "dashboard",
	label: "nav.dashboard",
	icon: "speed",
	component: () => import("./HubDashboardPage-Cz3U2wd2.js")
}, o4 = {
	name: "admin-metrics",
	path: "metrics",
	label: "nav.serverTraffic",
	icon: "speed",
	component: () => import("./MetricsPage-CtqTmh0q.js").then((e) => e.t)
}, s4 = {
	name: "admin-audit-logs",
	path: "audit-logs",
	label: "nav.auditLogs",
	icon: "eye",
	component: () => import("./AuditLogsPage-Dimw1NP3.js")
}, c4 = {
	name: "admin-requests",
	path: "requests",
	label: "nav.requestQueue",
	icon: "list",
	component: () => import("./RequestsPage-Cad-Y_gr.js")
}, l4 = [
	n2,
	o4,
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
	p2,
	m2,
	h2,
	g2,
	_2,
	e4,
	t4,
	r4,
	n4,
	i4,
	a4,
	s4,
	c4
], u4 = null, d4 = null;
function f4(e, t) {
	return (t ? pe(t) : d4 ??= pe())(e);
}
function p4(e, t) {
	if (!e) return null;
	u4 ??= Object.fromEntries(l4.map((e) => [e.name, e.label]));
	let n = u4[e];
	return n === void 0 ? null : f4(n, t);
}
var m4 = [
	r2,
	i2,
	i4
], h4 = [
	n2,
	o4,
	a2,
	o2,
	s2,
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
	r4,
	n4
], g4 = [
	a4,
	o4,
	s4,
	c4
], _4 = [
	n2,
	o4,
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
	p2,
	m2,
	h2,
	g2,
	_2,
	e4,
	t4,
	r4,
	n4,
	i4
], e3 = [
	a4,
	o4,
	...m4,
	s4,
	c4
];
function t3(e = "/app", t = _4, n) {
	(function(e) {
		sv = e;
	})((e) => p4(e, n));
	let r = `${e}/admin`, i = t.map((e) => ({
		...e,
		label: f4(e.label, n)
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
		component: () => import("./AdminLayout-_P_rRTam.js"),
		props: {
			base: e,
			pages: i
		},
		children: a
	}];
}
function n3(e = "/app", t) {
	return t3(e, _4, t);
}
function r3(e = "/app", t) {
	return t3(e, e3, t);
}
function i3(e = "/app", t = _4, n) {
	let r = `${e}/admin`;
	return [{
		id: "admin",
		label: f4("nav.admin", n),
		icon: "settings",
		children: t.map((e) => ({
			id: e.name,
			label: f4(e.label, n),
			icon: e.icon,
			to: `${r}/${e.path}`
		}))
	}];
}
// src/components/ProfileImageSettings.vue?vue&type=script&setup=true&lang.ts
var a3 = { class: "pis" }, o3 = { class: "pis__group" }, s3 = { class: "pis__avatar-wrap" }, c3 = { class: "pis__avatar" }, l3 = ["src"], u3 = {
	key: 1,
	class: "pis__avatar-initials",
	"aria-hidden": "true"
}, d3 = {
	key: 0,
	class: "pis__pending"
}, f3 = { class: "pis__pending-name" }, p3 = { class: "pis__pending-size" }, m3 = { class: "pis__actions" }, h3 = 5242880, g3 = /*#__PURE__*/ q(/* @__PURE__ */ p({
	__name: "ProfileImageSettings",
	setup(e) {
		let { imgSrc: t } = lr(), n = [
			"image/png",
			"image/jpeg",
			"image/webp"
		], r = Y(), a = Z(), o = h("phlixConfig", null), { t: f } = W(), p = E(null), m = E(null), g = E(null), _ = E(!1), v = E(!1);
		function y() {
			g.value &&= (URL.revokeObjectURL(g.value), null);
		}
		b(y);
		function x(e) {
			let t = e.currentTarget.files?.[0] ?? null;
			t && (n.includes(t.type) ? t.size > h3 ? (a.error(f("profiles.avatarTooLarge")), S()) : (y(), m.value = t, g.value = URL.createObjectURL(t)) : (a.error(f("profiles.avatarInvalidType")), S()));
		}
		function S() {
			p.value && (p.value.value = ""), m.value = null;
		}
		function w() {
			y(), m.value = null, S();
		}
		let T = i(() => g.value ? g.value : r.user?.avatar_url ? r.user.avatar_url : null), D = i(() => {
			let e = (r.user?.name ?? r.user?.username ?? "").trim().split(/\s+/).filter(Boolean);
			return e.length === 0 ? "?" : e.length === 1 ? e[0].slice(0, 2).toUpperCase() : (e[0][0] + e[e.length - 1][0]).toUpperCase();
		}), O = i(() => r.user?.avatar_url != null);
		async function k() {
			if (m.value && !_.value) {
				_.value = !0;
				try {
					await r.uploadAvatar(m.value), a.success(f("profiles.avatarUpdated")), m.value = null;
				} catch (e) {
					a.error(op(e, f("profiles.avatarUploadFailed"), o?.locale));
				} finally {
					_.value = !1;
				}
			}
		}
		async function j() {
			if (!v.value) {
				v.value = !0;
				try {
					await r.deleteAvatar(), a.success(f("profiles.avatarRemoved")), w();
				} catch (e) {
					a.error(op(e, f("profiles.avatarRemoveFailed"), o?.locale));
				} finally {
					v.value = !1;
				}
			}
		}
		let N = i(() => _.value || v.value);
		return (e, n) => (C(), c("div", a3, [l("section", o3, [
			n[2] ||= l("h3", { class: "pis__title" }, "Profile Image", -1),
			l("div", s3, [l("div", c3, [T.value ? (C(), c("img", {
				key: 0,
				src: M(t)(T.value),
				alt: "Your profile image",
				class: "pis__avatar-img"
			}, null, 8, l3)) : (C(), c("span", u3, A(D.value), 1))]), m.value ? (C(), c("div", d3, [l("p", f3, A(m.value.name), 1), l("p", p3, A((m.value.size / 1024).toFixed(1)) + " KB", 1)])) : s("", !0)]),
			l("input", {
				ref_key: "fileInput",
				ref: p,
				type: "file",
				accept: "image/png,image/jpeg,image/webp",
				class: "pis__file-input",
				onChange: x
			}, null, 544),
			l("div", m3, [d(X, {
				variant: "solid",
				"left-icon": m.value ? "arrow-up" : "image",
				loading: _.value,
				disabled: N.value,
				onClick: n[0] ||= (e) => m.value ? k() : (p.value?.click(), void 0)
			}, {
				default: I(() => [u(A(m.value ? "Upload" : "Choose Image"), 1)]),
				_: 1
			}, 8, [
				"left-icon",
				"loading",
				"disabled"
			]), d(X, {
				variant: "ghost",
				"left-icon": (m.value, "x"),
				loading: v.value,
				disabled: N.value || !m.value && !O.value,
				onClick: n[1] ||= (e) => m.value ? w() : j()
			}, {
				default: I(() => [u(A(m.value ? "Cancel" : "Remove"), 1)]),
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
function _3(e, t) {
	let n = sp(), r = !1, i = e.currentRoute.value.name, a = e.currentRoute.value.path, o = () => {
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
// src/index.ts
var e6 = f(() => import("./MediaDetail-CvsPMnrh.js").then((e) => e.n)), t6 = f(() => import("./MetadataMatchModal-Dc6J_UOm.js").then((e) => e.n)), n6 = f(() => import("./FilterBar-B538K2-e.js").then((e) => e.n)), r6 = f(() => import("./LibraryScanPage-C04Cxj-_.js")), i6 = f(() => import("./MyServersPage-D57R-H4P.js")), a6 = f(() => import("./ServerDetailPage-DtbQcwBP.js")), o6 = f(() => import("./FederationPage-DhcFPvwo.js")), s6 = f(() => import("./FederationSharesPage-XJ8iC7Os.js")), c6 = f(() => import("./ManageSharesPage-CDs4wS94.js")), l6 = f(() => import("./SharedWithMePage-Cv6zt50G.js")), u6 = f(() => import("./RequestsPage-C7mpB_Hs.js")), d6 = f(() => import("./InviteLinksPage-CGq8dxhj.js")), f6 = f(() => import("./AcceptInvitePage-BpK3z47t.js")), p6 = f(() => import("./SearchPage-CncPxspB.js")), m6 = f(() => import("./SecuritySettingsPage-ChnjWk8m.js").then((e) => e.n)), h6 = f(() => import("./DeviceSessionsPage-Bo57YHTX.js").then((e) => e.n)), g6 = f(() => import("./MusicAlbumPage-CzTy_9Ge.js")), _6 = f(() => import("./MusicArtistsPage-4RgE1LUq.js")), eb = f(() => import("./MusicArtistPage-Dg0hagZU.js")), tb = f(() => import("./MusicTracksPage-t_eVJyKm.js")), nb = f(() => import("./MusicPlayerPage-BcFKqsDR.js")), rb = f(() => import("./BooksPage-BLmozRJi.js")), ib = f(() => import("./BookDetailPage-B7-fRcjb.js")), ab = f(() => import("./BookReaderPage-DvRnh65S.js")), ob = f(() => import("./AudiobooksPage-8gfe7oUp.js")), sb = f(() => import("./AudiobookDetailPage-BillbeC0.js")), cb = f(() => import("./AudiobookPlayerPage-DCAF2Ph-.js")), lb = f(() => import("./PhotoAlbumsPage-Cmz-RELq.js")), ub = f(() => import("./PhotoAlbumPage-H6s5KW8e.js")), db = f(() => import("./PhotoViewPage-CIVTe_Tz.js")), fb = f(() => import("./PhotoSlideshowPage-DDEh6SgI.js"));
export { ar as ACTIVE_PROFILE_KEY, cu as ALL_LOGS, f6 as AcceptInvitePage, hd as AdminBackupApi, gd as AdminCastApi, nf as AdminCollectionsApi, uu as AdminDashboardApi, _d as AdminDlnaServerApi, rf as AdminHistoryApi, tp as AdminHubDashboardApi, md as AdminIntegrationsApi, cf as AdminLibrariesApi, tf as AdminLiveTvApi, su as AdminLogsApi, ep as AdminMaintenanceApi, gl as AdminMetadataSourcesApi, hf as AdminPluginsApi, ef as AdminRemoteAccessApi, pd as AdminServicesApi, lf as AdminSettingsApi, af as AdminSyncPlayApi, cd as AdminUsersApi, dd as AdminWebhooksApi, na as ApiClient, ei as ApiError, ae as AppBackdrop, th as AppLayout, sb as AudiobookDetailPage, cb as AudiobookPlayerPage, ob as AudiobooksPage, gt as BUILT_IN_THEME_IDS, _l as Badge, ib as BookDetailPage, ab as BookReaderPage, rb as BooksPage, X as Button, il as CONNECTION_API_BASE_KEY, el as CONNECTION_CONFIRMED_ORIGIN_KEY, pc as CURRENT_SERVER_ID_KEY, dc as CURRENT_SERVER_NAME_KEY, fu as Card, nu as Chip, iu as Combobox, au as ConfirmDialog, hi as CookieTokenStore, on as DEFAULT_CAPTION_STYLE, _e as DEFAULT_MESSAGES, rn as DEFAULT_PREFERENCES, rd as DEFAULT_THROTTLE_BPS, h6 as DeviceSessionsPage, ai as ERROR_CATALOG_CODES, ra as ERROR_CATALOG_LOADERS, aa as ERROR_MESSAGES, oi as ERROR_TITLES, uc as EmptyState, sn as FOCUS_RING_MIN_CONTRAST, ce as FOCUS_TRAP_ATTR, o6 as FederationPage, s6 as FederationSharesPage, n6 as FilterBar, ia as GENERIC_ERROR_MESSAGE, gn as HUB_SYNC_PLAY_PORT, py as HelpPopover, nm as HelpText, K as Icon, H as IconButton, du as Input, d6 as InviteLinksPage, _s as Kbd, of as LIBRARY_TYPES, pi as LOCALE_CODES, ur as LOCALE_LOADERS, r6 as LibraryScanPage, di as LocalStorageTokenStore, ip as LoginForm, gf as MAINTENANCE_ENDPOINTS, _f as MAINTENANCE_TASK_NAMES, un as MAX_EXTENDS_DEPTH, dv as MCP_TOKENS_ROUTE_NAME, fv as MCP_TOKENS_ROUTE_PATH, ga as MEDIA_CACHE_TTL_MS, gi as MUSIC_PAGE_SIZE, os as MalformedCastEnvelopeError, c6 as ManageSharesPage, fl as MediaCard, e6 as MediaDetail, pl as MediaGrid, nc as MediaHomeRow, ml as MediaRow, sa as Menu, t6 as MetadataMatchModal, oa as Modal, g6 as MusicAlbumPage, eb as MusicArtistPage, _6 as MusicArtistsPage, nb as MusicPlayerPage, tb as MusicTracksPage, i6 as MyServersPage, tm as NOW_TICK_MS, ni as NetworkError, mv as PLAYER_ROUTE_PATH, pf as PLUGIN_SECRET_MASK, de as PLURAL_CATEGORIES, od as PROFILE_LAST_ERROR_CODE, ed as PROFILE_LAST_ERROR_TEXT, ul as PageHint, sy as PageTransition, rv as PhlixApp, ub as PhotoAlbumPage, lb as PhotoAlbumsPage, fb as PhotoSlideshowPage, db as PhotoViewPage, g3 as ProfileImageSettings, pu as RATING_LABELS, id as RATING_MAX, sd as RATING_OPTIONS, mu as RATING_RANKS, td as RATING_WRITE_ORDER, mp as REQUEST_SEARCH_DEBOUNCE_MS, ua as RESUME_MAX_RATIO, da as RESUME_MIN_SECONDS, _t as RING_GROUND_KEYS, pv as ROUTER_BASE_DEFAULT, gy as RatingBadge, u6 as RequestsPage, oy as Reveal, sf as SCAN_JOB_TYPES, uf as SETTINGS_SECRET_MASK, dp as SORT_TITLE_ARTICLES, fd as SUBSCRIBABLE_EVENTS, p6 as SearchPage, m6 as SecuritySettingsPage, ru as Select, a6 as ServerDetailPage, l6 as SharedWithMePage, lm as Sheet, ap as SignupForm, ou as Skeleton, eu as Slider, hl as SourcePriorityEditor, sc as Spinner, tu as Switch, lo as SyncPlayControls, ln as THEME_CACHE_KEY, mt as THEME_TOKEN_ALLOWLIST, ao as THEME_TV_ATTR, ld as THROTTLE_BPS_LEVELS, hu as THROTTLE_BPS_OPTIONS, ea as TMDB_UNCONFIGURED_CODE, lu as Tabs, eo as ThumbRating, mr as TimeoutError, o1 as ToastHost, oc as Tooltip, t2 as UserRatingPicker, ud as WEBHOOK_EVENT_CATEGORIES, rr as activeProfileStorageKey, rt as activeThemeStyle, i3 as adminMenu, ro as applyStoredThemeEarly, cn as applyThemeTokens, a0 as bestCandidate, _3 as bindMediaStoreToRouter, t3 as buildAdminRoutes, r3 as buildHubAdminRoutes, er as buildHubRelayUrl, rp as buildMediaQuery, np as buildMediaUrl, n3 as buildServerAdminRoutes, pa as cacheMediaItem, fa as clearMediaItemCache, ht as clearThemeTokens, mn as closeHubRelayConnection, m4 as commonAdminPages, lp as compareByStrippedTitle, at as compositedContrastOver, ay as createPhlixApp, pe as createTranslator, pp as debounce, oo as deriveAccentVars, hr as errMessage, ri as errorCodeMessage, dr as errorCodeTitle, fp as fetchLibraries, hp as fetchThemes, it as focusRingLawViolation, $ as focusable, Q as focusableRegistry, ll as formatPageTitle, gs as fuzzyScore, ta as getApi, si as getDefaultApiHeaders, fn as getHubRelaySocket, ha as getMediaItemCacheEntry, an as hasStoredPreferences, g4 as hubAdminPages, ac as installFocusable, nl as isAllowedBase, dt as isAllowedThemeToken, nn as isBuiltInThemeId, ii as isErrorCatalogLoaded, _n as isHubRelayCustodyStarved, _a as isMediaItemCacheFresh, gr as isOffline, pr as isPhlixErrorLocaleCode, fi as isPhlixLocaleCode, gc as isPlaintextPublic, G as isPluralTemplate, mc as isPrivateHost, fr as isRegisteredErrorCode, sr as isRewritableImagePath, tt as isSafeThemeTokenValue, mi as isTmdbUnconfigured, ts as listAirPlayDevices, is as listCastDevices, go as listDlnaRenderers, co as listRokuDevices, ti as loadErrorCatalog, _r as loadLocaleMessages, ms as matchCommand, hv as mcpTokensMenuItem, he as mergeMessages, tl as normalizeBase, gu as normalizeRatingCode, tn as normalizeServerTheme, tr as openHubRelayConnection, rl as originOf, pn as parsePendingCommandFrame, lt as parseThemeColor, ns as pauseAirPlay, as as pauseCast, uo as pauseDlna, ov as phlixUiVersion, _o as playAirPlay, ss as playCast, mf as pluginErrorCode, ff as pluginValidationErrors, me as plural, ge as pluralCategory, ue as pluralCount, fe as pluralize, hc as probeServer, ad as ratingDisplayLabel, nd as ratingWriteIndex, ut as readCachedTheme, en as readStoredPreferences, e0 as rectCenter, ci as resetCookieSessionProbe, cr as resolveImageSrc, or as resolveImageSrcset, _u as resolveRatingCode, ft as resolveThemeBase, ot as resolveThemeTokens, ui as resolveTokenStoreMode, lc as safeHref, st as sanitizeThemeTokens, fo as seekCast, po as seekDlna, et as selectPluralTemplate, rs as sendToRoku, h4 as serverAdminPages, sl as setAppName, li as setDefaultApiHeaders, _i as setDefaultTokenStore, hn as setHubRelayCustodyStarveListener, cl as setPageTitle, ic as setSpatialStampsEnabled, ct as setThemeCacheOrigin, up as sortLibraries, rc as spatialStampsEnabled, es as startAirPlay, ho as startDlna, mo as stopAirPlay, so as stopCast, cs as stopDlna, cp as stripLeadingArticle, ds as takeOverCast, pt as themeCacheKey, dn as themeCacheScopeFor, no as useApiBase, Y as useAuthStore, s1 as useCommandPaletteHotkey, ps as useCommandStore, _c as useConnectionStore, U as useFocusTrap, lr as useImageSrc, ec as useLibrariesStore, to as useMediaApiBase, sp as useMediaStore, W as useMessages, em as useNow, _p as useOnline, ol as usePageTitle, ca as usePlayerStore, f1 as usePreconnect, J as usePreferencesStore, dl as usePrefetch, ir as useProfileStore, _1 as useResumeReporter, tc as useResumeSync, fc as useServerStore, df as useSettingsPrefsStore, u0 as useSpatialNav, ls as useTheme, gp as useThemesStore, Z as useToastStore, ma as useUserItemDataStore, al as withScheme, nt as writeCachedTheme };

//# sourceMappingURL=phlix-ui.js.map