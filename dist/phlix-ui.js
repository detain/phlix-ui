import { Fragment as e, Teleport as t, Transition as n, TransitionGroup as r, computed as i, createApp as a, createBlock as o, createCommentVNode as s, createElementBlock as c, createElementVNode as l, createTextVNode as u, createVNode as d, defineAsyncComponent as f, defineComponent as p, getCurrentScope as m, inject as h, mergeModels as g, nextTick as _, normalizeClass as v, normalizeStyle as y, onBeforeUnmount as b, onMounted as x, onScopeDispose as S, openBlock as C, provide as w, readonly as T, ref as E, renderList as D, renderSlot as O, resolveDynamicComponent as k, toDisplayString as A, toValue as j, unref as M, useId as N, useModel as P, watch as F, withCtx as I, withModifiers as ee } from "vue";
import { createPinia as L } from "pinia";
import { RouterLink as R, RouterView as z, createRouter as B, createWebHistory as V, routerKey as H, useRoute as te, useRouter as U } from "vue-router";
import { i as ne } from "./safeRedirect-_F_sooe-.js";
import { t as W } from "./IconButton-Cc9gi1PM.js";
import { i as G, n as re, o as ie, t as ae } from "./useFocusTrap-DfJZHafb.js";
import { n as K, t as oe } from "./useMessages-BHClAd26.js";
import { a as q, c as se, d as J, f as Y, i as ce, l as le, n as ue, o as de, r as fe, s as pe, t as me, u as he } from "./messages-CGC3Uf5_.js";
import { A as ge, C as _e, D as et, E as tt, F as nt, I as rt, L as it, M as at, N as ot, O as st, P as ct, S as lt, T as ut, _ as dt, a as ft, b as pt, i as mt, j as ht, k as gt, n as _t, r as en, t as tn, v as nn, w as rn, x as an, y as on } from "./usePreferencesStore-2FthqVWQ.js";
import { a as sn, c as cn, d as ln, f as un, l as dn, o as fn, s as pn, t as mn, u as hn } from "./useSyncPlayStore-T52Emq7J.js";
import { t as X } from "./useAuthStore-Bhbo4udH.js";
import { n as gn, r as _n, t as er } from "./useProfileStore-N5T4VG8b.js";
import { i as tr, n as nr, r as rr, t as ir } from "./useImageSrc-CaP_4WBe.js";
import { A as ar, C as or, D as sr, E as cr, F as lr, I as ur, M as dr, N as fr, O as pr, P as mr, S as hr, T as gr, _ as _r, b as ei, c as ti, d as ni, f as ri, g as ii, h as ai, j as oi, k as si, l as ci, m as li, n as ui, p as di, r as fi, s as pi, t as mi, v as hi, w as gi, x as _i, y as ea } from "./client-rwzPLkyt.js";
import { t as ta } from "./Modal-CyH7BJ5H.js";
import { t as Z } from "./Button-n-RtX8oL.js";
import { t as na } from "./Menu-fBwFkdel.js";
import { a as ra, i as ia, n as aa, r as oa } from "./usePlayerStore-COIkrReu.js";
import { a as sa, i as ca, n as la, o as ua, r as da, s as fa, t as pa } from "./ThumbRating-D_31lu1D.js";
import { n as ma, t as ha } from "./useApiBase-BXD5Hbq6.js";
import { C as ga, E as _a, S as eo, T as to, _ as no, a as ro, b as io, c as ao, d as oo, f as so, g as co, h as lo, i as uo, l as fo, m as po, n as mo, o as ho, p as go, r as _o, s as es, t as ts, u as ns, v as rs, w as is, x as as, y as os } from "./cast-B2oTx-rI.js";
import { t as ss } from "./NetworkHealthIndicator-Cscu3B_B.js";
import { t as Q } from "./useToastStore-C-q9iRWV.js";
import { a as cs, i as ls, n as us, r as ds, t as fs } from "./Kbd-xDGh7uID.js";
import { t as ps } from "./useLibrariesStore-Dz-AZhnN.js";
import { n as ms, t as hs } from "./HomeRow-DtRFwkpf.js";
import { a as gs, i as _s, n as $, r as ec, t as tc } from "./focusable-ahrMYzj0.js";
import { t as nc } from "./Tooltip-BRrxBP6Z.js";
import { t as rc } from "./Spinner-BNPCpEF_.js";
import { a as ic } from "./shortcuts-DAF0RNyY.js";
import { t as ac } from "./safeHref-DBJvnC9v.js";
import { t as oc } from "./EmptyState-DV5LJXhi.js";
import { n as sc, r as cc, t as lc } from "./useServerStore-XMDpISqo.js";
import { a as uc, c as dc, i as fc, l as pc, n as mc, o as hc, r as gc, s as _c, t as el, u as tl } from "./useConnectionStore-Bp5S0PX_.js";
import { i as nl, n as rl, r as il, t as al } from "./usePageTitle-B0s_b3Ed.js";
import { t as ol } from "./PageHint-DL2folj6.js";
import { o as sl, t as cl } from "./MediaCard-CnR2erHM.js";
import { t as ll } from "./MediaGrid-Ck-jcmRc.js";
import { t as ul } from "./MediaRow-0e3f7SPo.js";
import { n as dl, t as fl } from "./metadata-sources-DRpf-Din.js";
import { t as pl } from "./Badge-u0QdzKlo.js";
import { t as ml } from "./Slider-Cr8wLRaQ.js";
import { t as hl } from "./Switch-Bgy2FZNh.js";
import { t as gl } from "./Chip-tcPYV3JD.js";
import { t as _l } from "./Select-DMjSihbS.js";
import { t as eu } from "./Combobox-et3gfVym.js";
import { t as tu } from "./ConfirmDialog-BNHhCGWQ.js";
import { t as nu } from "./Skeleton-C0omMph1.js";
import { n as ru, t as iu } from "./logs-B0rPSZts.js";
import { t as au } from "./Tabs-89Ro_6S_.js";
import { t as ou } from "./dashboard-B-5AqmwY.js";
import { t as su } from "./Input-Dc0C1E8F.js";
import { t as cu } from "./Card-B06ZPJtq.js";
import { a as lu, c as uu, d as du, f as fu, h as pu, i as mu, l as hu, m as gu, n as _u, o as ed, p as td, r as nd, s as rd, t as id, u as ad } from "./users-ClNjOoj0.js";
import { i as od, n as sd, r as cd } from "./webhooks-9raUZCVh.js";
import { t as ld } from "./services-CJg7iZPK.js";
import { t as ud } from "./integrations-DkEs79uD.js";
import { t as dd } from "./backup-DQFVF5gH.js";
import { t as fd } from "./cast-DU-WAqf-.js";
import { t as pd } from "./dlnaServer-D_qMIcPC.js";
import { t as md } from "./remoteAccess-CW-3Cz3L.js";
import { t as hd } from "./liveTv-BV5PmydG.js";
import { t as gd } from "./collections-D4DlajdA.js";
import { t as _d } from "./history-3StCCgnU.js";
import { t as ef } from "./syncPlay-DPaUWx1E.js";
import { n as tf, r as nf, t as rf } from "./libraries-q12h2Uxw.js";
import { n as af, r as of, t as sf } from "./useSettingsPrefs-AsTwqVSW.js";
import { i as cf, n as lf, r as uf, t as df } from "./plugins-eDxCLtRj.js";
import { n as ff, r as pf, t as mf } from "./maintenance-CDwK0_37.js";
import { t as hf } from "./hubDashboard-BxpGSYfB.js";
import { n as gf, t as _f } from "./media-query-BSZV7EI8.js";
import { t as ep } from "./LoginForm-Du0dZjZ6.js";
import { t as tp } from "./SignupForm-BKqANbgT.js";
import { r as np } from "./wireErrors-45dNZS2d.js";
import { t as rp } from "./useMediaStore-Bp0NuvuQ.js";
import { a as ip, i as ap, n as op, r as sp, t as cp } from "./libraries-Cwfwcwbu.js";
import { n as lp, t as up } from "./debounce-Cz3OzTuk.js";
import { n as dp, t as fp } from "./useThemesStore-CAV2J3b7.js";
import { t as pp } from "./useOnline-BNl9otos.js";
import { t as mp } from "./HelpText-BopSycxL.js";
import { t as hp } from "./useAnchoredPlacement-BQatBxmG.js";
// src/components/ui/Sheet.vue?vue&type=script&setup=true&lang.ts
var gp = ["aria-labelledby"], _p = {
	key: 0,
	class: "phlix-sheet__header"
}, em = ["id"], tm = { class: "phlix-sheet__body" }, nm = {
	key: 1,
	class: "phlix-sheet__footer"
}, rm = /*#__PURE__*/ Y(/* @__PURE__ */ p({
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
		let { t: a } = K(), u = e, f = r, p = i(() => u.modelValue), m = E(null), h = N();
		function g() {
			f("update:modelValue", !1), f("close");
		}
		function _() {
			u.dismissible && g();
		}
		return G(m, p, { onEscape: () => u.dismissible ? (g(), !0) : !1 }), (r, i) => (C(), o(t, { to: "body" }, [d(n, { name: `phlix-sheet-${e.side}` }, {
			default: I(() => [e.modelValue ? (C(), c("div", {
				key: 0,
				class: v(["phlix-sheet", `phlix-sheet--${e.side}`]),
				onPointerdown: ee(_, ["self"])
			}, [l("aside", {
				ref_key: "panelEl",
				ref: m,
				class: "phlix-sheet__panel",
				role: "dialog",
				"aria-modal": "true",
				"aria-labelledby": e.title ? M(h) : void 0,
				tabindex: "-1"
			}, [
				e.title || !e.hideClose ? (C(), c("header", _p, [e.title ? (C(), c("h2", {
					key: 0,
					id: M(h),
					class: "phlix-sheet__title"
				}, A(e.title), 9, em)) : s("", !0), e.hideClose ? s("", !0) : (C(), o(W, {
					key: 1,
					name: "x",
					label: M(a)("common.close"),
					size: "sm",
					onClick: g
				}, null, 8, ["label"]))])) : s("", !0),
				l("div", tm, [O(r.$slots, "default", {}, void 0, !0)]),
				r.$slots.footer ? (C(), c("footer", nm, [O(r.$slots, "footer", {}, void 0, !0)])) : s("", !0)
			], 8, gp)], 34)) : s("", !0)]),
			_: 3
		}, 8, ["name"])]));
	}
}), [["__scopeId", "data-v-a92a778e"]]);
// src/composables/useHeaderHideOnScroll.ts
function im(e) {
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
var am = { class: "shell" }, om = {
	class: "shell__skip",
	href: "#main"
}, sm = { class: "shell__inner" }, cm = { class: "shell__brand" }, lm = ["aria-label"], um = { class: "shell__actions" }, dm = {
	id: "main",
	tabindex: "-1",
	class: "shell__main"
}, fm = {
	key: 0,
	class: "shell__footer"
}, pm = /*#__PURE__*/ Y(/* @__PURE__ */ p({
	__name: "AppLayout",
	setup(e) {
		let t = ft(), n = E(!1), r = E(null), { t: i } = K(), { isHidden: a } = im(r);
		return (e, f) => (C(), c("div", am, [
			l("a", om, A(M(i)("shell.skipToContent")), 1),
			d(ne, { enabled: M(t).atmosphere }, null, 8, ["enabled"]),
			l("header", {
				ref_key: "barRef",
				ref: r,
				class: v(["shell__bar", { "is-hidden": M(a) }])
			}, [l("div", sm, [
				l("div", cm, [O(e.$slots, "logo", {}, () => [f[3] ||= l("span", { class: "shell__wordmark" }, [u("Phlix"), l("span", { class: "shell__dot" }, ".")], -1)], !0)]),
				l("nav", {
					class: "shell__nav",
					"aria-label": M(i)("shell.primaryNav")
				}, [O(e.$slots, "nav", {}, void 0, !0)], 8, lm),
				f[4] ||= l("span", { class: "shell__spacer" }, null, -1),
				l("div", um, [O(e.$slots, "actions", {}, void 0, !0)]),
				e.$slots.nav ? (C(), o(W, {
					key: 0,
					class: "shell__hamburger",
					name: "menu",
					label: M(i)("shell.openMenu"),
					variant: "ghost",
					onClick: f[0] ||= (e) => n.value = !0
				}, null, 8, ["label"])) : s("", !0)
			])], 2),
			l("main", dm, [O(e.$slots, "default", {}, void 0, !0)]),
			e.$slots.footer ? (C(), c("footer", fm, [O(e.$slots, "footer", {}, void 0, !0)])) : s("", !0),
			d(rm, {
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
}), [["__scopeId", "data-v-d852cbda"]]), mm = {
	key: 0,
	class: "custody-starve",
	role: "status",
	"aria-live": "polite"
}, hm = { class: "custody-starve__copy" }, gm = /*#__PURE__*/ Y(/* @__PURE__ */ p({
	__name: "CustodyStarveBanner",
	setup(e) {
		let t = mn(), { t: n } = K(), r = i(() => t.syncPlayCustodyStarved || t.hubRelayCustodyStarved), a = E(!1);
		F(r, (e, t) => {
			e && !t && (a.value = !1);
		});
		let o = i(() => r.value && !a.value);
		return (e, t) => o.value ? (C(), c("div", mm, [
			d(J, {
				name: "alert",
				class: "custody-starve__icon"
			}),
			l("span", hm, A(M(n)("shell.custodyStarveBanner")), 1),
			l("button", {
				type: "button",
				class: "custody-starve__dismiss",
				onClick: t[0] ||= (e) => a.value = !0
			}, A(M(n)("common.dismiss")), 1)
		])) : s("", !0);
	}
}), [["__scopeId", "data-v-78f27d2e"]]), _m = ["aria-label", "title"], eh = /*#__PURE__*/ Y(/* @__PURE__ */ p({
	__name: "ThemeToggle",
	setup(e) {
		let t = ft(), { t: n } = K(), r = h(H, null), a = [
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
		return (e, t) => u.value ? (C(), o(W, {
			key: 0,
			name: m.value,
			label: g.value,
			variant: "ghost",
			onClick: _
		}, null, 8, ["name", "label"])) : f.value ? (C(), o(M(R), {
			key: 1,
			to: { name: "settings" },
			class: "phlix-themetoggle phlix-themetoggle--link",
			"aria-label": g.value,
			title: g.value
		}, {
			default: I(() => [d(J, { name: m.value }, null, 8, ["name"])]),
			_: 1
		}, 8, ["aria-label", "title"])) : (C(), c("span", {
			key: 2,
			class: "phlix-themetoggle phlix-themetoggle--inert",
			role: "button",
			tabindex: "0",
			"aria-disabled": "true",
			"aria-label": g.value,
			title: g.value
		}, [d(J, { name: m.value }, null, 8, ["name"])], 8, _m));
	}
}), [["__scopeId", "data-v-bfefba1b"]]);
function th(e) {
	return e?.features?.profiles ?? e?.app !== "hub";
}
// src/app/shellPaths.ts
function nh(e) {
	return e?.routerBase ?? "/app";
}
// src/app/UserMenu.vue?vue&type=script&setup=true&lang.ts
var rh = ["aria-label", "aria-expanded"], ih = {
	key: 0,
	class: "usermenu__avatar"
}, ah = ["src", "alt"], oh = ["data-initials"], sh = ["aria-label"], ch = { class: "usermenu__head" }, lh = { class: "usermenu__avatar usermenu__avatar--lg" }, uh = ["src", "alt"], dh = ["data-initials"], fh = { class: "usermenu__name" }, ph = /*#__PURE__*/ Y(/* @__PURE__ */ p({
	__name: "UserMenu",
	setup(t) {
		let n = X(), r = _n(), a = U(), f = h("phlixConfig", null), p = i(() => nh(f)), m = i(() => th(f)), { t: g } = K(), { imgSrc: _ } = ir(), v = E(!1), y = E(null), x = E(null), S = i(() => n.user?.username || n.user?.name || n.user?.email || g("shell.account")), w = E(!1);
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
		function ee() {
			P.value !== null && O(P.value);
		}
		G(x, v, {
			lockScroll: !1,
			onEscape: () => (D(), !0)
		});
		function L(e, t) {
			e[(t + e.length) % e.length]?.focus();
		}
		function R(e) {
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
		}, [M(n).isLoggedIn ? (C(), c("span", ih, [M(n).user?.avatar_url && !w.value ? (C(), c("img", {
			key: 0,
			src: M(_)(M(n).user.avatar_url),
			alt: S.value,
			class: "usermenu__avatar-img",
			onError: r[0] ||= (e) => w.value = !0
		}, null, 40, ah)) : (C(), c("span", {
			key: 1,
			class: "usermenu__avatar-initials",
			"data-initials": T(S.value),
			"aria-hidden": "true"
		}, null, 8, oh))])) : (C(), o(J, {
			key: 1,
			name: "user"
		}))], 8, rh), v.value ? (C(), c("div", {
			key: 0,
			ref_key: "panelEl",
			ref: x,
			class: "usermenu__panel",
			role: "menu",
			"aria-label": M(g)("shell.account"),
			tabindex: "-1",
			onKeydown: R
		}, [M(n).isLoggedIn ? (C(), c(e, { key: 0 }, [
			l("div", ch, [l("span", lh, [M(n).user?.avatar_url && !w.value ? (C(), c("img", {
				key: 0,
				src: M(_)(M(n).user.avatar_url),
				alt: S.value,
				class: "usermenu__avatar-img",
				onError: r[2] ||= (e) => w.value = !0
			}, null, 40, uh)) : (C(), c("span", {
				key: 1,
				class: "usermenu__avatar-initials",
				"data-initials": T(S.value),
				"aria-hidden": "true"
			}, null, 8, dh))]), l("span", fh, A(S.value), 1)]),
			l("button", {
				type: "button",
				class: "usermenu__item",
				role: "menuitem",
				onClick: r[3] ||= (e) => O(`${p.value}/history`)
			}, [d(J, { name: "film" }), u(" " + A(M(g)("shell.watchHistory")), 1)]),
			l("button", {
				type: "button",
				class: "usermenu__item",
				role: "menuitem",
				"data-testid": "usermenu-playlists",
				onClick: r[4] ||= (e) => O(`${p.value}/playlists`)
			}, [d(J, { name: "list" }), u(" " + A(M(g)("shell.playlists")), 1)]),
			m.value ? (C(), c(e, { key: 0 }, [
				N.value ? (C(), c("button", {
					key: 0,
					type: "button",
					class: "usermenu__item",
					role: "menuitem",
					"data-testid": "usermenu-switch-profile",
					onClick: j
				}, [d(J, { name: "users" }), u(" " + A(M(g)("shell.switchProfile")), 1)])) : s("", !0),
				l("button", {
					type: "button",
					class: "usermenu__item",
					role: "menuitem",
					"data-testid": "usermenu-manage-profiles",
					onClick: r[5] ||= (e) => O(`${p.value}/profiles`)
				}, [d(J, { name: "settings" }), u(" " + A(M(g)("shell.manageProfiles")), 1)]),
				I.value ? (C(), c("button", {
					key: 1,
					type: "button",
					class: "usermenu__item",
					role: "menuitem",
					"data-testid": "usermenu-parental",
					onClick: ee
				}, [d(J, { name: "lock" }), u(" " + A(M(g)("shell.parentalControls")), 1)])) : s("", !0)
			], 64)) : s("", !0),
			l("button", {
				type: "button",
				class: "usermenu__item",
				role: "menuitem",
				onClick: r[6] ||= (e) => O(`${p.value}/settings`)
			}, [d(J, { name: "settings" }), u(" " + A(M(g)("shell.settings")), 1)]),
			l("button", {
				type: "button",
				class: "usermenu__item",
				role: "menuitem",
				onClick: k
			}, [d(J, { name: "log-out" }), u(" " + A(M(g)("shell.signOut")), 1)])
		], 64)) : (C(), c("button", {
			key: 1,
			type: "button",
			class: "usermenu__item",
			role: "menuitem",
			onClick: r[7] ||= (e) => O(`${p.value}/login`)
		}, [d(J, { name: "user" }), u(" " + A(M(g)("shell.signIn")), 1)]))], 40, sh)) : s("", !0)], 512));
	}
}), [["__scopeId", "data-v-a7848e73"]]), mh = { class: "pin-prompt__hint" }, hh = {
	class: "pin-prompt__label",
	for: "pin-prompt-field"
}, gh = [
	"disabled",
	"aria-describedby",
	"aria-invalid",
	"value"
], _h = ["id"], eg = { class: "pin-prompt__actions" }, tg = /*#__PURE__*/ Y(/* @__PURE__ */ p({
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
		let n = e, r = t, a = _n(), { t: f } = K(), p = E(""), m = E(!1), h = E(""), g = E(null), v = i(() => `pin-prompt-error-${n.profileId || "none"}`), y = i(() => p.value.length > 0 && !m.value);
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
		return (t, n) => (C(), o(ta, {
			"model-value": e.modelValue,
			title: M(f)("profiles.pinTitle"),
			"onUpdate:modelValue": n[1] ||= (e) => {
				e || x();
			}
		}, {
			default: I(() => [l("form", {
				class: "pin-prompt",
				onSubmit: ee(b, ["prevent"])
			}, [
				l("p", mh, A(M(f)("profiles.pinHint", { name: e.profileName })), 1),
				l("label", hh, A(M(f)("profiles.pinLabel")), 1),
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
				}, null, 40, gh),
				h.value ? (C(), c("p", {
					key: 0,
					id: v.value,
					class: "pin-prompt__error",
					"data-testid": "pin-prompt-error",
					role: "alert",
					"aria-live": "assertive"
				}, A(h.value), 9, _h)) : s("", !0),
				l("div", eg, [d(Z, {
					variant: "ghost",
					type: "button",
					disabled: m.value,
					onClick: x
				}, {
					default: I(() => [u(A(M(f)("profiles.cancel")), 1)]),
					_: 1
				}, 8, ["disabled"]), d(Z, {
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
}), [["__scopeId", "data-v-8e5e15e2"]]), ng = ["aria-label"], rg = { class: "whos__inner" }, ig = { class: "whos__title" }, ag = {
	key: 0,
	class: "whos__states",
	"data-testid": "whos-loading",
	"aria-live": "polite"
}, og = { class: "whos__state-text" }, sg = {
	key: 1,
	class: "whos__states",
	"data-testid": "whos-error",
	role: "alert"
}, cg = { class: "whos__state-text" }, lg = {
	key: 2,
	class: "whos__grid"
}, ug = [
	"disabled",
	"data-testid",
	"onClick"
], dg = {
	class: "whos__avatar",
	"aria-hidden": "true"
}, fg = ["src"], pg = {
	key: 1,
	class: "whos__avatar-initials"
}, mg = { class: "whos__name" }, hg = {
	key: 0,
	class: "whos__active-badge"
}, gg = {
	key: 3,
	class: "whos__inline-error",
	role: "alert"
}, _g = /*#__PURE__*/ Y(/* @__PURE__ */ p({
	__name: "WhoIsWatching",
	setup(t) {
		let n = _n(), r = X(), a = U(), { t: o } = K(), u = h("phlixConfig", null), f = i(() => {
			let e = n.error ?? "", t = n.errorCode;
			if (t === null) return e;
			if (cr(t)) return hr(t, u?.locale, e);
			let r = o(t);
			return r === t ? e : r;
		}), { imgSrc: p } = ir(), m = i(() => n.loading && !n.loaded), g = i(() => n.loaded === !1 && n.error !== null), y = E(null), b = E(!0);
		function S() {
			r.logout();
		}
		G(y, b, { onEscape: () => g.value ? (S(), !0) : !1 }), F(() => n.loaded, (e) => {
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
		}, [l("div", rg, [
			l("h1", ig, A(M(o)("profiles.whoIsWatching")), 1),
			m.value ? (C(), c("div", ag, [r[3] ||= l("span", {
				class: "whos__spinner",
				"aria-hidden": "true"
			}, null, -1), l("p", og, A(M(o)("profiles.loading")), 1)])) : g.value ? (C(), c("div", sg, [
				l("p", cg, A(f.value), 1),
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
			])) : (C(), c("ul", lg, [(C(!0), c(e, null, D(M(n).profiles, (e) => (C(), c("li", {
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
				l("span", dg, [e.avatar_url ? (C(), c("img", {
					key: 0,
					src: M(p)(e.avatar_url),
					alt: "",
					class: "whos__avatar-img"
				}, null, 8, fg)) : (C(), c("span", pg, A(w(e.name)), 1))]),
				l("span", mg, A(e.name), 1),
				e.is_active ? (C(), c("span", hg, A(M(o)("profiles.active")), 1)) : s("", !0)
			], 10, ug)]))), 128))])),
			M(n).error && M(n).loaded ? (C(), c("p", gg, A(f.value), 1)) : s("", !0),
			d(tg, {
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
		])], 8, ng));
	}
}), [["__scopeId", "data-v-9d3b6003"]]), e_ = ["aria-label"], t_ = ["src", "poster"], n_ = { class: "mini__body" }, r_ = { class: "mini__title" }, i_ = { class: "mini__controls" }, a_ = ["aria-label"], o_ = ["aria-label", "aria-pressed"], s_ = ["aria-label"], c_ = ["aria-label"], l_ = {
	class: "mini__progress",
	"aria-hidden": "true"
}, u_ = /*#__PURE__*/ Y(/* @__PURE__ */ p({
	__name: "MiniPlayer",
	emits: ["expand"],
	setup(e, { emit: t }) {
		let { imgSrc: r } = ir(), a = t, u = ra(), f = mn(), { t: p } = K(), m = E(null), g = E(null), _ = h("resumeReporter", null), S = !1, w = la(), T = ma(), D = i(() => u.current ? w.isFavorite(u.current.id) : !1);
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
		function ee() {
			u.play(), f.notifyTransportCommand("", "play");
		}
		function L() {
			u.pause(), f.notifyTransportCommand("", "pause");
		}
		function R() {
			let e = m.value;
			e && (u.updateProgress(e.currentTime, e.duration), f.isInRoom && f.updateLocalPosition(e.currentTime));
		}
		function z() {
			S || (S = !0, _?.finish());
		}
		function B() {
			let e = m.value;
			e && (e.paused ? e.play()?.catch(() => {}) : e.pause());
		}
		function V() {
			u.current && a("expand", u.current.id);
		}
		function H() {
			_?.reportFinal?.(), u.closePlayer();
		}
		let te = 0;
		async function U() {
			let e = m.value;
			if (!e || !u.hlsMasterUrl) return;
			let t = ++te, n = u.hlsMasterUrl;
			g.value?.destroy(), g.value = null;
			try {
				let r = await _a(e, n, {
					startPosition: u.position,
					onReady: () => {
						let e = m.value;
						e && (e.volume = u.volume, e.muted = u.muted, e.playbackRate = u.rate, u.playing && e.play()?.catch(() => {}));
					}
				});
				if (t !== te || !k.value || u.hlsMasterUrl !== n) {
					r.destroy();
					return;
				}
				g.value = r;
			} catch {}
		}
		return F(() => [k.value, u.hlsMasterUrl], async ([e, t]) => {
			!e || !t ? (g.value?.destroy(), g.value = null) : await U();
		}, { flush: "post" }), x(async () => {
			k.value && u.hlsMasterUrl && await U();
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
			_?.reportFinal?.(), te++, g.value?.destroy(), g.value = null, m.value?.pause?.();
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
					onPlay: ee,
					onPause: L,
					onTimeupdate: R,
					onEnded: z,
					onClick: V
				}, null, 40, t_),
				l("div", n_, [l("p", r_, A(j.value), 1), l("div", i_, [
					l("button", {
						type: "button",
						class: "mini__btn",
						"aria-label": M(u).playing ? M(p)("player.pause") : M(p)("player.play"),
						onClick: B
					}, [d(J, { name: M(u).playing ? "pause" : "play" }, null, 8, ["name"])], 8, a_),
					M(u).current ? (C(), c("button", {
						key: 0,
						type: "button",
						class: v(["mini__btn mini__btn--favorite", { "is-on": D.value }]),
						"aria-label": D.value ? M(p)("itemActions.removeFavorite") : M(p)("itemActions.addFavorite"),
						"aria-pressed": D.value ? "true" : "false",
						onClick: O
					}, [d(J, { name: D.value ? "bookmark" : "bookmark-plus" }, null, 8, ["name"])], 10, o_)) : s("", !0),
					l("button", {
						type: "button",
						class: "mini__btn",
						"aria-label": M(p)("player.expand"),
						onClick: V
					}, [d(J, { name: "expand" })], 8, s_),
					l("button", {
						type: "button",
						class: "mini__btn mini__btn--close",
						"aria-label": M(p)("player.closePlayer"),
						onClick: H
					}, [d(J, { name: "x" })], 8, c_)
				])]),
				l("div", l_, [l("div", {
					class: "mini__progress-fill",
					style: y({ transform: `scaleX(${N.value})` })
				}, null, 4)])
			], 8, e_)) : s("", !0)]),
			_: 1
		}));
	}
}), [["__scopeId", "data-v-eccd11b2"]]), d_ = ["aria-label"], f_ = [
	"role",
	"onPointerenter",
	"onPointerleave",
	"onFocusin",
	"onFocusout"
], p_ = { class: "phlix-toast__content" }, m_ = {
	key: 0,
	class: "phlix-toast__title"
}, h_ = { class: "phlix-toast__message" }, g_ = ["onClick"], __ = 0, e1 = /*#__PURE__*/ Y(/* @__PURE__ */ p({
	__name: "ToastHost",
	props: { position: { default: "bottom" } },
	setup(n) {
		let { t: i } = K(), a = Q(), u = {
			neutral: "info",
			success: "success",
			warning: "alert",
			error: "error",
			info: "info"
		}, f = (e) => e.icon ?? u[e.tone];
		return x(() => {
			__++;
		}), b(() => {
			__--;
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
				d(J, {
					name: f(e),
					class: "phlix-toast__icon"
				}, null, 8, ["name"]),
				l("div", p_, [e.title ? (C(), c("p", m_, A(e.title), 1)) : s("", !0), l("p", h_, A(e.message), 1)]),
				e.action ? (C(), c("button", {
					key: 0,
					type: "button",
					class: "phlix-toast__action",
					onClick: (t) => {
						e.action.onClick(), M(a).dismiss(e.id);
					}
				}, A(e.action.label), 9, g_)) : s("", !0),
				d(W, {
					name: "x",
					label: M(i)("common.dismiss"),
					size: "sm",
					class: "phlix-toast__close",
					onClick: (t) => M(a).dismiss(e.id)
				}, null, 8, ["label", "onClick"])
			], 42, f_))), 128))]),
			_: 1
		})], 10, d_)]));
	}
}), [["__scopeId", "data-v-835da51e"]]);
// src/composables/useCommandPaletteHotkey.ts
function t1() {
	let e = cs(), t = (t) => {
		!t.metaKey && !t.ctrlKey || t.altKey || t.key !== "k" && t.key !== "K" || (t.preventDefault(), e.togglePalette());
	};
	typeof document < "u" && typeof document.addEventListener == "function" && (document.addEventListener("keydown", t), S(() => document.removeEventListener("keydown", t)));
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
	i.length && S(() => {
		for (let e of i) e.remove();
		i.length = 0;
	});
}
// src/composables/useResumeReporter.ts
var s1 = "phlix.deviceId", c1 = 15e3;
function l1(e) {
	return e instanceof dr && (e.status === 401 || e.status === 404);
}
function u1() {
	if (typeof localStorage > "u") return "web";
	try {
		let e = localStorage.getItem(s1);
		return e || (e = typeof crypto < "u" && typeof crypto.randomUUID == "function" ? crypto.randomUUID() : `web-${Date.now()}-${Math.random().toString(36).slice(2)}`, localStorage.setItem(s1, e)), e;
	} catch {
		return "web";
	}
}
function d1() {
	let e = ra(), t = X(), n = u1(), r = null, i = 0, a = !1, o = null;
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
		if (!(a || !n && l - i < c1)) {
			a = !0;
			try {
				let n = await s();
				if (!n) return;
				await t.client.post(`/api/v1/sessions/${encodeURIComponent(n)}/progress`, {
					media_item_id: c.id,
					position_ticks: Math.floor(e.position * ia),
					duration_ticks: Math.floor(e.duration * ia),
					is_paused: !e.playing
				}), i = l;
			} catch (e) {
				l1(e) && (r = null);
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
				l1(e) && (r = null);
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
					position_ticks: Math.floor(i.position * ia),
					duration_ticks: Math.floor(i.duration * ia),
					is_paused: !i.playing
				});
			} catch (e) {
				l1(e) && (r = null);
			}
		}
	};
}
// src/composables/spatial-nav.ts
function f1(e) {
	return {
		x: (e.left + e.right) / 2,
		y: (e.top + e.bottom) / 2
	};
}
var p1 = .5, m1 = 2, h1 = 1e6;
function g1(e, t, n, r) {
	return e < r && n < t;
}
function _1(e, t, n) {
	let r = f1(e), i = null, a = 1e400;
	for (let o of n) {
		let n = f1(o.rect), s, c, l;
		switch (t) {
			case "right":
				if (n.x <= r.x + p1) continue;
				s = n.x - r.x, c = Math.abs(n.y - r.y), l = g1(e.top, e.bottom, o.rect.top, o.rect.bottom);
				break;
			case "left":
				if (n.x >= r.x - p1) continue;
				s = r.x - n.x, c = Math.abs(n.y - r.y), l = g1(e.top, e.bottom, o.rect.top, o.rect.bottom);
				break;
			case "down":
				if (n.y <= r.y + p1) continue;
				s = n.y - r.y, c = Math.abs(n.x - r.x), l = g1(e.left, e.right, o.rect.left, o.rect.right);
				break;
			case "up":
				if (n.y >= r.y - p1) continue;
				s = r.y - n.y, c = Math.abs(n.x - r.x), l = g1(e.left, e.right, o.rect.left, o.rect.right);
		}
		let u = s + m1 * c;
		l && (u -= h1), (u < a || u === a && (i === null || o.id < i.id)) && (a = u, i = o);
	}
	return i;
}
// src/composables/useSpatialNav.ts
var e0 = {
	up: ["ArrowUp"],
	down: ["ArrowDown"],
	left: ["ArrowLeft"],
	right: ["ArrowRight"]
};
function t0(e) {
	return {
		left: e.left,
		top: e.top,
		right: e.right,
		bottom: e.bottom
	};
}
function n0(e) {
	return e.width <= 0 && e.height <= 0;
}
function r0() {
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
function i0(e = {}) {
	let t = {
		...e0,
		...e.keymap
	};
	function n() {
		let e = [], t = /* @__PURE__ */ new Map(), n = 0;
		for (let r of $) {
			let i = r.getBoundingClientRect();
			if (n0(i)) continue;
			let a = String(n++);
			e.push({
				id: a,
				rect: t0(i)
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
			if (n0(t)) continue;
			let a = String(i++);
			n.push({
				id: a,
				rect: t0(t)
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
			if (!n0(e)) return t0(e);
		}
		if (r && $.has(r)) {
			let e = r.getBoundingClientRect();
			if (!n0(e)) return t0(e);
		}
		let i = t[0];
		return i && e.has(i.id) ? i.rect : null;
	}
	function a(t, a = null) {
		let { candidates: o, byId: s } = a ? r(a) : n();
		if (o.length === 0) return e.onEdge?.(t), !1;
		let c = i(s, o, a);
		if (!c) return e.onEdge?.(t), !1;
		let l = typeof document < "u" ? document.activeElement : null, u = _1(c, t, l ? o.filter((e) => s.get(e.id) !== l) : o);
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
		if (!j(e.enabled ?? !1) || t.defaultPrevented || t.ctrlKey || t.metaKey || t.altKey || ic(t.target)) return;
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
			r0()[0]?.focus();
		},
		layerDepth: () => ie.depth(),
		clearLayerFocus: () => ie.clear(),
		registry: $
	};
}
var a0 = /^[A-Za-z][A-Za-z0-9_-]*$/;
function o0(e) {
	let t = e.tagName.toLowerCase(), n = e.parentElement;
	if (!n) return t;
	let r = 0, i = 0;
	for (let t of n.children) t.tagName === e.tagName && (r += 1, t === e && (i = r));
	return r > 1 ? `${t}:nth-of-type(${i})` : t;
}
function s0() {
	if (typeof document > "u") return null;
	let e = document.activeElement;
	if (!(e instanceof HTMLElement) || e === document.body || e === document.documentElement) return null;
	if (e.id && a0.test(e.id)) return `#${e.id}`;
	let t = [], n = e;
	for (; n && n !== document.body;) {
		if (t.unshift(o0(n)), n.id && a0.test(n.id)) return "#" + n.id + (t.length > 1 ? " > " + t.slice(1).join(" > ") : "");
		n = n.parentElement;
	}
	return t.length > 0 ? t.join(" > ") : null;
}
function c0(e) {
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
var l0 = /Macintosh|Mac OS X|iPhone|iPad|iPod/;
function u0(e) {
	return function(e) {
		let t = e ?? (typeof navigator < "u" ? navigator.userAgent : "");
		return l0.test(t);
	}(e) ? "⌘K" : "Ctrl+K";
}
// src/app/PhlixApp.vue?vue&type=script&setup=true&lang.ts
var d0 = ["src", "alt"], f0 = { class: "brand-wordmark" }, p0 = {
	key: 1,
	class: "brand-tagline"
}, m0 = ["aria-expanded"], h0 = /*#__PURE__*/ Y(/* @__PURE__ */ p({
	__name: "PhlixApp",
	setup(t) {
		is();
		let n = cs(), r = U(), a = te(), { t: p } = K(), m = Q(), g = as(), _ = i(() => a.meta?.fullBleed === !0 && g.theaterActive);
		if (t1(), typeof window < "u") {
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
		let y = f(() => import("./CommandPalette-4ce-yj_V.js")), b = E(!1);
		F(() => n.open, (e) => {
			e && (b.value = !0);
		});
		function x(e) {
			r.push({
				name: "player",
				params: { id: e }
			});
		}
		let T = h("phlixConfig", null);
		if (T?.spatialNav) {
			let e = T.spatialNav;
			i0({
				enabled: () => j(e.enabled ?? !0),
				keymap: e.keymap,
				onEdge: e.onEdge
			});
		}
		o1(r1({
			imageOrigin: T?.imageOrigin ?? null,
			apiBase: T?.apiBase ?? null,
			documentOrigin: typeof window < "u" ? window.location.origin : null
		}));
		let O = X(), N = _n(), P = i(() => th(T));
		F(() => O.isLoggedIn && P.value, (e) => {
			e && N.load();
		}, { immediate: !0 });
		let ee = T?.features?.resumeSync ?? T?.app !== "hub", { syncResume: L } = ms();
		F(() => O.isLoggedIn, (e) => {
			e && ee && L();
		}, { immediate: !0 }), w("resumeReporter", d1());
		let B = i(() => T?.branding ?? {}), V = i(() => B.value.wordmark ?? "Phlix"), H = ps();
		function ne(e) {
			if (!H.loaded) return !1;
			let t = Array.isArray(e) ? e : [e];
			return H.items.some((e) => t.includes(e.type));
		}
		function G(e) {
			return (!e.requiresAdmin || O.isAdmin) && (!e.requiresLibraryType || ne(e.requiresLibraryType));
		}
		let re = i(() => (T?.menu ?? []).filter((e) => G(e)));
		function ie(e) {
			return (e.children ?? []).filter((e) => G(e));
		}
		function ae(e) {
			if (e.to) {
				r.push(e.to);
				return;
			}
			let t = e.href ? ac(e.href) : void 0;
			t && (e.target === "_blank" ? window.open(t, "_blank", "noopener,noreferrer") : window.location.assign(t));
		}
		let oe = i(() => {
			var e = T;
			return e?.home ?? nh(e);
		}), q = i(() => nh(T)), se = i(() => (T?.menu ?? []).some((e) => e.libraryLinks || e.requiresLibraryType || (e.children ?? []).some((e) => e.requiresLibraryType))), Y = ma();
		return F(() => O.isLoggedIn && se.value ? Y.value : null, (e) => {
			e !== null && H.load(e);
		}, { immediate: !0 }), (t, r) => (C(), o(pm, { class: v({ "shell--flush": _.value }) }, {
			logo: I(() => [d(M(R), {
				to: oe.value,
				class: "brand"
			}, {
				default: I(() => [
					B.value.logoSrc ? (C(), c("img", {
						key: 0,
						src: B.value.logoSrc,
						alt: B.value.logoAlt ?? V.value,
						class: "brand-logo"
					}, null, 8, d0)) : s("", !0),
					l("span", f0, [u(A(V.value), 1), r[1] ||= l("span", { class: "brand-dot" }, ".", -1)]),
					B.value.tagline ? (C(), c("span", p0, A(B.value.tagline), 1)) : s("", !0)
				]),
				_: 1
			}, 8, ["to"])]),
			nav: I(() => [re.value.length ? (C(!0), c(e, { key: 0 }, D(re.value, (t) => (C(), c(e, { key: t.id }, [ie(t).length ? (C(), o(na, {
				key: 0,
				items: function(e) {
					return ie(e).map((e) => ({
						key: e.id,
						label: e.label,
						disabled: !(e.to || e.href && ac(e.href)),
						onClick: () => ae(e)
					}));
				}(t)
			}, {
				default: I(({ open: e }) => [l("button", {
					type: "button",
					class: v(["nav-link nav-link--group", { "nav-link--group-open": e }]),
					"aria-haspopup": "menu",
					"aria-expanded": e ? "true" : "false"
				}, [t.icon ? (C(), o(J, {
					key: 0,
					name: t.icon,
					class: "nav-link-icon"
				}, null, 8, ["name"])) : s("", !0), u(" " + A(t.label), 1)], 10, m0)]),
				_: 2
			}, 1032, ["items"])) : function(e) {
				return !!e.children?.length;
			}(t) ? s("", !0) : (C(), c(e, { key: 1 }, [(C(), o(k(t.href ? "a" : M(R)), {
				to: t.href ? void 0 : t.to,
				href: t.href ? M(ac)(t.href) : void 0,
				target: t.href ? t.target : void 0,
				rel: t.href && t.target === "_blank" ? "noopener noreferrer" : void 0,
				class: "nav-link"
			}, {
				default: I(() => [t.icon ? (C(), o(J, {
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
			])), (C(!0), c(e, null, D(t.libraryLinks ? M(H).items : [], (e) => (C(), o(M(R), {
				key: `${t.id}-${e.id}`,
				to: {
					name: "library",
					params: { id: e.id }
				},
				class: "nav-link nav-link--sub"
			}, {
				default: I(() => [u(A(e.name), 1)]),
				_: 2
			}, 1032, ["to"]))), 128))], 64))], 64))), 128)) : (C(), c(e, { key: 1 }, [
				d(M(R), {
					to: oe.value,
					class: "nav-link"
				}, {
					default: I(() => [u(A(M(p)("shell.browse")), 1)]),
					_: 1
				}, 8, ["to"]),
				d(M(R), {
					to: `${q.value}/recommendations`,
					class: "nav-link"
				}, {
					default: I(() => [u(A(M(p)("shell.recommendations")), 1)]),
					_: 1
				}, 8, ["to"]),
				d(M(R), {
					to: `${q.value}/explore`,
					class: "nav-link"
				}, {
					default: I(() => [u(A(M(p)("shell.explore")), 1)]),
					_: 1
				}, 8, ["to"]),
				d(M(R), {
					to: `${q.value}/syncplay`,
					class: "nav-link"
				}, {
					default: I(() => [u(A(M(p)("syncplay.syncPlay")), 1)]),
					_: 1
				}, 8, ["to"]),
				d(M(R), {
					to: `${q.value}/music`,
					class: "nav-link"
				}, {
					default: I(() => [u(A(M(p)("music.nav")), 1)]),
					_: 1
				}, 8, ["to"]),
				d(M(R), {
					to: `${q.value}/playlists`,
					class: "nav-link"
				}, {
					default: I(() => [u(A(M(p)("shell.playlists")), 1)]),
					_: 1
				}, 8, ["to"]),
				d(M(R), {
					to: `${q.value}/settings`,
					class: "nav-link"
				}, {
					default: I(() => [u(A(M(p)("shell.settings")), 1)]),
					_: 1
				}, 8, ["to"])
			], 64))]),
			actions: I(() => [
				d(W, {
					name: "search",
					label: M(p)("shell.openCommandPalette", { chord: M(u0)() }),
					variant: "ghost",
					onClick: r[0] ||= (e) => M(n).openPalette()
				}, null, 8, ["label"]),
				d(eh),
				M(O).isAdmin ? (C(), o(ss, { key: 0 })) : s("", !0),
				d(ph)
			]),
			default: I(() => [
				_.value ? s("", !0) : (C(), o(gm, { key: 0 })),
				d(M(z)),
				M(N).gateOpen || M(N).arming && !M(N).loaded ? (C(), o(_g, { key: 1 })) : s("", !0),
				b.value ? (C(), o(M(y), { key: 2 })) : s("", !0),
				M(O).isLoggedIn ? (C(), o(u_, {
					key: 3,
					onExpand: x
				})) : s("", !0),
				d(e1)
			]),
			_: 1
		}, 8, ["class"]));
	}
}), [["__scopeId", "data-v-7831d473"]]), g0 = { class: "phlix-not-found" }, _0 = /*#__PURE__*/ Y(/* @__PURE__ */ p({
	__name: "NotFoundPage",
	setup(e) {
		let { t } = K(), n = U();
		function r() {
			n.hasRoute("browse") ? n.replace({ name: "browse" }) : n.replace("/");
		}
		return (e, n) => (C(), c("div", g0, [d(oc, {
			icon: "search",
			title: M(t)("notFound.title"),
			description: M(t)("notFound.description")
		}, {
			actions: I(() => [d(Z, {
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
}), [["__scopeId", "data-v-c6233715"]]), ev = "1.1.2", tv = null, nv = [
	"login",
	"signup",
	"connect"
], rv = /dynamically imported module|importing a module script failed|preload css|loading chunk|chunkloaderror/i;
function iv(e, t, n = !1, r = { name: "browse" }) {
	let i = typeof e.name == "string" ? e.name : "";
	return nv.includes(i) || e.meta?.public === !0 ? !0 : t ? e.meta?.requiresAdmin === !0 && !n ? r : !0 : {
		name: "login",
		query: e.fullPath ? { redirect: e.fullPath } : {}
	};
}
var av = "mcp-tokens", ov = "mcp-tokens", sv = "/app", cv = "/player/:id";
function lv(e = sv, t) {
	return {
		id: av,
		label: ue(t)("nav.mcpTokens"),
		icon: "key",
		to: `${e}/${ov}`
	};
}
var uv = "library", dv = "music", fv = "music";
function pv(e, t, n = !0) {
	return e.name === dv || e.name !== uv || !n || t !== fv ? null : { name: dv };
}
function mv(e, t) {
	var n;
	let r = e.meta?.title;
	if (typeof r == "string" && r) return t(r);
	let i = (n = typeof e.name == "string" ? e.name : "") ? tv?.(n) ?? null : null;
	return i ? t("shell.navAdminGroup", { label: i }) : null;
}
function hv(e, t) {
	if (e !== "hub" || t === null || t === "") return "";
	let n;
	try {
		n = new URL(t);
	} catch {
		return console.warn(`[phlix-ui] mediaDirectBaseFor: rejected currentServerUrl (${t}) — not an absolute URL (phlix-ui-shell-044); media falls back to the relay/api base.`), "";
	}
	return n.protocol !== "https:" && n.protocol !== "http:" ? (console.warn(`[phlix-ui] mediaDirectBaseFor: rejected currentServerUrl (${t}) — scheme ${n.protocol} is not https:/http: (phlix-ui-shell-044); media falls back to the relay/api base.`), "") : t.replace(/\/+$/, "");
}
function gv(e) {
	let t = e.routerBase ?? "/app", n = [
		{
			path: t === "" ? "/" : t,
			name: "browse",
			meta: { title: "shell.browse" },
			component: () => import("./BrowsePage-Dm0Z59GJ.js")
		},
		{
			path: `${t}/media/:id`,
			name: "media",
			component: () => import("./MediaDetailPage-Bp2s868x.js")
		},
		{
			path: `${t}/media/:id/season/:season`,
			name: "season",
			component: () => import("./SeasonPage-CUt1oWlQ.js")
		},
		{
			path: `${t}/library/:id`,
			name: "library",
			component: () => import("./LibraryPage-CZiM5IJF.js")
		},
		{
			path: `${t}${cv}`,
			name: "player",
			meta: { fullBleed: !0 },
			component: () => import("./PlayerPage-CaTKA3Ew.js")
		},
		{
			path: `${t}/login`,
			name: "login",
			meta: { title: "auth.loginTitle" },
			component: () => import("./LoginPage-Dg42P1VQ.js")
		},
		{
			path: `${t}/signup`,
			name: "signup",
			meta: { title: "auth.signupTitle" },
			component: () => import("./SignupPage-DJjamtSP.js")
		},
		{
			path: `${t}/connect`,
			name: "connect",
			meta: { title: "connect.title" },
			component: () => import("./ConnectPage-A_X4Yhcc.js")
		},
		{
			path: `${t}/settings`,
			name: "settings",
			meta: { title: "settings.title" },
			component: () => import("./SettingsPage-BHkxa28Y.js")
		},
		{
			path: `${t}/explore`,
			name: "explore",
			meta: { title: "explore.title" },
			component: () => import("./ExplorePage-Ck8AWQy0.js")
		},
		{
			path: `${t}/recommendations`,
			name: "recommendations",
			meta: { title: "recommendations.title" },
			component: () => import("./RecommendationsPage-CIQXuvfG.js")
		},
		{
			path: `${t}/history`,
			name: "history",
			meta: { title: "history.title" },
			component: () => import("./WatchHistoryPage-CUhoFqJE.js")
		},
		{
			path: `${t}/syncplay`,
			name: "syncplay",
			meta: { title: "syncplay.syncPlay" },
			component: () => import("./SyncPlayPage-BWNahgAc.js")
		},
		{
			path: `${t}/music`,
			name: "music",
			meta: { title: "music.title" },
			component: () => import("./MusicLibraryPage-CVuM4-Z0.js")
		},
		{
			path: `${t}/parental`,
			name: "parental",
			meta: { title: "parental.title" },
			component: () => import("./ParentalControlsPage-DMvuKZOE.js")
		},
		{
			path: `${t}/profiles`,
			name: "profiles",
			meta: { title: "profiles.manageTitle" },
			component: () => import("./ProfilesPage-DJXJ4cCQ.js")
		},
		{
			path: `${t}/playlists`,
			name: "playlists",
			component: () => import("./PlaylistsPage-d9jSBx26.js")
		},
		{
			path: `${t}/playlists/:id`,
			name: "playlist",
			component: () => import("./PlaylistDetailPage-COhKey-C.js")
		}
	];
	return e.app === "hub" && n.push({
		path: `${t}/${ov}`,
		name: av,
		meta: { title: "mcpTokens.title" },
		component: () => import("./McpTokensPage-B4yDspr7.js")
	}), e.extraRoutes && n.push(...e.extraRoutes), n.push({
		path: `${t}/:pathMatch(.*)*`,
		name: "catchall",
		component: _0
	}), n;
}
function _v(e) {
	typeof window < "u" && (window.__PHLIX_UI_VERSION__ = ev);
	let t = typeof window < "u" ? window.__PHLIX__ : void 0, n = {
		...typeof window < "u" && window.__PHLIX__ ? window.__PHLIX__ : {
			app: "server",
			apiBase: "",
			routerBase: sv,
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
	}), ri(n.deviceHeaders ?? {}), di(n.tokenStore ?? null), ga(n.defaultTheme, n.defaultTv);
	let r = typeof document < "u" && document.documentElement.getAttribute("data-tv") === "true";
	r && n.spatialNav === void 0 && (n.spatialNav = {});
	let o = /* @__PURE__ */ new Map();
	rl(n.branding?.wordmark), oe(n.locale);
	let s = ue(n.messages), c = L();
	if (!en()) {
		let e = ft(c);
		n.defaultTheme && (e.theme = n.defaultTheme), n.defaultTv !== void 0 && (e.tv = n.defaultTv);
	}
	let l = B({
		history: V(),
		routes: gv(n),
		scrollBehavior(e, t, n) {
			if (r && n !== null) {
				let t = o.get(e.fullPath);
				t !== void 0 && c0(t);
			}
			return n ?? { top: 0 };
		}
	}), u = n.home ? { path: n.home } : { name: "browse" }, d = pc(c);
	if (d.configure(n.onConnectionChange ?? null), n.hubRelay) try {
		hn(n.hubRelay);
	} catch (e) {
		console.warn("[phlix-ui] hub relay bootstrap failed — continuing without the relay.", e);
	}
	let f = () => d.apiBase || n.apiBase, p = cc(c), m = i(() => function(e, t, n) {
		return e === "hub" && n ? `${t}/api/v1/servers/${n}/proxy` : t;
	}(n.app, f(), p.currentServerId)), h = i(() => hv(n.app, p.currentServerUrl));
	function g(e) {
		if (e.name !== uv) return !0;
		let t = e.params.id, n = Array.isArray(t) ? t[0] : t;
		if (!n) return !0;
		let r = ps(c);
		return r.loaded ? pv(e, r.byId(n)?.type, l.hasRoute(dv)) ?? !0 : (r.load(m.value).catch(() => void 0), !0);
	}
	l.beforeEach(async (e, t) => {
		if (r && t.matched.length > 0) {
			let e = s0();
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
		return e.meta?.requiresAdmin === !0 ? (await a.init(), s = iv(e, a.isLoggedIn, a.isAdmin, u)) : a.isLoggedIn === !0 ? (a.init().catch(() => void 0), s = iv(e, !0, !1, u)) : (await a.init(), s = iv(e, a.isLoggedIn, a.isAdmin, u)), s === !0 ? g(e) : s;
	}), l.afterEach((e) => {
		il(mv(e, s));
	});
	let _ = !1, v = !1;
	l.onError((e) => {
		(typeof e == "string" ? rv.test(e) : e instanceof Error && rv.test(e.message)) && (_ || (_ = !0, console.warn("[phlix-ui] Route chunk failed to load — a reload fetches the current version.", e)), typeof window > "u" || v || (v = !0, Q(c).show({
			message: s("shell.chunkLoadFailed"),
			tone: "warning",
			duration: 0,
			action: {
				label: s("shell.reload"),
				onClick: () => window.location.reload()
			}
		})));
	});
	let y = a(h0);
	y.provide("apiBase", i(() => f())), y.provide("mediaApiBase", m), y.provide("mediaDirectBase", h), y.provide("loginPath", i(() => `${n.routerBase ?? "/app"}/login`)), y.provide(us, n.commands ?? []), y.provide("phlixConfig", n), y.use(c), y.provide("auth", X(c)), y.use(l), ec(y), _s(!!n.spatialNav);
	let b = n.hubRelay;
	if (b) {
		let e = X(c), t = F(() => e.accessToken, (e) => {
			if (e === null) pn();
			else if (cn() === null) try {
				hn(b);
			} catch (e) {
				console.warn("[phlix-ui] hub relay re-open failed — continuing without the relay.", e);
			}
		}), n = y.unmount;
		y.unmount = () => {
			t(), pn(), n();
		};
	}
	return y;
}
// src/components/ui/Reveal.vue
var ey = /*#__PURE__*/ Y(/* @__PURE__ */ p({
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
}), [["__scopeId", "data-v-9ef4ad05"]]), ty = /*#__PURE__*/ Y(/* @__PURE__ */ p({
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
}), [["__scopeId", "data-v-06639673"]]), ny = { class: "phlix-help-popover" }, ry = [
	"aria-expanded",
	"aria-controls",
	"aria-label"
], iy = { class: "phlix-help-popover__header" }, ay = { class: "phlix-help-popover__title" }, oy = { class: "phlix-help-popover__body" }, sy = /*#__PURE__*/ Y(/* @__PURE__ */ p({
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
		let { t: r } = K(), a = e, u = `phlix-help-popover-${N()}`, f = i(() => a.fieldLabel ? r("common.helpFor", { field: a.fieldLabel }) : r("common.help")), p = P(e, "open"), m = E(null), h = E(null), { style: g, updatePosition: v } = hp(m, h, {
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
		}), G(h, p, {
			lockScroll: !1,
			onEscape: () => (x(), !0)
		}), (i, a) => (C(), c("span", ny, [l("button", {
			ref_key: "triggerEl",
			ref: m,
			type: "button",
			class: "phlix-help-popover__trigger",
			"aria-expanded": p.value,
			"aria-controls": p.value ? u : void 0,
			"aria-label": f.value,
			onClick: S
		}, [d(J, {
			name: "info",
			size: .9
		}), a[0] ||= l("span", { class: "phlix-help-popover__badge" }, "?", -1)], 8, ry), (C(), o(t, { to: "body" }, [d(n, { name: "phlix-help-popover" }, {
			default: I(() => [p.value ? (C(), c("div", {
				key: 0,
				id: u,
				ref_key: "panelEl",
				ref: h,
				class: "phlix-help-popover__panel",
				style: y(M(g)),
				role: "dialog",
				"aria-modal": "false"
			}, [l("header", iy, [l("span", ay, A(e.title ?? M(r)("help.defaultTitle")), 1), d(W, {
				name: "x",
				label: M(r)("common.close"),
				size: "sm",
				class: "phlix-help-popover__close",
				onClick: x
			}, null, 8, ["label"])]), l("div", oy, [d(mp, {
				text: e.helpText,
				links: e.helpLinks
			}, null, 8, ["text", "links"])])], 4)) : s("", !0)]),
			_: 1
		})]))]));
	}
}), [["__scopeId", "data-v-01f8fdf8"]]), cy = ["aria-label", "role"], ly = {
	key: 1,
	class: "rating-badge__no-rating"
}, uy = /*#__PURE__*/ Y(/* @__PURE__ */ p({
	__name: "RatingBadge",
	props: {
		rating: {},
		maxStars: { default: 5 },
		size: { default: "md" }
	},
	setup(t) {
		let { t: n } = K(), r = t, a = i(() => r.rating === null ? 0 : Math.round(r.rating / 10 * r.maxStars)), s = i(() => r.rating !== null), l = i(() => `rating-badge--${r.size}`), u = i(() => r.rating === null ? n("rating.none") : n("rating.outOfTen", { score: r.rating.toFixed(1) }));
		return (r, i) => (C(), c("div", {
			class: v(["rating-badge", [l.value, { "is-unrated": !s.value }]]),
			"aria-label": u.value,
			role: s.value ? "img" : void 0
		}, [s.value ? (C(!0), c(e, { key: 0 }, D(t.maxStars, (e) => (C(), o(J, {
			key: e,
			name: "star",
			class: v(["rating-badge__star", { "is-filled": e <= a.value }])
		}, null, 8, ["class"]))), 128)) : (C(), c("span", ly, A(M(n)("rating.none")), 1))], 10, cy));
	}
}), [["__scopeId", "data-v-c160b8ff"]]), dy = { class: "user-rating-picker__signin" }, fy = [
	"disabled",
	"aria-label",
	"onMouseenter",
	"onClick"
], py = /*#__PURE__*/ Y(/* @__PURE__ */ p({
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
		let { t: r } = K(), a = t, u = n, f = X(), p = Q(), m = E(null), h = E(!1), g = ma();
		function _() {
			return new mi({ baseUrl: g.value });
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
		}, [d(J, { name: "star" })], 42, fy))), 128)), S.value ? (C(), o(J, {
			key: 0,
			name: "spinner",
			class: "user-rating-picker__spinner"
		})) : s("", !0)], 64)) : (C(), c(e, { key: 0 }, [d(J, {
			name: "lock",
			class: "user-rating-picker__lock"
		}), l("span", dy, A(M(r)("rating.signInToRate")), 1)], 64))], 34));
	}
}), [["__scopeId", "data-v-3b89fc61"]]), my = {
	name: "admin-dashboard",
	path: "dashboard",
	label: "nav.dashboard",
	icon: "speed",
	component: () => import("./DashboardPage-CG6WnCWf.js")
}, hy = {
	name: "admin-users",
	path: "users",
	label: "nav.users",
	icon: "user",
	component: () => import("./UsersPage-DNhCQwAN.js")
}, gy = {
	name: "admin-logs",
	path: "logs",
	label: "nav.logs",
	icon: "list",
	component: () => import("./LogsPage-D40vcvIr.js")
}, _y = {
	name: "admin-webhooks",
	path: "webhooks",
	label: "nav.webhooks",
	icon: "settings",
	component: () => import("./WebhooksPage-DW_3ysjx.js")
}, e2 = {
	name: "admin-webhook-logs",
	path: "webhook-logs",
	label: "nav.webhookLogs",
	icon: "list",
	component: () => import("./WebhookLogsPage-C3m8qlc5.js")
}, t2 = {
	name: "admin-services",
	path: "services",
	label: "nav.services",
	icon: "star",
	component: () => import("./ServicesPage-BJwYxVwH.js")
}, n2 = {
	name: "admin-integrations",
	path: "integrations",
	label: "nav.integrations",
	icon: "settings",
	component: () => import("./IntegrationsPage-mqzksW88.js")
}, r2 = {
	name: "admin-backup",
	path: "backup",
	label: "nav.backup",
	icon: "bookmark",
	component: () => import("./BackupPage-BAtuTbjx.js")
}, i2 = {
	name: "admin-cast",
	path: "cast-devices",
	label: "nav.castDevices",
	icon: "cast",
	component: () => import("./CastDevicesPage-DT8DKjxK.js")
}, a2 = {
	name: "admin-dlna",
	path: "dlna",
	label: "nav.dlnaServer",
	icon: "monitor",
	component: () => import("./DlnaServerPage-C0-TsZyS.js")
}, o2 = {
	name: "admin-remote-access",
	path: "remote-access",
	label: "nav.remoteAccess",
	icon: "expand",
	component: () => import("./RemoteAccessPage-OVkSZDGi.js")
}, s2 = {
	name: "admin-livetv",
	path: "livetv",
	label: "nav.liveTv",
	icon: "tv",
	component: () => import("./LiveTvPage-DiUlTEgM.js")
}, c2 = {
	name: "admin-collections",
	path: "collections",
	label: "nav.collections",
	icon: "list",
	component: () => import("./CollectionsPage-Cqy70E_U.js")
}, l2 = {
	name: "admin-history",
	path: "history",
	label: "nav.watchHistory",
	icon: "film",
	component: () => import("./HistoryPage-CUNr66j2.js")
}, u2 = {
	name: "admin-syncplay",
	path: "syncplay",
	label: "nav.syncPlay",
	icon: "play",
	component: () => import("./SyncPlayPage-C2O9UkOq.js")
}, d2 = {
	name: "admin-libraries",
	path: "libraries",
	label: "nav.libraries",
	icon: "image",
	component: () => import("./LibrariesPage-B7mUkVgK.js")
}, f2 = {
	name: "admin-duplicates",
	path: "duplicates",
	label: "nav.duplicates",
	icon: "filter",
	component: () => import("./DuplicatesPage-Ds9KfOwE.js")
}, p2 = {
	name: "admin-plugins",
	path: "plugins",
	label: "nav.plugins",
	icon: "settings",
	component: () => import("./PluginsPage-fErxDwnS.js")
}, m2 = {
	name: "admin-tasks",
	path: "tasks",
	label: "nav.tasks",
	icon: "refresh",
	component: () => import("./TasksPage-Crxt2qXE.js")
}, h2 = {
	name: "admin-transcoding",
	path: "transcoding",
	label: "nav.transcoding",
	icon: "play",
	component: () => import("./TranscodingSettingsPage-COWoR_Fk.js")
}, g2 = {
	name: "admin-settings",
	path: "settings",
	label: "nav.settings",
	icon: "settings",
	component: () => import("./SettingsPage-C3LWOXwp.js")
}, _2 = {
	name: "admin-hub-dashboard",
	path: "dashboard",
	label: "nav.dashboard",
	icon: "speed",
	component: () => import("./HubDashboardPage-D8eTaNut.js")
}, e4 = {
	name: "admin-metrics",
	path: "metrics",
	label: "nav.serverTraffic",
	icon: "speed",
	component: () => import("./MetricsPage-BLU7sFL8.js").then((e) => e.t)
}, t4 = {
	name: "admin-audit-logs",
	path: "audit-logs",
	label: "nav.auditLogs",
	icon: "eye",
	component: () => import("./AuditLogsPage-DUNNNudZ.js")
}, n4 = {
	name: "admin-requests",
	path: "requests",
	label: "nav.requestQueue",
	icon: "list",
	component: () => import("./RequestsPage-B47JYjyw.js")
}, r4 = [
	my,
	e4,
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
	p2,
	h2,
	m2,
	g2,
	_2,
	t4,
	n4
], i4 = null, a4 = null;
function o4(e, t) {
	return (t ? ue(t) : a4 ??= ue())(e);
}
function s4(e, t) {
	if (!e) return null;
	i4 ??= Object.fromEntries(r4.map((e) => [e.name, e.label]));
	let n = i4[e];
	return n === void 0 ? null : o4(n, t);
}
var c4 = [
	hy,
	gy,
	g2
], l4 = [
	my,
	e4,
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
	p2,
	h2,
	m2
], u4 = [
	_2,
	e4,
	t4,
	n4
], d4 = [
	my,
	e4,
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
	p2,
	h2,
	m2,
	g2
], f4 = [
	_2,
	e4,
	...c4,
	t4,
	n4
];
function p4(e = "/app", t = d4, n) {
	(function(e) {
		tv = e;
	})((e) => s4(e, n));
	let r = `${e}/admin`, i = t.map((e) => ({
		...e,
		label: o4(e.label, n)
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
		component: () => import("./AdminLayout-Ceb_KkGO.js"),
		props: {
			base: e,
			pages: i
		},
		children: a
	}];
}
function m4(e = "/app", t) {
	return p4(e, d4, t);
}
function h4(e = "/app", t) {
	return p4(e, f4, t);
}
function g4(e = "/app", t = d4, n) {
	let r = `${e}/admin`;
	return [{
		id: "admin",
		label: o4("nav.admin", n),
		icon: "settings",
		children: t.map((e) => ({
			id: e.name,
			label: o4(e.label, n),
			icon: e.icon,
			to: `${r}/${e.path}`
		}))
	}];
}
// src/components/ProfileImageSettings.vue?vue&type=script&setup=true&lang.ts
var _4 = { class: "pis" }, e3 = { class: "pis__group" }, t3 = { class: "pis__avatar-wrap" }, n3 = { class: "pis__avatar" }, r3 = ["src"], i3 = {
	key: 1,
	class: "pis__avatar-initials",
	"aria-hidden": "true"
}, a3 = {
	key: 0,
	class: "pis__pending"
}, o3 = { class: "pis__pending-name" }, s3 = { class: "pis__pending-size" }, c3 = { class: "pis__actions" }, l3 = 5242880, u3 = /*#__PURE__*/ Y(/* @__PURE__ */ p({
	__name: "ProfileImageSettings",
	setup(e) {
		let { imgSrc: t } = ir(), n = [
			"image/png",
			"image/jpeg",
			"image/webp"
		], r = X(), a = Q(), o = h("phlixConfig", null), { t: f } = K(), p = E(null), m = E(null), g = E(null), _ = E(!1), v = E(!1);
		function y() {
			g.value &&= (URL.revokeObjectURL(g.value), null);
		}
		b(y);
		function x(e) {
			let t = e.currentTarget.files?.[0] ?? null;
			t && (n.includes(t.type) ? t.size > l3 ? (a.error(f("profiles.avatarTooLarge")), S()) : (y(), m.value = t, g.value = URL.createObjectURL(t)) : (a.error(f("profiles.avatarInvalidType")), S()));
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
					a.error(np(e, f("profiles.avatarUploadFailed"), o?.locale));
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
					a.error(np(e, f("profiles.avatarRemoveFailed"), o?.locale));
				} finally {
					v.value = !1;
				}
			}
		}
		let N = i(() => _.value || v.value);
		return (e, n) => (C(), c("div", _4, [l("section", e3, [
			n[2] ||= l("h3", { class: "pis__title" }, "Profile Image", -1),
			l("div", t3, [l("div", n3, [T.value ? (C(), c("img", {
				key: 0,
				src: M(t)(T.value),
				alt: "Your profile image",
				class: "pis__avatar-img"
			}, null, 8, r3)) : (C(), c("span", i3, A(D.value), 1))]), m.value ? (C(), c("div", a3, [l("p", o3, A(m.value.name), 1), l("p", s3, A((m.value.size / 1024).toFixed(1)) + " KB", 1)])) : s("", !0)]),
			l("input", {
				ref_key: "fileInput",
				ref: p,
				type: "file",
				accept: "image/png,image/jpeg,image/webp",
				class: "pis__file-input",
				onChange: x
			}, null, 544),
			l("div", c3, [d(Z, {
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
			]), d(Z, {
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
function d3(e, t) {
	let n = rp(), r = !1;
	n.setLibraryId(void 0), n.applyQuery(e.currentRoute.value.query), n.fetchMedia(t);
	let i = F(() => JSON.stringify(n.toQuery()), () => {
		r || (r = !0, e.replace({ query: n.toQuery() }).finally(() => {
			r = !1;
		}), n.scheduleFetch(t));
	}), a = F(() => e.currentRoute.value.query, (e) => {
		r || JSON.stringify(e) !== JSON.stringify(n.toQuery()) && (r = !0, n.applyQuery(e), r = !1, n.fetchMedia(t));
	});
	return () => {
		i(), a(), n.cancelScheduled();
	};
}
// src/index.ts
var f3 = f(() => import("./MediaDetail-BqO4nSDD.js").then((e) => e.n)), p3 = f(() => import("./MetadataMatchModal-BOi-QOyj.js").then((e) => e.n)), m3 = f(() => import("./FilterBar-0mykNhv4.js").then((e) => e.n)), h3 = f(() => import("./LibraryScanPage-DM7uUmih.js")), g3 = f(() => import("./MyServersPage-CeO3OaQG.js")), _3 = f(() => import("./ServerDetailPage-CHEgUg2K.js")), e6 = f(() => import("./FederationPage-KdXmWQm6.js")), t6 = f(() => import("./FederationSharesPage-B_d6Wpz0.js")), n6 = f(() => import("./ManageSharesPage-Ba9Vodsq.js")), r6 = f(() => import("./SharedWithMePage-CIR6GGEt.js")), i6 = f(() => import("./RequestsPage-Bd06_m9m.js")), a6 = f(() => import("./InviteLinksPage-BQQ-Vzgx.js")), o6 = f(() => import("./AcceptInvitePage-CgWdnl6c.js")), s6 = f(() => import("./SearchPage-CXJWFB4x.js")), c6 = f(() => import("./SecuritySettingsPage-Zd-QlWkp.js").then((e) => e.n)), l6 = f(() => import("./DeviceSessionsPage-DR0YbBgy.js").then((e) => e.n)), u6 = f(() => import("./MusicAlbumPage-DU-7ilgK.js")), d6 = f(() => import("./MusicArtistsPage-CXBY_MHE.js")), f6 = f(() => import("./MusicArtistPage-rh3gWCLo.js")), p6 = f(() => import("./MusicTracksPage-BFo0Bur2.js")), m6 = f(() => import("./MusicPlayerPage-BPExaKa-.js")), h6 = f(() => import("./BooksPage-BRSvecVm.js")), g6 = f(() => import("./BookDetailPage-B-aPy6Rz.js")), _6 = f(() => import("./BookReaderPage-ofnqVFbN.js")), eb = f(() => import("./AudiobooksPage-BtMaTwtF.js")), tb = f(() => import("./AudiobookDetailPage-DxNbh1vE.js")), nb = f(() => import("./AudiobookPlayerPage-C8sQp62b.js")), rb = f(() => import("./PhotoAlbumsPage-Ckym0B4U.js")), ib = f(() => import("./PhotoAlbumPage-dnOMKoiC.js")), ab = f(() => import("./PhotoViewPage-Q3koFeFv.js")), ob = f(() => import("./PhotoSlideshowPage-C9Nnh3Wu.js"));
export { er as ACTIVE_PROFILE_KEY, iu as ALL_LOGS, o6 as AcceptInvitePage, dd as AdminBackupApi, fd as AdminCastApi, gd as AdminCollectionsApi, ou as AdminDashboardApi, pd as AdminDlnaServerApi, _d as AdminHistoryApi, hf as AdminHubDashboardApi, ud as AdminIntegrationsApi, rf as AdminLibrariesApi, hd as AdminLiveTvApi, ru as AdminLogsApi, mf as AdminMaintenanceApi, fl as AdminMetadataSourcesApi, df as AdminPluginsApi, md as AdminRemoteAccessApi, ld as AdminServicesApi, af as AdminSettingsApi, ef as AdminSyncPlayApi, id as AdminUsersApi, sd as AdminWebhooksApi, mi as ApiClient, dr as ApiError, ne as AppBackdrop, pm as AppLayout, tb as AudiobookDetailPage, nb as AudiobookPlayerPage, eb as AudiobooksPage, dt as BUILT_IN_THEME_IDS, pl as Badge, g6 as BookDetailPage, _6 as BookReaderPage, h6 as BooksPage, Z as Button, el as CONNECTION_API_BASE_KEY, mc as CONNECTION_CONFIRMED_ORIGIN_KEY, lc as CURRENT_SERVER_ID_KEY, sc as CURRENT_SERVER_NAME_KEY, cu as Card, gl as Chip, eu as Combobox, tu as ConfirmDialog, li as CookieTokenStore, tn as DEFAULT_CAPTION_STYLE, me as DEFAULT_MESSAGES, _t as DEFAULT_PREFERENCES, _u as DEFAULT_THROTTLE_BPS, l6 as DeviceSessionsPage, _r as ERROR_CATALOG_CODES, hi as ERROR_CATALOG_LOADERS, ea as ERROR_MESSAGES, ei as ERROR_TITLES, oc as EmptyState, nn as FOCUS_RING_MIN_CONTRAST, ae as FOCUS_TRAP_ATTR, e6 as FederationPage, t6 as FederationSharesPage, m3 as FilterBar, _i as GENERIC_ERROR_MESSAGE, sn as HUB_SYNC_PLAY_PORT, sy as HelpPopover, mp as HelpText, J as Icon, W as IconButton, su as Input, a6 as InviteLinksPage, fs as Kbd, tf as LIBRARY_TYPES, pr as LOCALE_CODES, si as LOCALE_LOADERS, h3 as LibraryScanPage, ai as LocalStorageTokenStore, ep as LoginForm, ff as MAINTENANCE_ENDPOINTS, pf as MAINTENANCE_TASK_NAMES, on as MAX_EXTENDS_DEPTH, av as MCP_TOKENS_ROUTE_NAME, ov as MCP_TOKENS_ROUTE_PATH, da as MEDIA_CACHE_TTL_MS, ui as MUSIC_PAGE_SIZE, ts as MalformedCastEnvelopeError, n6 as ManageSharesPage, cl as MediaCard, f3 as MediaDetail, ll as MediaGrid, hs as MediaHomeRow, ul as MediaRow, na as Menu, p3 as MetadataMatchModal, ta as Modal, u6 as MusicAlbumPage, f6 as MusicArtistPage, d6 as MusicArtistsPage, m6 as MusicPlayerPage, p6 as MusicTracksPage, g3 as MyServersPage, fr as NetworkError, cv as PLAYER_ROUTE_PATH, lf as PLUGIN_SECRET_MASK, ce as PLURAL_CATEGORIES, nd as PROFILE_LAST_ERROR_CODE, mu as PROFILE_LAST_ERROR_TEXT, ol as PageHint, ty as PageTransition, h0 as PhlixApp, ib as PhotoAlbumPage, rb as PhotoAlbumsPage, ob as PhotoSlideshowPage, ab as PhotoViewPage, u3 as ProfileImageSettings, lu as RATING_LABELS, ed as RATING_MAX, rd as RATING_OPTIONS, uu as RATING_RANKS, hu as RATING_WRITE_ORDER, up as REQUEST_SEARCH_DEBOUNCE_MS, aa as RESUME_MAX_RATIO, oa as RESUME_MIN_SECONDS, pt as RING_GROUND_KEYS, sv as ROUTER_BASE_DEFAULT, uy as RatingBadge, i6 as RequestsPage, ey as Reveal, nf as SCAN_JOB_TYPES, of as SETTINGS_SECRET_MASK, sp as SORT_TITLE_ARTICLES, cd as SUBSCRIBABLE_EVENTS, s6 as SearchPage, c6 as SecuritySettingsPage, _l as Select, _3 as ServerDetailPage, r6 as SharedWithMePage, rm as Sheet, tp as SignupForm, nu as Skeleton, ml as Slider, dl as SourcePriorityEditor, rc as Spinner, hl as Switch, io as SyncPlayControls, an as THEME_CACHE_KEY, lt as THEME_TOKEN_ALLOWLIST, eo as THEME_TV_ATTR, ad as THROTTLE_BPS_LEVELS, du as THROTTLE_BPS_OPTIONS, fi as TMDB_UNCONFIGURED_CODE, au as Tabs, pa as ThumbRating, mr as TimeoutError, e1 as ToastHost, nc as Tooltip, py as UserRatingPicker, od as WEBHOOK_EVENT_CATEGORIES, gn as activeProfileStorageKey, _e as activeThemeStyle, g4 as adminMenu, ga as applyStoredThemeEarly, rn as applyThemeTokens, _1 as bestCandidate, d3 as bindMediaStoreToRouter, p4 as buildAdminRoutes, h4 as buildHubAdminRoutes, fn as buildHubRelayUrl, _f as buildMediaQuery, gf as buildMediaUrl, m4 as buildServerAdminRoutes, ca as cacheMediaItem, sa as clearMediaItemCache, ut as clearThemeTokens, pn as closeHubRelayConnection, c4 as commonAdminPages, ap as compareByStrippedTitle, tt as compositedContrastOver, _v as createPhlixApp, ue as createTranslator, lp as debounce, to as deriveAccentVars, lr as errMessage, hr as errorCodeMessage, or as errorCodeTitle, cp as fetchLibraries, dp as fetchThemes, et as focusRingLawViolation, tc as focusable, $ as focusableRegistry, al as formatPageTitle, ds as fuzzyScore, pi as getApi, ti as getDefaultApiHeaders, cn as getHubRelaySocket, ua as getMediaItemCacheEntry, en as hasStoredPreferences, u4 as hubAdminPages, ec as installFocusable, gc as isAllowedBase, st as isAllowedThemeToken, gt as isBuiltInThemeId, gi as isErrorCatalogLoaded, dn as isHubRelayCustodyStarved, fa as isMediaItemCacheFresh, ur as isOffline, gr as isPhlixErrorLocaleCode, ar as isPhlixLocaleCode, fc as isPlaintextPublic, q as isPluralTemplate, uc as isPrivateHost, cr as isRegisteredErrorCode, nr as isRewritableImagePath, ge as isSafeThemeTokenValue, ci as isTmdbUnconfigured, mo as listAirPlayDevices, _o as listCastDevices, uo as listDlnaRenderers, ro as listRokuDevices, sr as loadErrorCatalog, oi as loadLocaleMessages, ls as matchCommand, lv as mcpTokensMenuItem, fe as mergeMessages, hc as normalizeBase, fu as normalizeRatingCode, ht as normalizeServerTheme, hn as openHubRelayConnection, _c as originOf, ln as parsePendingCommandFrame, at as parseThemeColor, ho as pauseAirPlay, es as pauseCast, ao as pauseDlna, ev as phlixUiVersion, fo as playAirPlay, ns as playCast, uf as pluginErrorCode, cf as pluginValidationErrors, de as plural, pe as pluralCategory, se as pluralCount, le as pluralize, dc as probeServer, td as ratingDisplayLabel, gu as ratingWriteIndex, ot as readCachedTheme, mt as readStoredPreferences, f1 as rectCenter, ni as resetCookieSessionProbe, rr as resolveImageSrc, tr as resolveImageSrcset, pu as resolveRatingCode, ct as resolveThemeBase, nt as resolveThemeTokens, ii as resolveTokenStoreMode, ac as safeHref, rt as sanitizeThemeTokens, oo as seekCast, so as seekDlna, he as selectPluralTemplate, go as sendToRoku, l4 as serverAdminPages, rl as setAppName, ri as setDefaultApiHeaders, di as setDefaultTokenStore, un as setHubRelayCustodyStarveListener, il as setPageTitle, _s as setSpatialStampsEnabled, op as sortLibraries, gs as spatialStampsEnabled, po as startAirPlay, lo as startDlna, co as stopAirPlay, no as stopCast, rs as stopDlna, ip as stripLeadingArticle, os as takeOverCast, ha as useApiBase, X as useAuthStore, t1 as useCommandPaletteHotkey, cs as useCommandStore, pc as useConnectionStore, G as useFocusTrap, ir as useImageSrc, ps as useLibrariesStore, ma as useMediaApiBase, rp as useMediaStore, K as useMessages, pp as useOnline, nl as usePageTitle, ra as usePlayerStore, o1 as usePreconnect, ft as usePreferencesStore, sl as usePrefetch, _n as useProfileStore, d1 as useResumeReporter, ms as useResumeSync, cc as useServerStore, sf as useSettingsPrefsStore, i0 as useSpatialNav, is as useTheme, fp as useThemesStore, Q as useToastStore, la as useUserItemDataStore, tl as withScheme, it as writeCachedTheme };

//# sourceMappingURL=phlix-ui.js.map