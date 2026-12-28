import { Fragment as e, Teleport as t, Transition as n, TransitionGroup as r, computed as i, createApp as a, createBlock as o, createCommentVNode as s, createElementBlock as c, createElementVNode as l, createTextVNode as u, createVNode as d, defineAsyncComponent as f, defineComponent as p, getCurrentScope as m, inject as h, mergeModels as g, nextTick as _, normalizeClass as v, normalizeStyle as y, onBeforeUnmount as b, onMounted as x, onScopeDispose as S, openBlock as C, provide as w, readonly as T, ref as E, renderList as D, renderSlot as O, resolveDynamicComponent as k, toDisplayString as A, toValue as j, unref as M, useId as N, useModel as P, watch as F, withCtx as I, withDirectives as L, withModifiers as R } from "vue";
import { createPinia as ee } from "pinia";
import { RouterLink as z, RouterView as te, createRouter as B, createWebHistory as ne, routerKey as V, useRoute as re, useRouter as ie } from "vue-router";
import { i as ae } from "./safeRedirect-_F_sooe-.js";
import { t as H } from "./IconButton-Cc9gi1PM.js";
import { i as U, n as oe, o as se, t as W } from "./useFocusTrap-DfJZHafb.js";
import { n as G, t as ce } from "./useMessages-BHClAd26.js";
import { a as le, c as ue, d as K, f as q, i as de, l as fe, n as pe, o as me, r as he, s as ge, t as _e, u as et } from "./messages-CGC3Uf5_.js";
import { A as tt, C as nt, D as rt, E as it, F as at, I as ot, L as st, M as ct, N as lt, O as ut, P as dt, S as ft, T as pt, _ as mt, a as ht, b as gt, i as _t, j as en, k as tn, n as nn, r as rn, t as an, v as on, w as sn, x as cn, y as ln } from "./usePreferencesStore-2FthqVWQ.js";
import { a as un, c as dn, d as fn, f as pn, l as mn, o as hn, s as gn, t as _n, u as er } from "./useSyncPlayStore-T52Emq7J.js";
import { t as J } from "./useAuthStore-Bhbo4udH.js";
import { n as tr, r as nr, t as rr } from "./useProfileStore-N5T4VG8b.js";
import { i as ir, n as ar, r as or, t as sr } from "./useImageSrc-CaP_4WBe.js";
import { A as cr, C as lr, D as ur, E as dr, F as fr, I as pr, M as mr, N as hr, O as gr, P as _r, S as ei, T as ti, _ as ni, b as ri, c as ii, d as ai, f as oi, g as si, h as ci, j as li, k as ui, l as di, m as fi, n as pi, p as mi, r as hi, s as gi, t as _i, v as ea, w as ta, x as na, y as ra } from "./client-rwzPLkyt.js";
import { t as ia } from "./Modal-CyH7BJ5H.js";
import { t as Y } from "./Button-n-RtX8oL.js";
import { t as aa } from "./Menu-fBwFkdel.js";
import { a as oa, i as sa, n as ca, r as la } from "./usePlayerStore-COIkrReu.js";
import { a as ua, i as da, n as fa, o as pa, r as ma, s as ha, t as ga } from "./ThumbRating-D_31lu1D.js";
import { n as _a, t as eo } from "./useApiBase-BXD5Hbq6.js";
import { C as to, E as no, S as ro, T as io, _ as ao, a as oo, b as so, c as co, d as lo, f as uo, g as fo, h as po, i as mo, l as ho, m as go, n as _o, o as es, p as ts, r as ns, s as rs, t as is, u as as, v as os, w as ss, x as cs, y as ls } from "./cast-B2oTx-rI.js";
import { t as us } from "./NetworkHealthIndicator-Cscu3B_B.js";
import { t as X } from "./useToastStore-C-q9iRWV.js";
import { a as ds, i as fs, n as ps, r as ms, t as hs } from "./Kbd-xDGh7uID.js";
import { t as gs } from "./useLibrariesStore-Dz-AZhnN.js";
import { n as _s, t as ec } from "./HomeRow-DtRFwkpf.js";
import { a as tc, i as nc, n as Z, r as rc, t as Q } from "./focusable-ahrMYzj0.js";
import { t as ic } from "./Tooltip-BRrxBP6Z.js";
import { t as ac } from "./Spinner-BNPCpEF_.js";
import { a as oc } from "./shortcuts-DAF0RNyY.js";
import { t as sc } from "./safeHref-DBJvnC9v.js";
import { t as cc } from "./EmptyState-DV5LJXhi.js";
import { n as lc, r as uc, t as dc } from "./useServerStore-XMDpISqo.js";
import { a as fc, c as pc, i as mc, l as hc, n as gc, o as _c, r as el, s as tl, t as nl, u as rl } from "./useConnectionStore-Bp5S0PX_.js";
import { i as il, n as al, r as ol, t as sl } from "./usePageTitle-B0s_b3Ed.js";
import { t as cl } from "./PageHint-DL2folj6.js";
import { o as ll, t as ul } from "./MediaCard-CnR2erHM.js";
import { t as dl } from "./MediaGrid-Ck-jcmRc.js";
import { t as fl } from "./MediaRow-0e3f7SPo.js";
import { n as pl, t as ml } from "./metadata-sources-DRpf-Din.js";
import { t as hl } from "./Badge-u0QdzKlo.js";
import { t as gl } from "./Slider-Cr8wLRaQ.js";
import { t as _l } from "./Switch-Bgy2FZNh.js";
import { t as eu } from "./Chip-tcPYV3JD.js";
import { t as tu } from "./Select-DMjSihbS.js";
import { t as nu } from "./Combobox-et3gfVym.js";
import { t as ru } from "./ConfirmDialog-BNHhCGWQ.js";
import { t as iu } from "./Skeleton-C0omMph1.js";
import { n as au, t as ou } from "./logs-B0rPSZts.js";
import { t as su } from "./Tabs-89Ro_6S_.js";
import { t as cu } from "./dashboard-B-5AqmwY.js";
import { t as lu } from "./Input-Dc0C1E8F.js";
import { t as uu } from "./Card-B06ZPJtq.js";
import { a as du, c as fu, d as pu, f as mu, h as hu, i as gu, l as _u, m as ed, n as td, o as nd, p as rd, r as id, s as ad, t as od, u as sd } from "./users-ClNjOoj0.js";
import { i as cd, n as ld, r as ud } from "./webhooks-9raUZCVh.js";
import { t as dd } from "./services-CJg7iZPK.js";
import { t as fd } from "./integrations-DkEs79uD.js";
import { t as pd } from "./backup-DQFVF5gH.js";
import { t as md } from "./cast-DU-WAqf-.js";
import { t as hd } from "./dlnaServer-D_qMIcPC.js";
import { t as gd } from "./remoteAccess-CW-3Cz3L.js";
import { t as _d } from "./liveTv-BV5PmydG.js";
import { t as ef } from "./collections-D4DlajdA.js";
import { t as tf } from "./history-3StCCgnU.js";
import { t as nf } from "./syncPlay-DPaUWx1E.js";
import { n as rf, r as af, t as of } from "./libraries-q12h2Uxw.js";
import { n as sf, r as cf, t as lf } from "./useSettingsPrefs-AsTwqVSW.js";
import { i as uf, n as df, r as ff, t as pf } from "./plugins-eDxCLtRj.js";
import { n as mf, r as hf, t as gf } from "./maintenance-CDwK0_37.js";
import { t as _f } from "./hubDashboard-BxpGSYfB.js";
import { n as ep, t as tp } from "./media-query-BSZV7EI8.js";
import { t as np } from "./LoginForm-Du0dZjZ6.js";
import { t as rp } from "./SignupForm-BKqANbgT.js";
import { r as ip } from "./wireErrors-45dNZS2d.js";
import { t as ap } from "./useMediaStore-Bp0NuvuQ.js";
import { a as op, i as sp, n as cp, r as lp, t as up } from "./libraries-Cwfwcwbu.js";
import { n as dp, t as fp } from "./debounce-Cz3OzTuk.js";
import { n as pp, t as mp } from "./useThemesStore-CAV2J3b7.js";
import { t as hp } from "./useOnline-BNl9otos.js";
import { t as gp } from "./HelpText-BopSycxL.js";
import { t as _p } from "./useAnchoredPlacement-BQatBxmG.js";
// src/components/ui/Sheet.vue?vue&type=script&setup=true&lang.ts
var em = ["aria-labelledby"], tm = {
	key: 0,
	class: "phlix-sheet__header"
}, nm = ["id"], rm = { class: "phlix-sheet__body" }, im = {
	key: 1,
	class: "phlix-sheet__footer"
}, am = /*#__PURE__*/ q(/* @__PURE__ */ p({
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
		let { t: a } = G(), u = e, f = r, p = i(() => u.modelValue), m = E(null), h = N();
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
				e.title || !e.hideClose ? (C(), c("header", tm, [e.title ? (C(), c("h2", {
					key: 0,
					id: M(h),
					class: "phlix-sheet__title"
				}, A(e.title), 9, nm)) : s("", !0), e.hideClose ? s("", !0) : (C(), o(H, {
					key: 1,
					name: "x",
					label: M(a)("common.close"),
					size: "sm",
					onClick: g
				}, null, 8, ["label"]))])) : s("", !0),
				l("div", rm, [O(r.$slots, "default", {}, void 0, !0)]),
				r.$slots.footer ? (C(), c("footer", im, [O(r.$slots, "footer", {}, void 0, !0)])) : s("", !0)
			], 8, em)], 34)) : s("", !0)]),
			_: 3
		}, 8, ["name"])]));
	}
}), [["__scopeId", "data-v-a92a778e"]]);
// src/composables/useHeaderHideOnScroll.ts
function om(e) {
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
var sm = { class: "shell" }, cm = {
	class: "shell__skip",
	href: "#main"
}, lm = { class: "shell__inner" }, um = { class: "shell__brand" }, dm = ["aria-label"], fm = { class: "shell__actions" }, pm = {
	id: "main",
	tabindex: "-1",
	class: "shell__main"
}, mm = {
	key: 0,
	class: "shell__footer"
}, hm = /*#__PURE__*/ q(/* @__PURE__ */ p({
	__name: "AppLayout",
	setup(e) {
		let t = ht(), n = E(!1), r = E(null), { t: i } = G(), { isHidden: a } = om(r);
		return (e, f) => (C(), c("div", sm, [
			l("a", cm, A(M(i)("shell.skipToContent")), 1),
			d(ae, { enabled: M(t).atmosphere }, null, 8, ["enabled"]),
			l("header", {
				ref_key: "barRef",
				ref: r,
				class: v(["shell__bar", { "is-hidden": M(a) }])
			}, [l("div", lm, [
				l("div", um, [O(e.$slots, "logo", {}, () => [f[3] ||= l("span", { class: "shell__wordmark" }, [u("Phlix"), l("span", { class: "shell__dot" }, ".")], -1)], !0)]),
				l("nav", {
					class: "shell__nav",
					"aria-label": M(i)("shell.primaryNav")
				}, [O(e.$slots, "nav", {}, void 0, !0)], 8, dm),
				f[4] ||= l("span", { class: "shell__spacer" }, null, -1),
				l("div", fm, [O(e.$slots, "actions", {}, void 0, !0)]),
				e.$slots.nav ? (C(), o(H, {
					key: 0,
					class: "shell__hamburger",
					name: "menu",
					label: M(i)("shell.openMenu"),
					variant: "ghost",
					onClick: f[0] ||= (e) => n.value = !0
				}, null, 8, ["label"])) : s("", !0)
			])], 2),
			l("main", pm, [O(e.$slots, "default", {}, void 0, !0)]),
			e.$slots.footer ? (C(), c("footer", mm, [O(e.$slots, "footer", {}, void 0, !0)])) : s("", !0),
			d(am, {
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
}), [["__scopeId", "data-v-d852cbda"]]), gm = {
	key: 0,
	class: "custody-starve",
	role: "status",
	"aria-live": "polite"
}, _m = { class: "custody-starve__copy" }, eh = /*#__PURE__*/ q(/* @__PURE__ */ p({
	__name: "CustodyStarveBanner",
	setup(e) {
		let t = _n(), { t: n } = G(), r = i(() => t.syncPlayCustodyStarved || t.hubRelayCustodyStarved), a = E(!1);
		F(r, (e, t) => {
			e && !t && (a.value = !1);
		});
		let o = i(() => r.value && !a.value);
		return (e, t) => o.value ? (C(), c("div", gm, [
			d(K, {
				name: "alert",
				class: "custody-starve__icon"
			}),
			l("span", _m, A(M(n)("shell.custodyStarveBanner")), 1),
			l("button", {
				type: "button",
				class: "custody-starve__dismiss",
				onClick: t[0] ||= (e) => a.value = !0
			}, A(M(n)("common.dismiss")), 1)
		])) : s("", !0);
	}
}), [["__scopeId", "data-v-78f27d2e"]]), th = ["aria-label", "title"], nh = /*#__PURE__*/ q(/* @__PURE__ */ p({
	__name: "ThemeToggle",
	setup(e) {
		let t = ht(), { t: n } = G(), r = h(V, null), a = [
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
		}, [d(K, { name: m.value }, null, 8, ["name"])], 8, th));
	}
}), [["__scopeId", "data-v-bfefba1b"]]);
function rh(e) {
	return e?.features?.profiles ?? e?.app !== "hub";
}
// src/app/shellPaths.ts
function ih(e) {
	return e?.routerBase ?? "/app";
}
// src/app/UserMenu.vue?vue&type=script&setup=true&lang.ts
var ah = ["aria-label", "aria-expanded"], oh = {
	key: 0,
	class: "usermenu__avatar"
}, sh = ["src", "alt"], ch = ["data-initials"], lh = ["aria-label"], uh = { class: "usermenu__head" }, dh = { class: "usermenu__avatar usermenu__avatar--lg" }, fh = ["src", "alt"], ph = ["data-initials"], mh = { class: "usermenu__name" }, hh = /*#__PURE__*/ q(/* @__PURE__ */ p({
	__name: "UserMenu",
	setup(t) {
		let n = J(), r = nr(), a = ie(), f = h("phlixConfig", null), p = i(() => ih(f)), m = i(() => rh(f)), { t: g } = G(), { imgSrc: _ } = sr(), v = E(!1), y = E(null), x = E(null), S = i(() => n.user?.username || n.user?.name || n.user?.email || g("shell.account")), w = E(!1);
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
		}, [M(n).isLoggedIn ? (C(), c("span", oh, [M(n).user?.avatar_url && !w.value ? (C(), c("img", {
			key: 0,
			src: M(_)(M(n).user.avatar_url),
			alt: S.value,
			class: "usermenu__avatar-img",
			onError: r[0] ||= (e) => w.value = !0
		}, null, 40, sh)) : (C(), c("span", {
			key: 1,
			class: "usermenu__avatar-initials",
			"data-initials": T(S.value),
			"aria-hidden": "true"
		}, null, 8, ch))])) : (C(), o(K, {
			key: 1,
			name: "user"
		}))], 8, ah), v.value ? (C(), c("div", {
			key: 0,
			ref_key: "panelEl",
			ref: x,
			class: "usermenu__panel",
			role: "menu",
			"aria-label": M(g)("shell.account"),
			tabindex: "-1",
			onKeydown: ee
		}, [M(n).isLoggedIn ? (C(), c(e, { key: 0 }, [
			l("div", uh, [l("span", dh, [M(n).user?.avatar_url && !w.value ? (C(), c("img", {
				key: 0,
				src: M(_)(M(n).user.avatar_url),
				alt: S.value,
				class: "usermenu__avatar-img",
				onError: r[2] ||= (e) => w.value = !0
			}, null, 40, fh)) : (C(), c("span", {
				key: 1,
				class: "usermenu__avatar-initials",
				"data-initials": T(S.value),
				"aria-hidden": "true"
			}, null, 8, ph))]), l("span", mh, A(S.value), 1)]),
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
		}, [d(K, { name: "user" }), u(" " + A(M(g)("shell.signIn")), 1)]))], 40, lh)) : s("", !0)], 512));
	}
}), [["__scopeId", "data-v-a7848e73"]]), gh = { class: "pin-prompt__hint" }, _h = {
	class: "pin-prompt__label",
	for: "pin-prompt-field"
}, eg = [
	"disabled",
	"aria-describedby",
	"aria-invalid",
	"value"
], tg = ["id"], ng = { class: "pin-prompt__actions" }, rg = /*#__PURE__*/ q(/* @__PURE__ */ p({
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
		let n = e, r = t, a = nr(), { t: f } = G(), p = E(""), m = E(!1), h = E(""), g = E(null), v = i(() => `pin-prompt-error-${n.profileId || "none"}`), y = i(() => p.value.length > 0 && !m.value);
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
		return (t, n) => (C(), o(ia, {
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
				l("p", gh, A(M(f)("profiles.pinHint", { name: e.profileName })), 1),
				l("label", _h, A(M(f)("profiles.pinLabel")), 1),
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
				}, null, 40, eg),
				h.value ? (C(), c("p", {
					key: 0,
					id: v.value,
					class: "pin-prompt__error",
					"data-testid": "pin-prompt-error",
					role: "alert",
					"aria-live": "assertive"
				}, A(h.value), 9, tg)) : s("", !0),
				l("div", ng, [d(Y, {
					variant: "ghost",
					type: "button",
					disabled: m.value,
					onClick: x
				}, {
					default: I(() => [u(A(M(f)("profiles.cancel")), 1)]),
					_: 1
				}, 8, ["disabled"]), d(Y, {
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
}), [["__scopeId", "data-v-8e5e15e2"]]), ig = ["aria-label"], ag = { class: "whos__inner" }, og = { class: "whos__title" }, sg = {
	key: 0,
	class: "whos__states",
	"data-testid": "whos-loading",
	"aria-live": "polite"
}, cg = { class: "whos__state-text" }, lg = {
	key: 1,
	class: "whos__states",
	"data-testid": "whos-error",
	role: "alert"
}, ug = { class: "whos__state-text" }, dg = {
	key: 2,
	class: "whos__grid"
}, fg = [
	"disabled",
	"data-testid",
	"onClick"
], pg = {
	class: "whos__avatar",
	"aria-hidden": "true"
}, mg = ["src"], hg = {
	key: 1,
	class: "whos__avatar-initials"
}, gg = { class: "whos__name" }, _g = {
	key: 0,
	class: "whos__active-badge"
}, e_ = {
	key: 3,
	class: "whos__inline-error",
	role: "alert"
}, t_ = /*#__PURE__*/ q(/* @__PURE__ */ p({
	__name: "WhoIsWatching",
	setup(t) {
		let n = nr(), r = J(), a = ie(), { t: o } = G(), u = h("phlixConfig", null), f = i(() => {
			let e = n.error ?? "", t = n.errorCode;
			if (t === null) return e;
			if (dr(t)) return ei(t, u?.locale, e);
			let r = o(t);
			return r === t ? e : r;
		}), { imgSrc: p } = sr(), m = i(() => n.loading && !n.loaded), g = i(() => n.loaded === !1 && n.error !== null), y = E(null), b = E(!0);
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
		}, [l("div", ag, [
			l("h1", og, A(M(o)("profiles.whoIsWatching")), 1),
			m.value ? (C(), c("div", sg, [r[3] ||= l("span", {
				class: "whos__spinner",
				"aria-hidden": "true"
			}, null, -1), l("p", cg, A(M(o)("profiles.loading")), 1)])) : g.value ? (C(), c("div", lg, [
				l("p", ug, A(f.value), 1),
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
			])) : (C(), c("ul", dg, [(C(!0), c(e, null, D(M(n).profiles, (e) => (C(), c("li", {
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
				l("span", pg, [e.avatar_url ? (C(), c("img", {
					key: 0,
					src: M(p)(e.avatar_url),
					alt: "",
					class: "whos__avatar-img"
				}, null, 8, mg)) : (C(), c("span", hg, A(w(e.name)), 1))]),
				l("span", gg, A(e.name), 1),
				e.is_active ? (C(), c("span", _g, A(M(o)("profiles.active")), 1)) : s("", !0)
			], 10, fg)]))), 128))])),
			M(n).error && M(n).loaded ? (C(), c("p", e_, A(f.value), 1)) : s("", !0),
			d(rg, {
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
		])], 8, ig));
	}
}), [["__scopeId", "data-v-9d3b6003"]]), n_ = ["aria-label"], r_ = ["src", "poster"], i_ = { class: "mini__body" }, a_ = { class: "mini__title" }, o_ = { class: "mini__controls" }, s_ = ["aria-label"], c_ = ["aria-label", "aria-pressed"], l_ = ["aria-label"], u_ = ["aria-label"], d_ = {
	class: "mini__progress",
	"aria-hidden": "true"
}, f_ = /*#__PURE__*/ q(/* @__PURE__ */ p({
	__name: "MiniPlayer",
	emits: ["expand"],
	setup(e, { emit: t }) {
		let { imgSrc: r } = sr(), a = t, u = oa(), f = _n(), { t: p } = G(), m = E(null), g = E(null), _ = h("resumeReporter", null), S = !1, w = fa(), T = _a(), D = i(() => u.current ? w.isFavorite(u.current.id) : !1);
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
				let r = await no(e, n, {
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
				}, null, 40, r_),
				l("div", i_, [l("p", a_, A(j.value), 1), l("div", o_, [
					l("button", {
						type: "button",
						class: "mini__btn",
						"aria-label": M(u).playing ? M(p)("player.pause") : M(p)("player.play"),
						onClick: te
					}, [d(K, { name: M(u).playing ? "pause" : "play" }, null, 8, ["name"])], 8, s_),
					M(u).current ? (C(), c("button", {
						key: 0,
						type: "button",
						class: v(["mini__btn mini__btn--favorite", { "is-on": D.value }]),
						"aria-label": D.value ? M(p)("itemActions.removeFavorite") : M(p)("itemActions.addFavorite"),
						"aria-pressed": D.value ? "true" : "false",
						onClick: O
					}, [d(K, { name: D.value ? "bookmark" : "bookmark-plus" }, null, 8, ["name"])], 10, c_)) : s("", !0),
					l("button", {
						type: "button",
						class: "mini__btn",
						"aria-label": M(p)("player.expand"),
						onClick: B
					}, [d(K, { name: "expand" })], 8, l_),
					l("button", {
						type: "button",
						class: "mini__btn mini__btn--close",
						"aria-label": M(p)("player.closePlayer"),
						onClick: ne
					}, [d(K, { name: "x" })], 8, u_)
				])]),
				l("div", d_, [l("div", {
					class: "mini__progress-fill",
					style: y({ transform: `scaleX(${N.value})` })
				}, null, 4)])
			], 8, n_)) : s("", !0)]),
			_: 1
		}));
	}
}), [["__scopeId", "data-v-eccd11b2"]]), p_ = ["aria-label"], m_ = [
	"role",
	"onPointerenter",
	"onPointerleave",
	"onFocusin",
	"onFocusout"
], h_ = { class: "phlix-toast__content" }, g_ = {
	key: 0,
	class: "phlix-toast__title"
}, __ = { class: "phlix-toast__message" }, e1 = ["onClick"], t1 = 0, n1 = /*#__PURE__*/ q(/* @__PURE__ */ p({
	__name: "ToastHost",
	props: { position: { default: "bottom" } },
	setup(n) {
		let { t: i } = G(), a = X(), u = {
			neutral: "info",
			success: "success",
			warning: "alert",
			error: "error",
			info: "info"
		}, f = (e) => e.icon ?? u[e.tone];
		return x(() => {
			t1++;
		}), b(() => {
			t1--;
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
				l("div", h_, [e.title ? (C(), c("p", g_, A(e.title), 1)) : s("", !0), l("p", __, A(e.message), 1)]),
				e.action ? (C(), c("button", {
					key: 0,
					type: "button",
					class: "phlix-toast__action",
					onClick: (t) => {
						e.action.onClick(), M(a).dismiss(e.id);
					}
				}, A(e.action.label), 9, e1)) : s("", !0),
				d(H, {
					name: "x",
					label: M(i)("common.dismiss"),
					size: "sm",
					class: "phlix-toast__close",
					onClick: (t) => M(a).dismiss(e.id)
				}, null, 8, ["label", "onClick"])
			], 42, m_))), 128))]),
			_: 1
		})], 10, p_)]));
	}
}), [["__scopeId", "data-v-835da51e"]]);
// src/composables/useCommandPaletteHotkey.ts
function r1() {
	let e = ds(), t = (t) => {
		!t.metaKey && !t.ctrlKey || t.altKey || t.key !== "k" && t.key !== "K" || (t.preventDefault(), e.togglePalette());
	};
	typeof document < "u" && typeof document.addEventListener == "function" && (document.addEventListener("keydown", t), S(() => document.removeEventListener("keydown", t)));
}
// src/composables/usePreconnect.ts
function i1(e, t) {
	let n = (e ?? "").trim(), r;
	if (!n) return null;
	try {
		r = t ? new URL(n, t) : new URL(n);
	} catch {
		return null;
	}
	return r.protocol === "http:" || r.protocol === "https:" ? r.origin : null;
}
function a1(e) {
	let t = i1(e.documentOrigin) ?? void 0, n = (e.imageOrigin ?? "").trim() || (e.apiBase ?? "").trim();
	if (!n) return null;
	let r = i1(n, t);
	return !r || t && r === t ? null : r;
}
function o1(e, t) {
	let n = document.head.querySelectorAll(`link[rel~="${e}"]`);
	for (let e of Array.from(n)) if (i1(e.href) === t) return !0;
	return !1;
}
function s1(e, t, n, r) {
	if (o1(e, t)) return;
	let i = document.createElement("link");
	i.rel = e, i.href = t, n && (i.crossOrigin = "anonymous"), document.head.appendChild(i), r.push(i);
}
function c1(e, t = {}) {
	if (typeof document > "u" || typeof window > "u") return;
	let n = i1(window.location?.origin), r = Array.isArray(e) ? e : e == null ? [] : [e], i = [], a = /* @__PURE__ */ new Set();
	for (let e of r) {
		let r = i1(e);
		r && (n && r === n || a.has(r) || (a.add(r), s1("preconnect", r, t.crossOrigin === !0, i), s1("dns-prefetch", r, !1, i)));
	}
	i.length && S(() => {
		for (let e of i) e.remove();
		i.length = 0;
	});
}
// src/composables/useResumeReporter.ts
var l1 = "phlix.deviceId", u1 = 15e3;
function d1(e) {
	return e instanceof mr && (e.status === 401 || e.status === 404);
}
function f1() {
	if (typeof localStorage > "u") return "web";
	try {
		let e = localStorage.getItem(l1);
		return e || (e = typeof crypto < "u" && typeof crypto.randomUUID == "function" ? crypto.randomUUID() : `web-${Date.now()}-${Math.random().toString(36).slice(2)}`, localStorage.setItem(l1, e)), e;
	} catch {
		return "web";
	}
}
function p1() {
	let e = oa(), t = J(), n = f1(), r = null, i = 0, a = !1, o = null;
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
		if (!(a || !n && l - i < u1)) {
			a = !0;
			try {
				let n = await s();
				if (!n) return;
				await t.client.post(`/api/v1/sessions/${encodeURIComponent(n)}/progress`, {
					media_item_id: c.id,
					position_ticks: Math.floor(e.position * sa),
					duration_ticks: Math.floor(e.duration * sa),
					is_paused: !e.playing
				}), i = l;
			} catch (e) {
				d1(e) && (r = null);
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
				d1(e) && (r = null);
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
					position_ticks: Math.floor(i.position * sa),
					duration_ticks: Math.floor(i.duration * sa),
					is_paused: !i.playing
				});
			} catch (e) {
				d1(e) && (r = null);
			}
		}
	};
}
// src/composables/spatial-nav.ts
function m1(e) {
	return {
		x: (e.left + e.right) / 2,
		y: (e.top + e.bottom) / 2
	};
}
var h1 = .5, g1 = 2, _1 = 1e6;
function e0(e, t, n, r) {
	return e < r && n < t;
}
function t0(e, t, n) {
	let r = m1(e), i = null, a = 1e400;
	for (let o of n) {
		let n = m1(o.rect), s, c, l;
		switch (t) {
			case "right":
				if (n.x <= r.x + h1) continue;
				s = n.x - r.x, c = Math.abs(n.y - r.y), l = e0(e.top, e.bottom, o.rect.top, o.rect.bottom);
				break;
			case "left":
				if (n.x >= r.x - h1) continue;
				s = r.x - n.x, c = Math.abs(n.y - r.y), l = e0(e.top, e.bottom, o.rect.top, o.rect.bottom);
				break;
			case "down":
				if (n.y <= r.y + h1) continue;
				s = n.y - r.y, c = Math.abs(n.x - r.x), l = e0(e.left, e.right, o.rect.left, o.rect.right);
				break;
			case "up":
				if (n.y >= r.y - h1) continue;
				s = r.y - n.y, c = Math.abs(n.x - r.x), l = e0(e.left, e.right, o.rect.left, o.rect.right);
		}
		let u = s + g1 * c;
		l && (u -= _1), (u < a || u === a && (i === null || o.id < i.id)) && (a = u, i = o);
	}
	return i;
}
// src/composables/useSpatialNav.ts
var n0 = {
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
function r0(e) {
	return e.width <= 0 && e.height <= 0;
}
function i0() {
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
function a0(e = {}) {
	let t = {
		...n0,
		...e.keymap
	};
	function n() {
		let e = [], t = /* @__PURE__ */ new Map(), n = 0;
		for (let r of Z) {
			let i = r.getBoundingClientRect();
			if (r0(i)) continue;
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
		for (let n of oe(e)) t.add(n);
		let n = [], r = /* @__PURE__ */ new Map(), i = 0;
		for (let e of t) {
			let t = e.getBoundingClientRect();
			if (r0(t)) continue;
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
			if (!r0(e)) return $(e);
		}
		if (t && Z.has(t)) {
			let e = t.getBoundingClientRect();
			if (!r0(e)) return $(e);
		}
		if (t && t !== document.body && t !== document.documentElement) {
			let e = t.getBoundingClientRect();
			if (!r0(e) && function(e) {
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
		let l = typeof document < "u" ? document.activeElement : null, u = t0(c, t, l ? o.filter((e) => s.get(e.id) !== l) : o);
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
		if (!j(e.enabled ?? !1) || t.defaultPrevented || t.ctrlKey || t.metaKey || t.altKey || oc(t.target)) return;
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
			i0()[0]?.focus();
		},
		layerDepth: () => se.depth(),
		clearLayerFocus: () => se.clear(),
		registry: Z
	};
}
var o0 = /^[A-Za-z][A-Za-z0-9_-]*$/;
function s0(e) {
	let t = e.tagName.toLowerCase(), n = e.parentElement;
	if (!n) return t;
	let r = 0, i = 0;
	for (let t of n.children) t.tagName === e.tagName && (r += 1, t === e && (i = r));
	return r > 1 ? `${t}:nth-of-type(${i})` : t;
}
function c0() {
	if (typeof document > "u") return null;
	let e = document.activeElement;
	if (!(e instanceof HTMLElement) || e === document.body || e === document.documentElement) return null;
	if (e.id && o0.test(e.id)) return `#${e.id}`;
	let t = [], n = e;
	for (; n && n !== document.body;) {
		if (t.unshift(s0(n)), n.id && o0.test(n.id)) return "#" + n.id + (t.length > 1 ? " > " + t.slice(1).join(" > ") : "");
		n = n.parentElement;
	}
	return t.length > 0 ? t.join(" > ") : null;
}
function l0(e) {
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
var u0 = /Macintosh|Mac OS X|iPhone|iPad|iPod/;
function d0(e) {
	return function(e) {
		let t = e ?? (typeof navigator < "u" ? navigator.userAgent : "");
		return u0.test(t);
	}(e) ? "⌘K" : "Ctrl+K";
}
// src/app/PhlixApp.vue?vue&type=script&setup=true&lang.ts
var f0 = ["src", "alt"], p0 = { class: "brand-wordmark" }, m0 = {
	key: 1,
	class: "brand-tagline"
}, h0 = ["aria-expanded"], g0 = /*#__PURE__*/ q(/* @__PURE__ */ p({
	__name: "PhlixApp",
	setup(t) {
		ss();
		let n = ds(), r = ie(), a = re(), { t: p } = G(), m = X(), g = cs(), _ = i(() => a.meta?.fullBleed === !0 && g.theaterActive);
		if (r1(), typeof window < "u") {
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
		let y = f(() => import("./CommandPalette-4ce-yj_V.js"));
		function b(e) {
			r.push({
				name: "player",
				params: { id: e }
			});
		}
		let x = h("phlixConfig", null);
		if (x?.spatialNav) {
			let e = x.spatialNav;
			a0({
				enabled: () => j(e.enabled ?? !0),
				keymap: e.keymap,
				onEdge: e.onEdge
			});
		}
		c1(a1({
			imageOrigin: x?.imageOrigin ?? null,
			apiBase: x?.apiBase ?? null,
			documentOrigin: typeof window < "u" ? window.location.origin : null
		}));
		let T = J(), E = nr(), O = i(() => rh(x));
		F(() => T.isLoggedIn && O.value, (e) => {
			e && E.load();
		}, { immediate: !0 });
		let N = x?.features?.resumeSync ?? x?.app !== "hub", { syncResume: P } = _s();
		F(() => T.isLoggedIn, (e) => {
			e && N && P();
		}, { immediate: !0 }), w("resumeReporter", p1());
		let R = i(() => x?.branding ?? {}), ee = i(() => R.value.wordmark ?? "Phlix"), B = gs();
		function ne(e) {
			if (!B.loaded) return !1;
			let t = Array.isArray(e) ? e : [e];
			return B.items.some((e) => t.includes(e.type));
		}
		function V(e) {
			return (!e.requiresAdmin || T.isAdmin) && (!e.requiresLibraryType || ne(e.requiresLibraryType));
		}
		let ae = i(() => (x?.menu ?? []).filter((e) => V(e)));
		function U(e) {
			return (e.children ?? []).filter((e) => V(e));
		}
		function oe(e) {
			if (e.to) {
				r.push(e.to);
				return;
			}
			let t = e.href ? sc(e.href) : void 0;
			t && (e.target === "_blank" ? window.open(t, "_blank", "noopener,noreferrer") : window.location.assign(t));
		}
		let se = i(() => {
			var e = x;
			return e?.home ?? ih(e);
		}), W = i(() => ih(x)), ce = i(() => (x?.menu ?? []).some((e) => e.libraryLinks || e.requiresLibraryType || (e.children ?? []).some((e) => e.requiresLibraryType))), le = _a();
		return F(() => T.isLoggedIn && ce.value ? le.value : null, (e) => {
			e !== null && B.load(e);
		}, { immediate: !0 }), (t, r) => (C(), o(hm, { class: v({ "shell--flush": _.value }) }, {
			logo: I(() => [L((C(), o(M(z), {
				to: se.value,
				class: "brand"
			}, {
				default: I(() => [
					R.value.logoSrc ? (C(), c("img", {
						key: 0,
						src: R.value.logoSrc,
						alt: R.value.logoAlt ?? ee.value,
						class: "brand-logo"
					}, null, 8, f0)) : s("", !0),
					l("span", p0, [u(A(ee.value), 1), r[1] ||= l("span", { class: "brand-dot" }, ".", -1)]),
					R.value.tagline ? (C(), c("span", m0, A(R.value.tagline), 1)) : s("", !0)
				]),
				_: 1
			}, 8, ["to"])), [[M(Q)]])]),
			nav: I(() => [ae.value.length ? (C(!0), c(e, { key: 0 }, D(ae.value, (t) => (C(), c(e, { key: t.id }, [U(t).length ? (C(), o(aa, {
				key: 0,
				items: function(e) {
					return U(e).map((e) => ({
						key: e.id,
						label: e.label,
						disabled: !(e.to || e.href && sc(e.href)),
						onClick: () => oe(e)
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
				}, null, 8, ["name"])) : s("", !0), u(" " + A(t.label), 1)], 10, h0)), [[M(Q)]])]),
				_: 2
			}, 1032, ["items"])) : function(e) {
				return !!e.children?.length;
			}(t) ? s("", !0) : (C(), c(e, { key: 1 }, [L((C(), o(k(t.href ? "a" : M(z)), {
				to: t.href ? void 0 : t.to,
				href: t.href ? M(sc)(t.href) : void 0,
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
			])), [[M(Q)]]), (C(!0), c(e, null, D(t.libraryLinks ? M(B).items : [], (e) => L((C(), o(M(z), {
				key: `${t.id}-${e.id}`,
				to: {
					name: "library",
					params: { id: e.id }
				},
				class: "nav-link nav-link--sub"
			}, {
				default: I(() => [u(A(e.name), 1)]),
				_: 2
			}, 1032, ["to"])), [[M(Q)]])), 128))], 64))], 64))), 128)) : (C(), c(e, { key: 1 }, [
				L((C(), o(M(z), {
					to: se.value,
					class: "nav-link"
				}, {
					default: I(() => [u(A(M(p)("shell.browse")), 1)]),
					_: 1
				}, 8, ["to"])), [[M(Q)]]),
				L((C(), o(M(z), {
					to: `${W.value}/recommendations`,
					class: "nav-link"
				}, {
					default: I(() => [u(A(M(p)("shell.recommendations")), 1)]),
					_: 1
				}, 8, ["to"])), [[M(Q)]]),
				L((C(), o(M(z), {
					to: `${W.value}/explore`,
					class: "nav-link"
				}, {
					default: I(() => [u(A(M(p)("shell.explore")), 1)]),
					_: 1
				}, 8, ["to"])), [[M(Q)]]),
				L((C(), o(M(z), {
					to: `${W.value}/syncplay`,
					class: "nav-link"
				}, {
					default: I(() => [u(A(M(p)("syncplay.syncPlay")), 1)]),
					_: 1
				}, 8, ["to"])), [[M(Q)]]),
				L((C(), o(M(z), {
					to: `${W.value}/music`,
					class: "nav-link"
				}, {
					default: I(() => [u(A(M(p)("music.nav")), 1)]),
					_: 1
				}, 8, ["to"])), [[M(Q)]]),
				L((C(), o(M(z), {
					to: `${W.value}/playlists`,
					class: "nav-link"
				}, {
					default: I(() => [u(A(M(p)("shell.playlists")), 1)]),
					_: 1
				}, 8, ["to"])), [[M(Q)]]),
				L((C(), o(M(z), {
					to: `${W.value}/settings`,
					class: "nav-link"
				}, {
					default: I(() => [u(A(M(p)("shell.settings")), 1)]),
					_: 1
				}, 8, ["to"])), [[M(Q)]])
			], 64))]),
			actions: I(() => [
				L(d(H, {
					name: "search",
					label: M(p)("shell.openCommandPalette", { chord: M(d0)() }),
					variant: "ghost",
					onClick: r[0] ||= (e) => M(n).openPalette()
				}, null, 8, ["label"]), [[M(Q)]]),
				d(nh),
				M(T).isAdmin ? (C(), o(us, { key: 0 })) : s("", !0),
				d(hh)
			]),
			default: I(() => [
				_.value ? s("", !0) : (C(), o(eh, { key: 0 })),
				d(M(te)),
				M(E).gateOpen || M(E).arming && !M(E).loaded ? (C(), o(t_, { key: 1 })) : s("", !0),
				M(n).open ? (C(), o(M(y), { key: 2 })) : s("", !0),
				M(T).isLoggedIn ? (C(), o(f_, {
					key: 3,
					onExpand: b
				})) : s("", !0),
				d(n1)
			]),
			_: 1
		}, 8, ["class"]));
	}
}), [["__scopeId", "data-v-65561357"]]), _0 = { class: "phlix-not-found" }, ev = /*#__PURE__*/ q(/* @__PURE__ */ p({
	__name: "NotFoundPage",
	setup(e) {
		let { t } = G(), n = ie();
		function r() {
			n.hasRoute("browse") ? n.replace({ name: "browse" }) : n.replace("/");
		}
		return (e, n) => (C(), c("div", _0, [d(cc, {
			icon: "search",
			title: M(t)("notFound.title"),
			description: M(t)("notFound.description")
		}, {
			actions: I(() => [d(Y, {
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
}), [["__scopeId", "data-v-c6233715"]]), tv = "1.1.2", nv = null, rv = [
	"login",
	"signup",
	"connect"
], iv = /dynamically imported module|importing a module script failed|preload css|loading chunk|chunkloaderror/i;
function av(e, t, n = !1, r = { name: "browse" }) {
	let i = typeof e.name == "string" ? e.name : "";
	return rv.includes(i) || e.meta?.public === !0 ? !0 : t ? e.meta?.requiresAdmin === !0 && !n ? r : !0 : {
		name: "login",
		query: e.fullPath ? { redirect: e.fullPath } : {}
	};
}
var ov = "mcp-tokens", sv = "mcp-tokens", cv = "/app", lv = "/player/:id";
function uv(e = cv, t) {
	return {
		id: ov,
		label: pe(t)("nav.mcpTokens"),
		icon: "key",
		to: `${e}/${sv}`
	};
}
var dv = "library", fv = "music", pv = "music";
function mv(e, t, n = !0) {
	return e.name === fv || e.name !== dv || !n || t !== pv ? null : { name: fv };
}
function hv(e, t) {
	var n;
	let r = e.meta?.title;
	if (typeof r == "string" && r) return t(r);
	let i = (n = typeof e.name == "string" ? e.name : "") ? nv?.(n) ?? null : null;
	return i ? t("shell.navAdminGroup", { label: i }) : null;
}
function gv(e, t) {
	if (e !== "hub" || t === null || t === "") return "";
	let n;
	try {
		n = new URL(t);
	} catch {
		return console.warn(`[phlix-ui] mediaDirectBaseFor: rejected currentServerUrl (${t}) — not an absolute URL (phlix-ui-shell-044); media falls back to the relay/api base.`), "";
	}
	return n.protocol !== "https:" && n.protocol !== "http:" ? (console.warn(`[phlix-ui] mediaDirectBaseFor: rejected currentServerUrl (${t}) — scheme ${n.protocol} is not https:/http: (phlix-ui-shell-044); media falls back to the relay/api base.`), "") : t.replace(/\/+$/, "");
}
function _v(e) {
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
			path: `${t}${lv}`,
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
		path: `${t}/${sv}`,
		name: ov,
		meta: { title: "mcpTokens.title" },
		component: () => import("./McpTokensPage-B4yDspr7.js")
	}), e.extraRoutes && n.push(...e.extraRoutes), n.push({
		path: `${t}/:pathMatch(.*)*`,
		name: "catchall",
		component: ev
	}), n;
}
function ey(e) {
	typeof window < "u" && (window.__PHLIX_UI_VERSION__ = tv);
	let t = typeof window < "u" ? window.__PHLIX__ : void 0, n = {
		...typeof window < "u" && window.__PHLIX__ ? window.__PHLIX__ : {
			app: "server",
			apiBase: "",
			routerBase: cv,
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
	}), oi(n.deviceHeaders ?? {}), mi(n.tokenStore ?? null), to(n.defaultTheme, n.defaultTv);
	let r = typeof document < "u" && document.documentElement.getAttribute("data-tv") === "true";
	r && n.spatialNav === void 0 && (n.spatialNav = {});
	let o = /* @__PURE__ */ new Map();
	al(n.branding?.wordmark), ce(n.locale);
	let s = pe(n.messages), c = ee();
	if (!rn()) {
		let e = ht(c);
		n.defaultTheme && (e.theme = n.defaultTheme), n.defaultTv !== void 0 && (e.tv = n.defaultTv);
	}
	let l = B({
		history: ne(),
		routes: _v(n),
		scrollBehavior(e, t, n) {
			if (r && n !== null) {
				let t = o.get(e.fullPath);
				t !== void 0 && l0(t);
			}
			return n ?? { top: 0 };
		}
	}), u = n.home ? { path: n.home } : { name: "browse" }, d = hc(c);
	if (d.configure(n.onConnectionChange ?? null), n.hubRelay) try {
		er(n.hubRelay);
	} catch (e) {
		console.warn("[phlix-ui] hub relay bootstrap failed — continuing without the relay.", e);
	}
	let f = () => d.apiBase || n.apiBase, p = uc(c), m = i(() => function(e, t, n) {
		return e === "hub" && n ? `${t}/api/v1/servers/${n}/proxy` : t;
	}(n.app, f(), p.currentServerId)), h = i(() => gv(n.app, p.currentServerUrl));
	function g(e) {
		if (e.name !== dv) return !0;
		let t = e.params.id, n = Array.isArray(t) ? t[0] : t;
		if (!n) return !0;
		let r = gs(c);
		return r.loaded ? mv(e, r.byId(n)?.type, l.hasRoute(fv)) ?? !0 : (r.load(m.value).catch(() => void 0), !0);
	}
	l.beforeEach(async (e, t) => {
		if (r && t.matched.length > 0) {
			let e = c0();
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
		let a = J(c), s;
		return e.meta?.requiresAdmin === !0 ? (await a.init(), s = av(e, a.isLoggedIn, a.isAdmin, u)) : a.isLoggedIn === !0 ? (a.init().catch(() => void 0), s = av(e, !0, !1, u)) : (await a.init(), s = av(e, a.isLoggedIn, a.isAdmin, u)), s === !0 ? g(e) : s;
	}), l.afterEach((e) => {
		ol(hv(e, s));
	});
	let _ = !1, v = !1;
	l.onError((e) => {
		(typeof e == "string" ? iv.test(e) : e instanceof Error && iv.test(e.message)) && (_ || (_ = !0, console.warn("[phlix-ui] Route chunk failed to load — a reload fetches the current version.", e)), typeof window > "u" || v || (v = !0, X(c).show({
			message: s("shell.chunkLoadFailed"),
			tone: "warning",
			duration: 0,
			action: {
				label: s("shell.reload"),
				onClick: () => window.location.reload()
			}
		})));
	});
	let y = a(g0);
	y.provide("apiBase", i(() => f())), y.provide("mediaApiBase", m), y.provide("mediaDirectBase", h), y.provide("loginPath", i(() => `${n.routerBase ?? "/app"}/login`)), y.provide(ps, n.commands ?? []), y.provide("phlixConfig", n), y.use(c), y.provide("auth", J(c)), y.use(l), rc(y), nc(!!n.spatialNav);
	let b = n.hubRelay;
	if (b) {
		let e = J(c), t = F(() => e.accessToken, (e) => {
			if (e === null) gn();
			else if (dn() === null) try {
				er(b);
			} catch (e) {
				console.warn("[phlix-ui] hub relay re-open failed — continuing without the relay.", e);
			}
		}), n = y.unmount;
		y.unmount = () => {
			t(), gn(), n();
		};
	}
	return y;
}
// src/components/ui/Reveal.vue
var ty = /*#__PURE__*/ q(/* @__PURE__ */ p({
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
}), [["__scopeId", "data-v-9ef4ad05"]]), ny = /*#__PURE__*/ q(/* @__PURE__ */ p({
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
}), [["__scopeId", "data-v-06639673"]]), ry = { class: "phlix-help-popover" }, iy = [
	"aria-expanded",
	"aria-controls",
	"aria-label"
], ay = { class: "phlix-help-popover__header" }, oy = { class: "phlix-help-popover__title" }, sy = { class: "phlix-help-popover__body" }, cy = /*#__PURE__*/ q(/* @__PURE__ */ p({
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
		let { t: r } = G(), a = e, u = `phlix-help-popover-${N()}`, f = i(() => a.fieldLabel ? r("common.helpFor", { field: a.fieldLabel }) : r("common.help")), p = P(e, "open"), m = E(null), h = E(null), { style: g, updatePosition: v } = _p(m, h, {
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
		}), (i, a) => (C(), c("span", ry, [l("button", {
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
		}), a[0] ||= l("span", { class: "phlix-help-popover__badge" }, "?", -1)], 8, iy), (C(), o(t, { to: "body" }, [d(n, { name: "phlix-help-popover" }, {
			default: I(() => [p.value ? (C(), c("div", {
				key: 0,
				id: u,
				ref_key: "panelEl",
				ref: h,
				class: "phlix-help-popover__panel",
				style: y(M(g)),
				role: "dialog",
				"aria-modal": "false"
			}, [l("header", ay, [l("span", oy, A(e.title ?? M(r)("help.defaultTitle")), 1), d(H, {
				name: "x",
				label: M(r)("common.close"),
				size: "sm",
				class: "phlix-help-popover__close",
				onClick: x
			}, null, 8, ["label"])]), l("div", sy, [d(gp, {
				text: e.helpText,
				links: e.helpLinks
			}, null, 8, ["text", "links"])])], 4)) : s("", !0)]),
			_: 1
		})]))]));
	}
}), [["__scopeId", "data-v-01f8fdf8"]]), ly = ["aria-label", "role"], uy = {
	key: 1,
	class: "rating-badge__no-rating"
}, dy = /*#__PURE__*/ q(/* @__PURE__ */ p({
	__name: "RatingBadge",
	props: {
		rating: {},
		maxStars: { default: 5 },
		size: { default: "md" }
	},
	setup(t) {
		let { t: n } = G(), r = t, a = i(() => r.rating === null ? 0 : Math.round(r.rating / 10 * r.maxStars)), s = i(() => r.rating !== null), l = i(() => `rating-badge--${r.size}`), u = i(() => r.rating === null ? n("rating.none") : n("rating.outOfTen", { score: r.rating.toFixed(1) }));
		return (r, i) => (C(), c("div", {
			class: v(["rating-badge", [l.value, { "is-unrated": !s.value }]]),
			"aria-label": u.value,
			role: s.value ? "img" : void 0
		}, [s.value ? (C(!0), c(e, { key: 0 }, D(t.maxStars, (e) => (C(), o(K, {
			key: e,
			name: "star",
			class: v(["rating-badge__star", { "is-filled": e <= a.value }])
		}, null, 8, ["class"]))), 128)) : (C(), c("span", uy, A(M(n)("rating.none")), 1))], 10, ly));
	}
}), [["__scopeId", "data-v-c160b8ff"]]), fy = { class: "user-rating-picker__signin" }, py = [
	"disabled",
	"aria-label",
	"onMouseenter",
	"onClick"
], my = /*#__PURE__*/ q(/* @__PURE__ */ p({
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
		let { t: r } = G(), a = t, u = n, f = J(), p = X(), m = E(null), h = E(!1), g = _a();
		function _() {
			return new _i({ baseUrl: g.value });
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
		}, [d(K, { name: "star" })], 42, py))), 128)), S.value ? (C(), o(K, {
			key: 0,
			name: "spinner",
			class: "user-rating-picker__spinner"
		})) : s("", !0)], 64)) : (C(), c(e, { key: 0 }, [d(K, {
			name: "lock",
			class: "user-rating-picker__lock"
		}), l("span", fy, A(M(r)("rating.signInToRate")), 1)], 64))], 34));
	}
}), [["__scopeId", "data-v-3b89fc61"]]), hy = {
	name: "admin-dashboard",
	path: "dashboard",
	label: "nav.dashboard",
	icon: "speed",
	component: () => import("./DashboardPage-CG6WnCWf.js")
}, gy = {
	name: "admin-users",
	path: "users",
	label: "nav.users",
	icon: "user",
	component: () => import("./UsersPage-DNhCQwAN.js")
}, _y = {
	name: "admin-logs",
	path: "logs",
	label: "nav.logs",
	icon: "list",
	component: () => import("./LogsPage-D40vcvIr.js")
}, e2 = {
	name: "admin-webhooks",
	path: "webhooks",
	label: "nav.webhooks",
	icon: "settings",
	component: () => import("./WebhooksPage-DW_3ysjx.js")
}, t2 = {
	name: "admin-webhook-logs",
	path: "webhook-logs",
	label: "nav.webhookLogs",
	icon: "list",
	component: () => import("./WebhookLogsPage-C3m8qlc5.js")
}, n2 = {
	name: "admin-services",
	path: "services",
	label: "nav.services",
	icon: "star",
	component: () => import("./ServicesPage-BJwYxVwH.js")
}, r2 = {
	name: "admin-integrations",
	path: "integrations",
	label: "nav.integrations",
	icon: "settings",
	component: () => import("./IntegrationsPage-mqzksW88.js")
}, i2 = {
	name: "admin-backup",
	path: "backup",
	label: "nav.backup",
	icon: "bookmark",
	component: () => import("./BackupPage-BAtuTbjx.js")
}, a2 = {
	name: "admin-cast",
	path: "cast-devices",
	label: "nav.castDevices",
	icon: "cast",
	component: () => import("./CastDevicesPage-DT8DKjxK.js")
}, o2 = {
	name: "admin-dlna",
	path: "dlna",
	label: "nav.dlnaServer",
	icon: "monitor",
	component: () => import("./DlnaServerPage-C0-TsZyS.js")
}, s2 = {
	name: "admin-remote-access",
	path: "remote-access",
	label: "nav.remoteAccess",
	icon: "expand",
	component: () => import("./RemoteAccessPage-OVkSZDGi.js")
}, c2 = {
	name: "admin-livetv",
	path: "livetv",
	label: "nav.liveTv",
	icon: "tv",
	component: () => import("./LiveTvPage-DiUlTEgM.js")
}, l2 = {
	name: "admin-collections",
	path: "collections",
	label: "nav.collections",
	icon: "list",
	component: () => import("./CollectionsPage-Cqy70E_U.js")
}, u2 = {
	name: "admin-history",
	path: "history",
	label: "nav.watchHistory",
	icon: "film",
	component: () => import("./HistoryPage-CUNr66j2.js")
}, d2 = {
	name: "admin-syncplay",
	path: "syncplay",
	label: "nav.syncPlay",
	icon: "play",
	component: () => import("./SyncPlayPage-C2O9UkOq.js")
}, f2 = {
	name: "admin-libraries",
	path: "libraries",
	label: "nav.libraries",
	icon: "image",
	component: () => import("./LibrariesPage-B7mUkVgK.js")
}, p2 = {
	name: "admin-duplicates",
	path: "duplicates",
	label: "nav.duplicates",
	icon: "filter",
	component: () => import("./DuplicatesPage-Ds9KfOwE.js")
}, m2 = {
	name: "admin-plugins",
	path: "plugins",
	label: "nav.plugins",
	icon: "settings",
	component: () => import("./PluginsPage-fErxDwnS.js")
}, h2 = {
	name: "admin-tasks",
	path: "tasks",
	label: "nav.tasks",
	icon: "refresh",
	component: () => import("./TasksPage-Crxt2qXE.js")
}, g2 = {
	name: "admin-transcoding",
	path: "transcoding",
	label: "nav.transcoding",
	icon: "play",
	component: () => import("./TranscodingSettingsPage-COWoR_Fk.js")
}, _2 = {
	name: "admin-settings",
	path: "settings",
	label: "nav.settings",
	icon: "settings",
	component: () => import("./SettingsPage-C3LWOXwp.js")
}, e4 = {
	name: "admin-hub-dashboard",
	path: "dashboard",
	label: "nav.dashboard",
	icon: "speed",
	component: () => import("./HubDashboardPage-D8eTaNut.js")
}, t4 = {
	name: "admin-metrics",
	path: "metrics",
	label: "nav.serverTraffic",
	icon: "speed",
	component: () => import("./MetricsPage-BLU7sFL8.js").then((e) => e.t)
}, n4 = {
	name: "admin-audit-logs",
	path: "audit-logs",
	label: "nav.auditLogs",
	icon: "eye",
	component: () => import("./AuditLogsPage-DUNNNudZ.js")
}, r4 = {
	name: "admin-requests",
	path: "requests",
	label: "nav.requestQueue",
	icon: "list",
	component: () => import("./RequestsPage-B47JYjyw.js")
}, i4 = [
	hy,
	t4,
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
	m2,
	g2,
	h2,
	_2,
	e4,
	n4,
	r4
], a4 = null, o4 = null;
function s4(e, t) {
	return (t ? pe(t) : o4 ??= pe())(e);
}
function c4(e, t) {
	if (!e) return null;
	a4 ??= Object.fromEntries(i4.map((e) => [e.name, e.label]));
	let n = a4[e];
	return n === void 0 ? null : s4(n, t);
}
var l4 = [
	gy,
	_y,
	_2
], u4 = [
	hy,
	t4,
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
	m2,
	g2,
	h2
], d4 = [
	e4,
	t4,
	n4,
	r4
], f4 = [
	hy,
	t4,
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
	m2,
	g2,
	h2,
	_2
], p4 = [
	e4,
	t4,
	...l4,
	n4,
	r4
];
function m4(e = "/app", t = f4, n) {
	(function(e) {
		nv = e;
	})((e) => c4(e, n));
	let r = `${e}/admin`, i = t.map((e) => ({
		...e,
		label: s4(e.label, n)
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
function h4(e = "/app", t) {
	return m4(e, f4, t);
}
function g4(e = "/app", t) {
	return m4(e, p4, t);
}
function _4(e = "/app", t = f4, n) {
	let r = `${e}/admin`;
	return [{
		id: "admin",
		label: s4("nav.admin", n),
		icon: "settings",
		children: t.map((e) => ({
			id: e.name,
			label: s4(e.label, n),
			icon: e.icon,
			to: `${r}/${e.path}`
		}))
	}];
}
// src/components/ProfileImageSettings.vue?vue&type=script&setup=true&lang.ts
var e3 = { class: "pis" }, t3 = { class: "pis__group" }, n3 = { class: "pis__avatar-wrap" }, r3 = { class: "pis__avatar" }, i3 = ["src"], a3 = {
	key: 1,
	class: "pis__avatar-initials",
	"aria-hidden": "true"
}, o3 = {
	key: 0,
	class: "pis__pending"
}, s3 = { class: "pis__pending-name" }, c3 = { class: "pis__pending-size" }, l3 = { class: "pis__actions" }, u3 = 5242880, d3 = /*#__PURE__*/ q(/* @__PURE__ */ p({
	__name: "ProfileImageSettings",
	setup(e) {
		let { imgSrc: t } = sr(), n = [
			"image/png",
			"image/jpeg",
			"image/webp"
		], r = J(), a = X(), o = h("phlixConfig", null), { t: f } = G(), p = E(null), m = E(null), g = E(null), _ = E(!1), v = E(!1);
		function y() {
			g.value &&= (URL.revokeObjectURL(g.value), null);
		}
		b(y);
		function x(e) {
			let t = e.currentTarget.files?.[0] ?? null;
			t && (n.includes(t.type) ? t.size > u3 ? (a.error(f("profiles.avatarTooLarge")), S()) : (y(), m.value = t, g.value = URL.createObjectURL(t)) : (a.error(f("profiles.avatarInvalidType")), S()));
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
					a.error(ip(e, f("profiles.avatarUploadFailed"), o?.locale));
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
					a.error(ip(e, f("profiles.avatarRemoveFailed"), o?.locale));
				} finally {
					v.value = !1;
				}
			}
		}
		let N = i(() => _.value || v.value);
		return (e, n) => (C(), c("div", e3, [l("section", t3, [
			n[2] ||= l("h3", { class: "pis__title" }, "Profile Image", -1),
			l("div", n3, [l("div", r3, [T.value ? (C(), c("img", {
				key: 0,
				src: M(t)(T.value),
				alt: "Your profile image",
				class: "pis__avatar-img"
			}, null, 8, i3)) : (C(), c("span", a3, A(D.value), 1))]), m.value ? (C(), c("div", o3, [l("p", s3, A(m.value.name), 1), l("p", c3, A((m.value.size / 1024).toFixed(1)) + " KB", 1)])) : s("", !0)]),
			l("input", {
				ref_key: "fileInput",
				ref: p,
				type: "file",
				accept: "image/png,image/jpeg,image/webp",
				class: "pis__file-input",
				onChange: x
			}, null, 544),
			l("div", l3, [d(Y, {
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
			]), d(Y, {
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
function f3(e, t) {
	let n = ap(), r = !1;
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
var p3 = f(() => import("./MediaDetail-BqO4nSDD.js").then((e) => e.n)), m3 = f(() => import("./MetadataMatchModal-BOi-QOyj.js").then((e) => e.n)), h3 = f(() => import("./FilterBar-0mykNhv4.js").then((e) => e.n)), g3 = f(() => import("./LibraryScanPage-DM7uUmih.js")), _3 = f(() => import("./MyServersPage-CeO3OaQG.js")), e6 = f(() => import("./ServerDetailPage-CHEgUg2K.js")), t6 = f(() => import("./FederationPage-KdXmWQm6.js")), n6 = f(() => import("./FederationSharesPage-B_d6Wpz0.js")), r6 = f(() => import("./ManageSharesPage-Ba9Vodsq.js")), i6 = f(() => import("./SharedWithMePage-CIR6GGEt.js")), a6 = f(() => import("./RequestsPage-Bd06_m9m.js")), o6 = f(() => import("./InviteLinksPage-BQQ-Vzgx.js")), s6 = f(() => import("./AcceptInvitePage-CgWdnl6c.js")), c6 = f(() => import("./SearchPage-CXJWFB4x.js")), l6 = f(() => import("./SecuritySettingsPage-Zd-QlWkp.js").then((e) => e.n)), u6 = f(() => import("./DeviceSessionsPage-DR0YbBgy.js").then((e) => e.n)), d6 = f(() => import("./MusicAlbumPage-DU-7ilgK.js")), f6 = f(() => import("./MusicArtistsPage-CXBY_MHE.js")), p6 = f(() => import("./MusicArtistPage-rh3gWCLo.js")), m6 = f(() => import("./MusicTracksPage-BFo0Bur2.js")), h6 = f(() => import("./MusicPlayerPage-BPExaKa-.js")), g6 = f(() => import("./BooksPage-BRSvecVm.js")), _6 = f(() => import("./BookDetailPage-B-aPy6Rz.js")), eb = f(() => import("./BookReaderPage-ofnqVFbN.js")), tb = f(() => import("./AudiobooksPage-BtMaTwtF.js")), nb = f(() => import("./AudiobookDetailPage-DxNbh1vE.js")), rb = f(() => import("./AudiobookPlayerPage-C8sQp62b.js")), ib = f(() => import("./PhotoAlbumsPage-Ckym0B4U.js")), ab = f(() => import("./PhotoAlbumPage-dnOMKoiC.js")), ob = f(() => import("./PhotoViewPage-Q3koFeFv.js")), sb = f(() => import("./PhotoSlideshowPage-C9Nnh3Wu.js"));
export { rr as ACTIVE_PROFILE_KEY, ou as ALL_LOGS, s6 as AcceptInvitePage, pd as AdminBackupApi, md as AdminCastApi, ef as AdminCollectionsApi, cu as AdminDashboardApi, hd as AdminDlnaServerApi, tf as AdminHistoryApi, _f as AdminHubDashboardApi, fd as AdminIntegrationsApi, of as AdminLibrariesApi, _d as AdminLiveTvApi, au as AdminLogsApi, gf as AdminMaintenanceApi, ml as AdminMetadataSourcesApi, pf as AdminPluginsApi, gd as AdminRemoteAccessApi, dd as AdminServicesApi, sf as AdminSettingsApi, nf as AdminSyncPlayApi, od as AdminUsersApi, ld as AdminWebhooksApi, _i as ApiClient, mr as ApiError, ae as AppBackdrop, hm as AppLayout, nb as AudiobookDetailPage, rb as AudiobookPlayerPage, tb as AudiobooksPage, mt as BUILT_IN_THEME_IDS, hl as Badge, _6 as BookDetailPage, eb as BookReaderPage, g6 as BooksPage, Y as Button, nl as CONNECTION_API_BASE_KEY, gc as CONNECTION_CONFIRMED_ORIGIN_KEY, dc as CURRENT_SERVER_ID_KEY, lc as CURRENT_SERVER_NAME_KEY, uu as Card, eu as Chip, nu as Combobox, ru as ConfirmDialog, fi as CookieTokenStore, an as DEFAULT_CAPTION_STYLE, _e as DEFAULT_MESSAGES, nn as DEFAULT_PREFERENCES, td as DEFAULT_THROTTLE_BPS, u6 as DeviceSessionsPage, ni as ERROR_CATALOG_CODES, ea as ERROR_CATALOG_LOADERS, ra as ERROR_MESSAGES, ri as ERROR_TITLES, cc as EmptyState, on as FOCUS_RING_MIN_CONTRAST, W as FOCUS_TRAP_ATTR, t6 as FederationPage, n6 as FederationSharesPage, h3 as FilterBar, na as GENERIC_ERROR_MESSAGE, un as HUB_SYNC_PLAY_PORT, cy as HelpPopover, gp as HelpText, K as Icon, H as IconButton, lu as Input, o6 as InviteLinksPage, hs as Kbd, rf as LIBRARY_TYPES, gr as LOCALE_CODES, ui as LOCALE_LOADERS, g3 as LibraryScanPage, ci as LocalStorageTokenStore, np as LoginForm, mf as MAINTENANCE_ENDPOINTS, hf as MAINTENANCE_TASK_NAMES, ln as MAX_EXTENDS_DEPTH, ov as MCP_TOKENS_ROUTE_NAME, sv as MCP_TOKENS_ROUTE_PATH, ma as MEDIA_CACHE_TTL_MS, pi as MUSIC_PAGE_SIZE, is as MalformedCastEnvelopeError, r6 as ManageSharesPage, ul as MediaCard, p3 as MediaDetail, dl as MediaGrid, ec as MediaHomeRow, fl as MediaRow, aa as Menu, m3 as MetadataMatchModal, ia as Modal, d6 as MusicAlbumPage, p6 as MusicArtistPage, f6 as MusicArtistsPage, h6 as MusicPlayerPage, m6 as MusicTracksPage, _3 as MyServersPage, hr as NetworkError, lv as PLAYER_ROUTE_PATH, df as PLUGIN_SECRET_MASK, de as PLURAL_CATEGORIES, id as PROFILE_LAST_ERROR_CODE, gu as PROFILE_LAST_ERROR_TEXT, cl as PageHint, ny as PageTransition, g0 as PhlixApp, ab as PhotoAlbumPage, ib as PhotoAlbumsPage, sb as PhotoSlideshowPage, ob as PhotoViewPage, d3 as ProfileImageSettings, du as RATING_LABELS, nd as RATING_MAX, ad as RATING_OPTIONS, fu as RATING_RANKS, _u as RATING_WRITE_ORDER, fp as REQUEST_SEARCH_DEBOUNCE_MS, ca as RESUME_MAX_RATIO, la as RESUME_MIN_SECONDS, gt as RING_GROUND_KEYS, cv as ROUTER_BASE_DEFAULT, dy as RatingBadge, a6 as RequestsPage, ty as Reveal, af as SCAN_JOB_TYPES, cf as SETTINGS_SECRET_MASK, lp as SORT_TITLE_ARTICLES, ud as SUBSCRIBABLE_EVENTS, c6 as SearchPage, l6 as SecuritySettingsPage, tu as Select, e6 as ServerDetailPage, i6 as SharedWithMePage, am as Sheet, rp as SignupForm, iu as Skeleton, gl as Slider, pl as SourcePriorityEditor, ac as Spinner, _l as Switch, so as SyncPlayControls, cn as THEME_CACHE_KEY, ft as THEME_TOKEN_ALLOWLIST, ro as THEME_TV_ATTR, sd as THROTTLE_BPS_LEVELS, pu as THROTTLE_BPS_OPTIONS, hi as TMDB_UNCONFIGURED_CODE, su as Tabs, ga as ThumbRating, _r as TimeoutError, n1 as ToastHost, ic as Tooltip, my as UserRatingPicker, cd as WEBHOOK_EVENT_CATEGORIES, tr as activeProfileStorageKey, nt as activeThemeStyle, _4 as adminMenu, to as applyStoredThemeEarly, sn as applyThemeTokens, t0 as bestCandidate, f3 as bindMediaStoreToRouter, m4 as buildAdminRoutes, g4 as buildHubAdminRoutes, hn as buildHubRelayUrl, tp as buildMediaQuery, ep as buildMediaUrl, h4 as buildServerAdminRoutes, da as cacheMediaItem, ua as clearMediaItemCache, pt as clearThemeTokens, gn as closeHubRelayConnection, l4 as commonAdminPages, sp as compareByStrippedTitle, it as compositedContrastOver, ey as createPhlixApp, pe as createTranslator, dp as debounce, io as deriveAccentVars, fr as errMessage, ei as errorCodeMessage, lr as errorCodeTitle, up as fetchLibraries, pp as fetchThemes, rt as focusRingLawViolation, Q as focusable, Z as focusableRegistry, sl as formatPageTitle, ms as fuzzyScore, gi as getApi, ii as getDefaultApiHeaders, dn as getHubRelaySocket, pa as getMediaItemCacheEntry, rn as hasStoredPreferences, d4 as hubAdminPages, rc as installFocusable, el as isAllowedBase, ut as isAllowedThemeToken, tn as isBuiltInThemeId, ta as isErrorCatalogLoaded, mn as isHubRelayCustodyStarved, ha as isMediaItemCacheFresh, pr as isOffline, ti as isPhlixErrorLocaleCode, cr as isPhlixLocaleCode, mc as isPlaintextPublic, le as isPluralTemplate, fc as isPrivateHost, dr as isRegisteredErrorCode, ar as isRewritableImagePath, tt as isSafeThemeTokenValue, di as isTmdbUnconfigured, _o as listAirPlayDevices, ns as listCastDevices, mo as listDlnaRenderers, oo as listRokuDevices, ur as loadErrorCatalog, li as loadLocaleMessages, fs as matchCommand, uv as mcpTokensMenuItem, he as mergeMessages, _c as normalizeBase, mu as normalizeRatingCode, en as normalizeServerTheme, er as openHubRelayConnection, tl as originOf, fn as parsePendingCommandFrame, ct as parseThemeColor, es as pauseAirPlay, rs as pauseCast, co as pauseDlna, tv as phlixUiVersion, ho as playAirPlay, as as playCast, ff as pluginErrorCode, uf as pluginValidationErrors, me as plural, ge as pluralCategory, ue as pluralCount, fe as pluralize, pc as probeServer, rd as ratingDisplayLabel, ed as ratingWriteIndex, lt as readCachedTheme, _t as readStoredPreferences, m1 as rectCenter, ai as resetCookieSessionProbe, or as resolveImageSrc, ir as resolveImageSrcset, hu as resolveRatingCode, dt as resolveThemeBase, at as resolveThemeTokens, si as resolveTokenStoreMode, sc as safeHref, ot as sanitizeThemeTokens, lo as seekCast, uo as seekDlna, et as selectPluralTemplate, ts as sendToRoku, u4 as serverAdminPages, al as setAppName, oi as setDefaultApiHeaders, mi as setDefaultTokenStore, pn as setHubRelayCustodyStarveListener, ol as setPageTitle, nc as setSpatialStampsEnabled, cp as sortLibraries, tc as spatialStampsEnabled, go as startAirPlay, po as startDlna, fo as stopAirPlay, ao as stopCast, os as stopDlna, op as stripLeadingArticle, ls as takeOverCast, eo as useApiBase, J as useAuthStore, r1 as useCommandPaletteHotkey, ds as useCommandStore, hc as useConnectionStore, U as useFocusTrap, sr as useImageSrc, gs as useLibrariesStore, _a as useMediaApiBase, ap as useMediaStore, G as useMessages, hp as useOnline, il as usePageTitle, oa as usePlayerStore, c1 as usePreconnect, ht as usePreferencesStore, ll as usePrefetch, nr as useProfileStore, p1 as useResumeReporter, _s as useResumeSync, uc as useServerStore, lf as useSettingsPrefsStore, a0 as useSpatialNav, ss as useTheme, mp as useThemesStore, X as useToastStore, fa as useUserItemDataStore, rl as withScheme, st as writeCachedTheme };

//# sourceMappingURL=phlix-ui.js.map