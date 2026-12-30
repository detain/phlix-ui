import { Fragment as e, Teleport as t, Transition as n, TransitionGroup as r, computed as i, createApp as a, createBlock as o, createCommentVNode as s, createElementBlock as c, createElementVNode as l, createTextVNode as u, createVNode as d, defineAsyncComponent as f, defineComponent as p, getCurrentScope as m, inject as h, mergeModels as g, nextTick as _, normalizeClass as v, normalizeStyle as y, onBeforeUnmount as b, onMounted as x, onScopeDispose as S, openBlock as C, provide as w, readonly as T, ref as E, renderList as D, renderSlot as O, resolveDynamicComponent as k, toDisplayString as A, toValue as j, unref as M, useId as N, useModel as P, watch as F, withCtx as I, withDirectives as L, withModifiers as R } from "vue";
import { createPinia as ee } from "pinia";
import { RouterLink as z, RouterView as te, createRouter as B, createWebHistory as ne, routerKey as V, useRoute as re, useRouter as ie } from "vue-router";
import { i as ae } from "./safeRedirect-DmjXopCC.js";
import { t as H } from "./IconButton-C4NYqY8y.js";
import { i as U, n as oe, o as se, t as ce } from "./useFocusTrap-DIGnCghz.js";
import { n as W, t as le } from "./useMessages-Io0kI8ve.js";
import { a as G, c as ue, d as K, f as q, i as de, l as fe, n as pe, o as me, r as he, s as ge, t as _e, u as et } from "./messages-DK5SZmXa.js";
import { A as tt, C as nt, D as rt, E as it, F as at, I as ot, L as st, M as ct, N as lt, O as ut, P as dt, S as ft, T as pt, _ as mt, a as J, b as ht, i as gt, j as _t, k as en, n as tn, r as nn, t as rn, v as an, w as on, x as sn, y as cn } from "./usePreferencesStore-2FthqVWQ.js";
import { a as ln, c as un, i as dn, l as fn, n as pn, o as mn, r as hn, s as gn, t as _n } from "./useSyncPlayStore-FVSaTqqb.js";
import { t as Y } from "./useAuthStore-DuBL258u.js";
import { n as er, r as tr, t as nr } from "./useProfileStore-I7I0L57G.js";
import { i as rr, n as ir, r as ar, t as or } from "./useImageSrc-CaP_4WBe.js";
import { A as sr, C as cr, D as lr, E as ur, F as dr, I as fr, L as pr, M as mr, N as hr, O as gr, P as _r, S as ei, T as ti, _ as ni, b as ri, c as ii, d as ai, f as oi, g as si, h as ci, j as li, k as ui, l as di, m as fi, n as pi, p as mi, r as hi, s as gi, t as _i, v as ea, x as ta, y as na } from "./client-Co1_PrmT.js";
import { t as ra } from "./Modal-Djzb0abX.js";
import { t as X } from "./Button-QQDb-ndZ.js";
import { t as ia } from "./Menu-BnoMQ5Lq.js";
import { a as aa, i as oa, n as sa, r as ca } from "./usePlayerStore-COIkrReu.js";
import { a as la, i as ua, n as da, o as fa, r as pa, s as ma, t as ha } from "./ThumbRating-uKh_5X4q.js";
import { n as ga, t as _a } from "./useApiBase-BXD5Hbq6.js";
import { C as eo, E as to, S as no, T as ro, _ as io, a as ao, b as oo, c as so, d as co, f as lo, g as uo, h as fo, i as po, l as mo, m as ho, n as go, o as _o, p as es, r as ts, s as ns, t as rs, u as is, v as as, w as os, x as ss, y as cs } from "./cast-DYMQIWyS.js";
import { t as ls } from "./NetworkHealthIndicator-CeowyEYh.js";
import { t as Z } from "./useToastStore-C-q9iRWV.js";
import { a as us, i as ds, n as fs, r as ps, t as ms } from "./Kbd-jMcDioYe.js";
import { t as hs } from "./useLibrariesStore-CX2U9Dbi.js";
import { n as gs, t as _s } from "./HomeRow-CIO6ajEZ.js";
import { a as ec, i as tc, n as Q, r as nc, t as $ } from "./focusable-ZipMrs2x.js";
import { t as rc } from "./Tooltip-D-SlJLzq.js";
import { t as ic } from "./Spinner-gbG0tP-6.js";
import { a as ac } from "./shortcuts-L7XCGyIu.js";
import { t as oc } from "./safeHref-DBJvnC9v.js";
import { t as sc } from "./EmptyState-BBZbW_A-.js";
import { n as cc, r as lc, t as uc } from "./useServerStore-XMDpISqo.js";
import { a as dc, c as fc, i as pc, l as mc, n as hc, o as gc, r as _c, s as el, t as tl, u as nl } from "./useConnectionStore-Bp5S0PX_.js";
import { i as rl, n as il, r as al, t as ol } from "./usePageTitle-B0s_b3Ed.js";
import { t as sl } from "./PageHint-Beg3zXrl.js";
import { o as cl, t as ll } from "./MediaCard-BgFIQbHW.js";
import { t as ul } from "./MediaGrid-DivnxRx0.js";
import { t as dl } from "./MediaRow-CTPgSSHT.js";
import { n as fl, t as pl } from "./metadata-sources-Xlcd60yP.js";
import { t as ml } from "./Badge-FwbmCPFd.js";
import { t as hl } from "./Slider-eV7oWs2b.js";
import { t as gl } from "./Switch-1uIzLPnQ.js";
import { t as _l } from "./Chip-CaMtvN0k.js";
import { t as eu } from "./Select-BAhdpval.js";
import { t as tu } from "./Combobox-Cke1nVIK.js";
import { t as nu } from "./ConfirmDialog-BatD-S-a.js";
import { t as ru } from "./Skeleton-DCfE7n-J.js";
import { n as iu, t as au } from "./logs-BQ3JLafh.js";
import { t as ou } from "./Tabs-CwGOSVlk.js";
import { t as su } from "./dashboard-B50rteti.js";
import { t as cu } from "./Input-BM1XPzej.js";
import { t as lu } from "./Card-C25Eg7jX.js";
import { a as uu, c as du, d as fu, f as pu, h as mu, i as hu, l as gu, m as _u, n as ed, o as td, p as nd, r as rd, s as id, t as ad, u as od } from "./users-CxVF0YWX.js";
import { i as sd, n as cd, r as ld } from "./webhooks-CjZ7TTvI.js";
import { t as ud } from "./services-BijSMDpk.js";
import { t as dd } from "./integrations-C7lRz74B.js";
import { t as fd } from "./backup-De3ymA7M.js";
import { t as pd } from "./cast-Dowyz58c.js";
import { t as md } from "./dlnaServer-Dbfy6wWk.js";
import { t as hd } from "./remoteAccess-BMQ6GPVn.js";
import { t as gd } from "./liveTv-DUBF6fTn.js";
import { t as _d } from "./collections-B3U0pjI6.js";
import { t as ef } from "./history-DGBneNBX.js";
import { t as tf } from "./syncPlay-BohOVgtZ.js";
import { n as nf, r as rf, t as af } from "./libraries-CjOsQDiJ.js";
import { n as of, r as sf, t as cf } from "./useSettingsPrefs-CjDpZri-.js";
import { i as lf, n as uf, r as df, t as ff } from "./plugins-Brxrp6E3.js";
import { n as pf, r as mf, t as hf } from "./maintenance-DOJaWXX_.js";
import { t as gf } from "./hubDashboard-DOtN2YDQ.js";
import { n as _f, t as ep } from "./media-query-BSZV7EI8.js";
import { t as tp } from "./LoginForm-D3Tsec_H.js";
import { t as np } from "./SignupForm-CsANxNdt.js";
import { r as rp } from "./wireErrors-hjG3P0iL.js";
import { t as ip } from "./useMediaStore-WalaZkuH.js";
import { a as ap, i as op, n as sp, r as cp, t as lp } from "./libraries-eYuB7oTa.js";
import { n as up, t as dp } from "./debounce-Cz3OzTuk.js";
import { n as fp, t as pp } from "./useThemesStore-VQ0UH3XG.js";
import { t as mp } from "./useOnline-BNl9otos.js";
import { n as hp, t as gp } from "./useNow-rr-491h2.js";
import { t as _p } from "./HelpText-MHVjRdj5.js";
import { t as em } from "./useAnchoredPlacement-BQatBxmG.js";
// src/components/ui/Sheet.vue?vue&type=script&setup=true&lang.ts
var tm = ["aria-labelledby"], nm = {
	key: 0,
	class: "phlix-sheet__header"
}, rm = ["id"], im = { class: "phlix-sheet__body" }, am = {
	key: 1,
	class: "phlix-sheet__footer"
}, om = /*#__PURE__*/ q(/* @__PURE__ */ p({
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
				e.title || !e.hideClose ? (C(), c("header", nm, [e.title ? (C(), c("h2", {
					key: 0,
					id: M(h),
					class: "phlix-sheet__title"
				}, A(e.title), 9, rm)) : s("", !0), e.hideClose ? s("", !0) : (C(), o(H, {
					key: 1,
					name: "x",
					label: M(a)("common.close"),
					size: "sm",
					onClick: g
				}, null, 8, ["label"]))])) : s("", !0),
				l("div", im, [O(r.$slots, "default", {}, void 0, !0)]),
				r.$slots.footer ? (C(), c("footer", am, [O(r.$slots, "footer", {}, void 0, !0)])) : s("", !0)
			], 8, tm)], 34)) : s("", !0)]),
			_: 3
		}, 8, ["name"])]));
	}
}), [["__scopeId", "data-v-a92a778e"]]);
// src/composables/useHeaderHideOnScroll.ts
function sm(e) {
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
var cm = { class: "shell" }, lm = {
	class: "shell__skip",
	href: "#main"
}, um = { class: "shell__inner" }, dm = { class: "shell__brand" }, fm = ["aria-label"], pm = { class: "shell__actions" }, mm = {
	id: "main",
	tabindex: "-1",
	class: "shell__main"
}, hm = {
	key: 0,
	class: "shell__footer"
}, gm = /*#__PURE__*/ q(/* @__PURE__ */ p({
	__name: "AppLayout",
	setup(e) {
		let t = J(), n = E(!1), r = E(null), { t: i } = W(), { isHidden: a } = sm(r);
		return (e, f) => (C(), c("div", cm, [
			l("a", lm, A(M(i)("shell.skipToContent")), 1),
			d(ae, { enabled: M(t).atmosphere }, null, 8, ["enabled"]),
			l("header", {
				ref_key: "barRef",
				ref: r,
				class: v(["shell__bar", { "is-hidden": M(a) }])
			}, [l("div", um, [
				l("div", dm, [O(e.$slots, "logo", {}, () => [f[3] ||= l("span", { class: "shell__wordmark" }, [u("Phlix"), l("span", { class: "shell__dot" }, ".")], -1)], !0)]),
				l("nav", {
					class: "shell__nav",
					"aria-label": M(i)("shell.primaryNav")
				}, [O(e.$slots, "nav", {}, void 0, !0)], 8, fm),
				f[4] ||= l("span", { class: "shell__spacer" }, null, -1),
				l("div", pm, [O(e.$slots, "actions", {}, void 0, !0)]),
				e.$slots.nav ? (C(), o(H, {
					key: 0,
					class: "shell__hamburger",
					name: "menu",
					label: M(i)("shell.openMenu"),
					variant: "ghost",
					onClick: f[0] ||= (e) => n.value = !0
				}, null, 8, ["label"])) : s("", !0)
			])], 2),
			l("main", mm, [O(e.$slots, "default", {}, void 0, !0)]),
			e.$slots.footer ? (C(), c("footer", hm, [O(e.$slots, "footer", {}, void 0, !0)])) : s("", !0),
			d(om, {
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
}), [["__scopeId", "data-v-d852cbda"]]), _m = {
	key: 0,
	class: "custody-starve",
	role: "status",
	"aria-live": "polite"
}, eh = { class: "custody-starve__copy" }, th = /*#__PURE__*/ q(/* @__PURE__ */ p({
	__name: "CustodyStarveBanner",
	setup(e) {
		let t = _n(), { t: n } = W(), r = i(() => t.syncPlayCustodyStarved || t.hubRelayCustodyStarved), a = E(!1);
		F(r, (e, t) => {
			e && !t && (a.value = !1);
		});
		let o = i(() => r.value && !a.value);
		return (e, t) => o.value ? (C(), c("div", _m, [
			d(K, {
				name: "alert",
				class: "custody-starve__icon"
			}),
			l("span", eh, A(M(n)("shell.custodyStarveBanner")), 1),
			l("button", {
				type: "button",
				class: "custody-starve__dismiss",
				onClick: t[0] ||= (e) => a.value = !0
			}, A(M(n)("common.dismiss")), 1)
		])) : s("", !0);
	}
}), [["__scopeId", "data-v-78f27d2e"]]), nh = ["aria-label", "title"], rh = /*#__PURE__*/ q(/* @__PURE__ */ p({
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
		}, [d(K, { name: m.value }, null, 8, ["name"])], 8, nh));
	}
}), [["__scopeId", "data-v-bfefba1b"]]);
function ih(e) {
	return e?.features?.profiles ?? e?.app !== "hub";
}
// src/app/shellPaths.ts
function ah(e) {
	return e?.routerBase ?? "/app";
}
// src/app/UserMenu.vue?vue&type=script&setup=true&lang.ts
var oh = ["aria-label", "aria-expanded"], sh = {
	key: 0,
	class: "usermenu__avatar"
}, ch = ["src", "alt"], lh = ["data-initials"], uh = ["aria-label"], dh = { class: "usermenu__head" }, fh = { class: "usermenu__avatar usermenu__avatar--lg" }, ph = ["src", "alt"], mh = ["data-initials"], hh = { class: "usermenu__name" }, gh = /*#__PURE__*/ q(/* @__PURE__ */ p({
	__name: "UserMenu",
	setup(t) {
		let n = Y(), r = tr(), a = ie(), f = h("phlixConfig", null), p = i(() => ah(f)), m = i(() => ih(f)), { t: g } = W(), { imgSrc: _ } = or(), v = E(!1), y = E(null), x = E(null), S = i(() => n.user?.username || n.user?.name || n.user?.email || g("shell.account")), w = E(!1);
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
		}, [M(n).isLoggedIn ? (C(), c("span", sh, [M(n).user?.avatar_url && !w.value ? (C(), c("img", {
			key: 0,
			src: M(_)(M(n).user.avatar_url),
			alt: S.value,
			class: "usermenu__avatar-img",
			onError: r[0] ||= (e) => w.value = !0
		}, null, 40, ch)) : (C(), c("span", {
			key: 1,
			class: "usermenu__avatar-initials",
			"data-initials": T(S.value),
			"aria-hidden": "true"
		}, null, 8, lh))])) : (C(), o(K, {
			key: 1,
			name: "user"
		}))], 8, oh), v.value ? (C(), c("div", {
			key: 0,
			ref_key: "panelEl",
			ref: x,
			class: "usermenu__panel",
			role: "menu",
			"aria-label": M(g)("shell.account"),
			tabindex: "-1",
			onKeydown: ee
		}, [M(n).isLoggedIn ? (C(), c(e, { key: 0 }, [
			l("div", dh, [l("span", fh, [M(n).user?.avatar_url && !w.value ? (C(), c("img", {
				key: 0,
				src: M(_)(M(n).user.avatar_url),
				alt: S.value,
				class: "usermenu__avatar-img",
				onError: r[2] ||= (e) => w.value = !0
			}, null, 40, ph)) : (C(), c("span", {
				key: 1,
				class: "usermenu__avatar-initials",
				"data-initials": T(S.value),
				"aria-hidden": "true"
			}, null, 8, mh))]), l("span", hh, A(S.value), 1)]),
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
		}, [d(K, { name: "user" }), u(" " + A(M(g)("shell.signIn")), 1)]))], 40, uh)) : s("", !0)], 512));
	}
}), [["__scopeId", "data-v-a7848e73"]]), _h = { class: "pin-prompt__hint" }, eg = {
	class: "pin-prompt__label",
	for: "pin-prompt-field"
}, tg = [
	"disabled",
	"aria-describedby",
	"aria-invalid",
	"value"
], ng = ["id"], rg = { class: "pin-prompt__actions" }, ig = /*#__PURE__*/ q(/* @__PURE__ */ p({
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
		let n = e, r = t, a = tr(), { t: f } = W(), p = E(""), m = E(!1), h = E(""), g = E(null), v = i(() => `pin-prompt-error-${n.profileId || "none"}`), y = i(() => p.value.length > 0 && !m.value);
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
		return (t, n) => (C(), o(ra, {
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
				l("p", _h, A(M(f)("profiles.pinHint", { name: e.profileName })), 1),
				l("label", eg, A(M(f)("profiles.pinLabel")), 1),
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
				}, null, 40, tg),
				h.value ? (C(), c("p", {
					key: 0,
					id: v.value,
					class: "pin-prompt__error",
					"data-testid": "pin-prompt-error",
					role: "alert",
					"aria-live": "assertive"
				}, A(h.value), 9, ng)) : s("", !0),
				l("div", rg, [d(X, {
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
}), [["__scopeId", "data-v-8e5e15e2"]]), ag = ["aria-label"], og = { class: "whos__inner" }, sg = { class: "whos__title" }, cg = {
	key: 0,
	class: "whos__states",
	"data-testid": "whos-loading",
	"aria-live": "polite"
}, lg = { class: "whos__state-text" }, ug = {
	key: 1,
	class: "whos__states",
	"data-testid": "whos-error",
	role: "alert"
}, dg = { class: "whos__state-text" }, fg = {
	key: 2,
	class: "whos__grid"
}, pg = [
	"disabled",
	"data-testid",
	"onClick"
], mg = {
	class: "whos__avatar",
	"aria-hidden": "true"
}, hg = ["src"], gg = {
	key: 1,
	class: "whos__avatar-initials"
}, _g = { class: "whos__name" }, e_ = {
	key: 0,
	class: "whos__active-badge"
}, t_ = {
	key: 3,
	class: "whos__inline-error",
	role: "alert"
}, n_ = /*#__PURE__*/ q(/* @__PURE__ */ p({
	__name: "WhoIsWatching",
	setup(t) {
		let n = tr(), r = Y(), a = ie(), { t: o } = W(), u = h("phlixConfig", null), f = i(() => {
			let e = n.error ?? "", t = n.errorCode;
			if (t === null) return e;
			if (lr(t)) return ei(t, u?.locale, e);
			let r = o(t);
			return r === t ? e : r;
		}), { imgSrc: p } = or(), m = i(() => n.loading && !n.loaded), g = i(() => n.loaded === !1 && n.error !== null), y = E(null), b = E(!0);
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
		}, [l("div", og, [
			l("h1", sg, A(M(o)("profiles.whoIsWatching")), 1),
			m.value ? (C(), c("div", cg, [r[3] ||= l("span", {
				class: "whos__spinner",
				"aria-hidden": "true"
			}, null, -1), l("p", lg, A(M(o)("profiles.loading")), 1)])) : g.value ? (C(), c("div", ug, [
				l("p", dg, A(f.value), 1),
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
			])) : (C(), c("ul", fg, [(C(!0), c(e, null, D(M(n).profiles, (e) => (C(), c("li", {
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
				l("span", mg, [e.avatar_url ? (C(), c("img", {
					key: 0,
					src: M(p)(e.avatar_url),
					alt: "",
					class: "whos__avatar-img"
				}, null, 8, hg)) : (C(), c("span", gg, A(w(e.name)), 1))]),
				l("span", _g, A(e.name), 1),
				e.is_active ? (C(), c("span", e_, A(M(o)("profiles.active")), 1)) : s("", !0)
			], 10, pg)]))), 128))])),
			M(n).error && M(n).loaded ? (C(), c("p", t_, A(f.value), 1)) : s("", !0),
			d(ig, {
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
		])], 8, ag));
	}
}), [["__scopeId", "data-v-9d3b6003"]]), r_ = ["aria-label"], i_ = ["src", "poster"], a_ = { class: "mini__body" }, o_ = { class: "mini__title" }, s_ = { class: "mini__controls" }, c_ = ["aria-label"], l_ = ["aria-label", "aria-pressed"], u_ = ["aria-label"], d_ = ["aria-label"], f_ = {
	class: "mini__progress",
	"aria-hidden": "true"
}, p_ = /*#__PURE__*/ q(/* @__PURE__ */ p({
	__name: "MiniPlayer",
	emits: ["expand"],
	setup(e, { emit: t }) {
		let { imgSrc: r } = or(), a = t, u = aa(), f = _n(), { t: p } = W(), m = E(null), g = E(null), _ = h("resumeReporter", null), S = !1, w = da(), T = ga(), D = i(() => u.current ? w.isFavorite(u.current.id) : !1);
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
				let r = await to(e, n, {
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
				}, null, 40, i_),
				l("div", a_, [l("p", o_, A(j.value), 1), l("div", s_, [
					l("button", {
						type: "button",
						class: "mini__btn",
						"aria-label": M(u).playing ? M(p)("player.pause") : M(p)("player.play"),
						onClick: te
					}, [d(K, { name: M(u).playing ? "pause" : "play" }, null, 8, ["name"])], 8, c_),
					M(u).current ? (C(), c("button", {
						key: 0,
						type: "button",
						class: v(["mini__btn mini__btn--favorite", { "is-on": D.value }]),
						"aria-label": D.value ? M(p)("itemActions.removeFavorite") : M(p)("itemActions.addFavorite"),
						"aria-pressed": D.value ? "true" : "false",
						onClick: O
					}, [d(K, { name: D.value ? "bookmark" : "bookmark-plus" }, null, 8, ["name"])], 10, l_)) : s("", !0),
					l("button", {
						type: "button",
						class: "mini__btn",
						"aria-label": M(p)("player.expand"),
						onClick: B
					}, [d(K, { name: "expand" })], 8, u_),
					l("button", {
						type: "button",
						class: "mini__btn mini__btn--close",
						"aria-label": M(p)("player.closePlayer"),
						onClick: ne
					}, [d(K, { name: "x" })], 8, d_)
				])]),
				l("div", f_, [l("div", {
					class: "mini__progress-fill",
					style: y({ transform: `scaleX(${N.value})` })
				}, null, 4)])
			], 8, r_)) : s("", !0)]),
			_: 1
		}));
	}
}), [["__scopeId", "data-v-eccd11b2"]]), m_ = ["aria-label"], h_ = [
	"role",
	"onPointerenter",
	"onPointerleave",
	"onFocusin",
	"onFocusout"
], g_ = { class: "phlix-toast__content" }, __ = {
	key: 0,
	class: "phlix-toast__title"
}, e1 = { class: "phlix-toast__message" }, t1 = ["onClick"], n1 = 0, r1 = /*#__PURE__*/ q(/* @__PURE__ */ p({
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
			n1++;
		}), b(() => {
			n1--;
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
				l("div", g_, [e.title ? (C(), c("p", __, A(e.title), 1)) : s("", !0), l("p", e1, A(e.message), 1)]),
				e.action ? (C(), c("button", {
					key: 0,
					type: "button",
					class: "phlix-toast__action",
					onClick: (t) => {
						e.action.onClick(), M(a).dismiss(e.id);
					}
				}, A(e.action.label), 9, t1)) : s("", !0),
				d(H, {
					name: "x",
					label: M(i)("common.dismiss"),
					size: "sm",
					class: "phlix-toast__close",
					onClick: (t) => M(a).dismiss(e.id)
				}, null, 8, ["label", "onClick"])
			], 42, h_))), 128))]),
			_: 1
		})], 10, m_)]));
	}
}), [["__scopeId", "data-v-835da51e"]]);
// src/composables/useCommandPaletteHotkey.ts
function i1() {
	let e = us(), t = (t) => {
		!t.metaKey && !t.ctrlKey || t.altKey || t.key !== "k" && t.key !== "K" || (t.preventDefault(), e.togglePalette());
	};
	typeof document < "u" && typeof document.addEventListener == "function" && (document.addEventListener("keydown", t), S(() => document.removeEventListener("keydown", t)));
}
// src/composables/usePreconnect.ts
function a1(e, t) {
	let n = (e ?? "").trim(), r;
	if (!n) return null;
	try {
		r = t ? new URL(n, t) : new URL(n);
	} catch {
		return null;
	}
	return r.protocol === "http:" || r.protocol === "https:" ? r.origin : null;
}
function o1(e) {
	let t = a1(e.documentOrigin) ?? void 0, n = (e.imageOrigin ?? "").trim() || (e.apiBase ?? "").trim();
	if (!n) return null;
	let r = a1(n, t);
	return !r || t && r === t ? null : r;
}
function s1(e, t) {
	let n = document.head.querySelectorAll(`link[rel~="${e}"]`);
	for (let e of Array.from(n)) if (a1(e.href) === t) return !0;
	return !1;
}
function c1(e, t, n, r) {
	if (s1(e, t)) return;
	let i = document.createElement("link");
	i.rel = e, i.href = t, n && (i.crossOrigin = "anonymous"), document.head.appendChild(i), r.push(i);
}
function l1(e, t = {}) {
	if (typeof document > "u" || typeof window > "u") return;
	let n = a1(window.location?.origin), r = Array.isArray(e) ? e : e == null ? [] : [e], i = [], a = /* @__PURE__ */ new Set();
	for (let e of r) {
		let r = a1(e);
		r && (n && r === n || a.has(r) || (a.add(r), c1("preconnect", r, t.crossOrigin === !0, i), c1("dns-prefetch", r, !1, i)));
	}
	i.length && S(() => {
		for (let e of i) e.remove();
		i.length = 0;
	});
}
// src/composables/useResumeReporter.ts
var u1 = "phlix.deviceId", d1 = 15e3;
function f1(e) {
	return e instanceof hr && (e.status === 401 || e.status === 404);
}
function p1() {
	if (typeof localStorage > "u") return "web";
	try {
		let e = localStorage.getItem(u1);
		return e || (e = typeof crypto < "u" && typeof crypto.randomUUID == "function" ? crypto.randomUUID() : `web-${Date.now()}-${Math.random().toString(36).slice(2)}`, localStorage.setItem(u1, e)), e;
	} catch {
		return "web";
	}
}
function m1() {
	let e = aa(), t = Y(), n = p1(), r = null, i = 0, a = !1, o = null;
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
		if (!(a || !n && l - i < d1)) {
			a = !0;
			try {
				let n = await s();
				if (!n) return;
				await t.client.post(`/api/v1/sessions/${encodeURIComponent(n)}/progress`, {
					media_item_id: c.id,
					position_ticks: Math.floor(e.position * oa),
					duration_ticks: Math.floor(e.duration * oa),
					is_paused: !e.playing
				}), i = l;
			} catch (e) {
				f1(e) && (r = null);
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
				f1(e) && (r = null);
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
					position_ticks: Math.floor(i.position * oa),
					duration_ticks: Math.floor(i.duration * oa),
					is_paused: !i.playing
				});
			} catch (e) {
				f1(e) && (r = null);
			}
		}
	};
}
// src/composables/spatial-nav.ts
function h1(e) {
	return {
		x: (e.left + e.right) / 2,
		y: (e.top + e.bottom) / 2
	};
}
var g1 = .5, _1 = 2, e0 = 1e6;
function t0(e, t, n, r) {
	return e < r && n < t;
}
function n0(e, t, n) {
	let r = h1(e), i = null, a = 1e400;
	for (let o of n) {
		let n = h1(o.rect), s, c, l;
		switch (t) {
			case "right":
				if (n.x <= r.x + g1) continue;
				s = n.x - r.x, c = Math.abs(n.y - r.y), l = t0(e.top, e.bottom, o.rect.top, o.rect.bottom);
				break;
			case "left":
				if (n.x >= r.x - g1) continue;
				s = r.x - n.x, c = Math.abs(n.y - r.y), l = t0(e.top, e.bottom, o.rect.top, o.rect.bottom);
				break;
			case "down":
				if (n.y <= r.y + g1) continue;
				s = n.y - r.y, c = Math.abs(n.x - r.x), l = t0(e.left, e.right, o.rect.left, o.rect.right);
				break;
			case "up":
				if (n.y >= r.y - g1) continue;
				s = r.y - n.y, c = Math.abs(n.x - r.x), l = t0(e.left, e.right, o.rect.left, o.rect.right);
		}
		let u = s + _1 * c;
		l && (u -= e0), (u < a || u === a && (i === null || o.id < i.id)) && (a = u, i = o);
	}
	return i;
}
// src/composables/useSpatialNav.ts
var r0 = {
	up: ["ArrowUp"],
	down: ["ArrowDown"],
	left: ["ArrowLeft"],
	right: ["ArrowRight"]
};
function i0(e) {
	return {
		left: e.left,
		top: e.top,
		right: e.right,
		bottom: e.bottom
	};
}
function a0(e) {
	return e.width <= 0 && e.height <= 0;
}
function o0() {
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
function s0(e = {}) {
	let t = {
		...r0,
		...e.keymap
	};
	function n() {
		let e = [], t = /* @__PURE__ */ new Map(), n = 0;
		for (let r of Q) {
			let i = r.getBoundingClientRect();
			if (a0(i)) continue;
			let a = String(n++);
			e.push({
				id: a,
				rect: i0(i)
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
			if (a0(t)) continue;
			let a = String(i++);
			n.push({
				id: a,
				rect: i0(t)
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
			if (!a0(e)) return i0(e);
		}
		if (t && Q.has(t)) {
			let e = t.getBoundingClientRect();
			if (!a0(e)) return i0(e);
		}
		if (t && t !== document.body && t !== document.documentElement) {
			let e = t.getBoundingClientRect();
			if (!a0(e) && function(e) {
				return typeof window > "u" ? !1 : e.left < window.innerWidth && e.right > 0 && e.top < window.innerHeight && e.bottom > 0;
			}(i0(e))) return i0(e);
		}
		return null;
	}
	function a(t, a = null) {
		let { candidates: o, byId: s } = a ? r(a) : n();
		if (o.length === 0) return e.onEdge?.(t), !1;
		let c = i(a);
		if (!c) return e.onEdge?.(t), !1;
		let l = typeof document < "u" ? document.activeElement : null, u = n0(c, t, l ? o.filter((e) => s.get(e.id) !== l) : o);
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
		if (!j(e.enabled ?? !1) || t.defaultPrevented || t.ctrlKey || t.metaKey || t.altKey || ac(t.target)) return;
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
			o0()[0]?.focus();
		},
		layerDepth: () => se.depth(),
		clearLayerFocus: () => se.clear(),
		registry: Q
	};
}
var c0 = /^[A-Za-z][A-Za-z0-9_-]*$/;
function l0(e) {
	let t = e.tagName.toLowerCase(), n = e.parentElement;
	if (!n) return t;
	let r = 0, i = 0;
	for (let t of n.children) t.tagName === e.tagName && (r += 1, t === e && (i = r));
	return r > 1 ? `${t}:nth-of-type(${i})` : t;
}
function u0() {
	if (typeof document > "u") return null;
	let e = document.activeElement;
	if (!(e instanceof HTMLElement) || e === document.body || e === document.documentElement) return null;
	if (e.id && c0.test(e.id)) return `#${e.id}`;
	let t = [], n = e;
	for (; n && n !== document.body;) {
		if (t.unshift(l0(n)), n.id && c0.test(n.id)) return "#" + n.id + (t.length > 1 ? " > " + t.slice(1).join(" > ") : "");
		n = n.parentElement;
	}
	return t.length > 0 ? t.join(" > ") : null;
}
function d0(e) {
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
var f0 = /Macintosh|Mac OS X|iPhone|iPad|iPod/;
function p0(e) {
	return function(e) {
		let t = e ?? (typeof navigator < "u" ? navigator.userAgent : "");
		return f0.test(t);
	}(e) ? "⌘K" : "Ctrl+K";
}
// src/app/PhlixApp.vue?vue&type=script&setup=true&lang.ts
var m0 = ["src", "alt"], h0 = { class: "brand-wordmark" }, g0 = {
	key: 1,
	class: "brand-tagline"
}, _0 = ["aria-expanded"], ev = /*#__PURE__*/ q(/* @__PURE__ */ p({
	__name: "PhlixApp",
	setup(t) {
		os();
		let n = us(), r = ie(), a = re(), { t: p } = W(), m = Z(), g = ss(), _ = i(() => a.meta?.fullBleed === !0 && g.theaterActive);
		if (i1(), typeof window < "u") {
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
		let y = f(() => import("./CommandPalette-DB79T4eb.js"));
		function b(e) {
			r.push({
				name: "player",
				params: { id: e }
			});
		}
		let x = h("phlixConfig", null), T = J(), E = x?.spatialNav;
		s0({
			enabled: E ? () => j(E.enabled ?? !0) : () => T.tv,
			keymap: E?.keymap,
			onEdge: E?.onEdge
		}), l1(o1({
			imageOrigin: x?.imageOrigin ?? null,
			apiBase: x?.apiBase ?? null,
			documentOrigin: typeof window < "u" ? window.location.origin : null
		}));
		let O = Y(), N = tr(), P = i(() => ih(x));
		F(() => O.isLoggedIn && P.value, (e) => {
			e && N.load();
		}, { immediate: !0 });
		let R = x?.features?.resumeSync ?? x?.app !== "hub", { syncResume: ee } = gs();
		F(() => O.isLoggedIn, (e) => {
			e && R && ee();
		}, { immediate: !0 }), w("resumeReporter", m1());
		let B = i(() => x?.branding ?? {}), ne = i(() => B.value.wordmark ?? "Phlix"), V = hs();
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
			let t = e.href ? oc(e.href) : void 0;
			t && (e.target === "_blank" ? window.open(t, "_blank", "noopener,noreferrer") : window.location.assign(t));
		}
		let le = i(() => {
			var e = x;
			return e?.home ?? ah(e);
		}), G = i(() => ah(x)), ue = i(() => (x?.menu ?? []).some((e) => e.libraryLinks || e.requiresLibraryType || (e.children ?? []).some((e) => e.requiresLibraryType))), q = ga();
		return F(() => O.isLoggedIn && ue.value ? q.value : null, (e) => {
			e !== null && V.load(e);
		}, { immediate: !0 }), (t, r) => (C(), o(gm, { class: v({ "shell--flush": _.value }) }, {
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
					}, null, 8, m0)) : s("", !0),
					l("span", h0, [u(A(ne.value), 1), r[1] ||= l("span", { class: "brand-dot" }, ".", -1)]),
					B.value.tagline ? (C(), c("span", g0, A(B.value.tagline), 1)) : s("", !0)
				]),
				_: 1
			}, 8, ["to"])), [[M($)]])]),
			nav: I(() => [oe.value.length ? (C(!0), c(e, { key: 0 }, D(oe.value, (t) => (C(), c(e, { key: t.id }, [se(t).length ? (C(), o(ia, {
				key: 0,
				items: function(e) {
					return se(e).map((e) => ({
						key: e.id,
						label: e.label,
						disabled: !(e.to || e.href && oc(e.href)),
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
				}, null, 8, ["name"])) : s("", !0), u(" " + A(t.label), 1)], 10, _0)), [[M($)]])]),
				_: 2
			}, 1032, ["items"])) : function(e) {
				return !!e.children?.length;
			}(t) ? s("", !0) : (C(), c(e, { key: 1 }, [L((C(), o(k(t.href ? "a" : M(z)), {
				to: t.href ? void 0 : t.to,
				href: t.href ? M(oc)(t.href) : void 0,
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
					label: M(p)("shell.openCommandPalette", { chord: M(p0)() }),
					variant: "ghost",
					onClick: r[0] ||= (e) => M(n).openPalette()
				}, null, 8, ["label"]), [[M($)]]),
				d(rh),
				M(O).isAdmin ? (C(), o(ls, { key: 0 })) : s("", !0),
				d(gh)
			]),
			default: I(() => [
				_.value ? s("", !0) : (C(), o(th, { key: 0 })),
				d(M(te)),
				M(N).gateOpen || M(N).arming && !M(N).loaded ? (C(), o(n_, { key: 1 })) : s("", !0),
				M(n).open ? (C(), o(M(y), { key: 2 })) : s("", !0),
				M(O).isLoggedIn ? (C(), o(p_, {
					key: 3,
					onExpand: b
				})) : s("", !0),
				d(r1)
			]),
			_: 1
		}, 8, ["class"]));
	}
}), [["__scopeId", "data-v-81dab4d6"]]), tv = { class: "phlix-not-found" }, nv = /*#__PURE__*/ q(/* @__PURE__ */ p({
	__name: "NotFoundPage",
	setup(e) {
		let { t } = W(), n = ie();
		function r() {
			n.hasRoute("browse") ? n.replace({ name: "browse" }) : n.replace("/");
		}
		return (e, n) => (C(), c("div", tv, [d(sc, {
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
}), [["__scopeId", "data-v-c6233715"]]), rv = "1.1.2", iv = null, av = [
	"login",
	"signup",
	"connect"
], ov = /dynamically imported module|importing a module script failed|preload css|loading chunk|chunkloaderror/i;
function sv(e, t, n = !1, r = { name: "browse" }) {
	let i = typeof e.name == "string" ? e.name : "";
	return av.includes(i) || e.meta?.public === !0 ? !0 : t ? e.meta?.requiresAdmin === !0 && !n ? r : !0 : {
		name: "login",
		query: e.fullPath ? { redirect: e.fullPath } : {}
	};
}
var cv = "mcp-tokens", lv = "mcp-tokens", uv = "/app", dv = "/player/:id";
function fv(e = uv, t) {
	return {
		id: cv,
		label: pe(t)("nav.mcpTokens"),
		icon: "key",
		to: `${e}/${lv}`
	};
}
var pv = "library", mv = "music", hv = "music";
function gv(e, t, n = !0) {
	return e.name === mv || e.name !== pv || !n || t !== hv ? null : { name: mv };
}
function _v(e, t) {
	var n;
	let r = e.meta?.title;
	if (typeof r == "string" && r) return t(r);
	let i = (n = typeof e.name == "string" ? e.name : "") ? iv?.(n) ?? null : null;
	return i ? t("shell.navAdminGroup", { label: i }) : null;
}
function ey(e, t) {
	if (e !== "hub" || t === null || t === "") return "";
	let n;
	try {
		n = new URL(t);
	} catch {
		return console.warn(`[phlix-ui] mediaDirectBaseFor: rejected currentServerUrl (${t}) — not an absolute URL (phlix-ui-shell-044); media falls back to the relay/api base.`), "";
	}
	return n.protocol !== "https:" && n.protocol !== "http:" ? (console.warn(`[phlix-ui] mediaDirectBaseFor: rejected currentServerUrl (${t}) — scheme ${n.protocol} is not https:/http: (phlix-ui-shell-044); media falls back to the relay/api base.`), "") : t.replace(/\/+$/, "");
}
function ty(e) {
	let t = e.routerBase ?? "/app", n = [
		{
			path: t === "" ? "/" : t,
			name: "browse",
			meta: { title: "shell.browse" },
			component: () => import("./BrowsePage-DfQDd3r2.js")
		},
		{
			path: `${t}/media/:id`,
			name: "media",
			component: () => import("./MediaDetailPage-DvHPlbVu.js")
		},
		{
			path: `${t}/media/:id/season/:season`,
			name: "season",
			component: () => import("./SeasonPage-CvxtG25_.js")
		},
		{
			path: `${t}/library/:id`,
			name: "library",
			component: () => import("./LibraryPage-PcQrhh-x.js")
		},
		{
			path: `${t}${dv}`,
			name: "player",
			meta: { fullBleed: !0 },
			component: () => import("./PlayerPage-B6YN_UYP.js")
		},
		{
			path: `${t}/login`,
			name: "login",
			meta: { title: "auth.loginTitle" },
			component: () => import("./LoginPage-Cfr2pMAj.js")
		},
		{
			path: `${t}/signup`,
			name: "signup",
			meta: { title: "auth.signupTitle" },
			component: () => import("./SignupPage-rm8yK22w.js")
		},
		{
			path: `${t}/connect`,
			name: "connect",
			meta: { title: "connect.title" },
			component: () => import("./ConnectPage-vV92l7u4.js")
		},
		{
			path: `${t}/settings`,
			name: "settings",
			meta: { title: "settings.title" },
			component: () => import("./SettingsPage-Df5z-HaS.js")
		},
		{
			path: `${t}/explore`,
			name: "explore",
			meta: { title: "explore.title" },
			component: () => import("./ExplorePage-Dg_-XopP.js")
		},
		{
			path: `${t}/recommendations`,
			name: "recommendations",
			meta: { title: "recommendations.title" },
			component: () => import("./RecommendationsPage-CSwtAbUG.js")
		},
		{
			path: `${t}/history`,
			name: "history",
			meta: { title: "history.title" },
			component: () => import("./WatchHistoryPage-CKW4ow__.js")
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
			component: () => import("./MusicLibraryPage-MrnWqmqo.js")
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
			component: () => import("./PlaylistDetailPage-TzfJ29fw.js")
		}
	];
	return e.app === "hub" && n.push({
		path: `${t}/${lv}`,
		name: cv,
		meta: { title: "mcpTokens.title" },
		component: () => import("./McpTokensPage-D_GvH2uv.js")
	}), e.extraRoutes && n.push(...e.extraRoutes), n.push({
		path: `${t}/:pathMatch(.*)*`,
		name: "catchall",
		component: nv
	}), n;
}
function ny(e) {
	typeof window < "u" && (window.__PHLIX_UI_VERSION__ = rv);
	let t = typeof window < "u" ? window.__PHLIX__ : void 0, n = {
		...typeof window < "u" && window.__PHLIX__ ? window.__PHLIX__ : {
			app: "server",
			apiBase: "",
			routerBase: uv,
			menu: [],
			extraRoutes: [],
			features: {},
			deviceHeaders: {}
		},
		...e,
		wsUrl: t?.wsUrl ?? e?.wsUrl,
		wsPath: t?.wsPath ?? e?.wsPath,
		enforceSecureSockets: t?.enforceSecureSockets ?? e?.enforceSecureSockets
	};
	typeof window < "u" && (window.__PHLIX__ = {
		...window.__PHLIX__ ?? {},
		...n
	}), oi(n.deviceHeaders ?? {}), mi(n.tokenStore ?? null), eo(n.defaultTheme, n.defaultTv);
	let r = E(typeof document < "u" && document.documentElement.getAttribute("data-tv") === "true"), o = n.spatialNav !== void 0;
	r.value && n.spatialNav === void 0 && (n.spatialNav = { enabled: () => r.value });
	let s = /* @__PURE__ */ new Map();
	il(n.branding?.wordmark), le(n.locale);
	let c = pe(n.messages), l = ee();
	if (!nn()) {
		let e = J(l);
		n.defaultTheme && (e.theme = n.defaultTheme), n.defaultTv !== void 0 && (e.tv = n.defaultTv);
	}
	let u = B({
		history: ne(),
		routes: ty(n),
		scrollBehavior(e, t, n) {
			if (r.value && n !== null) {
				let t = s.get(e.fullPath);
				t !== void 0 && d0(t);
			}
			return n ?? { top: 0 };
		}
	}), d = n.home ? { path: n.home } : { name: "browse" }, f = mc(l);
	if (f.configure(n.onConnectionChange ?? null), n.hubRelay) try {
		gn(n.hubRelay);
	} catch (e) {
		console.warn("[phlix-ui] hub relay bootstrap failed — continuing without the relay.", e);
	}
	let p = () => f.apiBase || n.apiBase, m = lc(l), h = i(() => function(e, t, n) {
		return e === "hub" && n ? `${t}/api/v1/servers/${n}/proxy` : t;
	}(n.app, p(), m.currentServerId)), g = i(() => ey(n.app, m.currentServerUrl));
	function _(e) {
		if (e.name !== pv) return !0;
		let t = e.params.id, n = Array.isArray(t) ? t[0] : t;
		if (!n) return !0;
		let r = hs(l);
		return r.loaded ? gv(e, r.byId(n)?.type, u.hasRoute(mv)) ?? !0 : (r.load(h.value).catch(() => void 0), !0);
	}
	u.beforeEach(async (e, t) => {
		if (r.value && t.matched.length > 0) {
			let e = u0();
			if (e !== null) {
				if (!s.has(t.fullPath) && s.size >= 50) {
					let e = s.keys().next().value;
					e !== void 0 && s.delete(e);
				}
				s.set(t.fullPath, e);
			}
		}
		let i = function(e, t, n) {
			return !t || n ? null : e.name === "connect" || {
				name: "connect",
				query: e.fullPath ? { redirect: e.fullPath } : {}
			};
		}(e, n.requireConnection === !0, p() !== "");
		if (i !== null) return i;
		let a = Y(l), o;
		return e.meta?.requiresAdmin === !0 ? a.isLoggedIn === !0 && a.user === null ? (o = sv(e, !0, !0, d), a.init().then(() => {
			if (u.currentRoute.value.fullPath !== e.fullPath) return;
			let t = sv(e, a.isLoggedIn, a.isAdmin, d);
			t !== !0 && u.replace(t).catch(() => void 0);
		}).catch(() => void 0)) : (await a.init(), o = sv(e, a.isLoggedIn, a.isAdmin, d)) : a.isLoggedIn === !0 ? (a.init().catch(() => void 0), o = sv(e, !0, !1, d)) : (await a.init(), o = sv(e, a.isLoggedIn, a.isAdmin, d)), o === !0 ? _(e) : o;
	}), u.afterEach((e) => {
		al(_v(e, c));
	});
	let v = !1, y = !1;
	u.onError((e) => {
		(typeof e == "string" ? ov.test(e) : e instanceof Error && ov.test(e.message)) && (v || (v = !0, console.warn("[phlix-ui] Route chunk failed to load — a reload fetches the current version.", e)), typeof window > "u" || y || (y = !0, Z(l).show({
			message: c("shell.chunkLoadFailed"),
			tone: "warning",
			duration: 0,
			action: {
				label: c("shell.reload"),
				onClick: () => window.location.reload()
			}
		})));
	});
	let b = a(ev);
	if (b.provide("apiBase", i(() => p())), b.provide("mediaApiBase", h), b.provide("mediaDirectBase", g), b.provide("loginPath", i(() => `${n.routerBase ?? "/app"}/login`)), b.provide(fs, n.commands ?? []), b.provide("phlixConfig", n), b.use(l), b.provide("auth", Y(l)), b.use(u), nc(b), tc(!!n.spatialNav), !o) {
		let e = J(l), t = F(() => e.tv, (e) => {
			r.value = e, tc(e), e || Q.clear();
		}), n = b.unmount;
		b.unmount = () => {
			t(), tc(!1), Q.clear(), n();
		};
	}
	let x = n.hubRelay;
	if (x) {
		let e = Y(l), t = F(() => e.accessToken, (e) => {
			if (e === null) dn();
			else if (ln() === null) try {
				gn(x);
			} catch (e) {
				console.warn("[phlix-ui] hub relay re-open failed — continuing without the relay.", e);
			}
		}), n = b.unmount;
		b.unmount = () => {
			t(), dn(), n();
		};
	}
	return b;
}
// src/components/ui/Reveal.vue
var ry = /*#__PURE__*/ q(/* @__PURE__ */ p({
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
}), [["__scopeId", "data-v-9ef4ad05"]]), iy = /*#__PURE__*/ q(/* @__PURE__ */ p({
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
}), [["__scopeId", "data-v-06639673"]]), ay = { class: "phlix-help-popover" }, oy = [
	"aria-expanded",
	"aria-controls",
	"aria-label"
], sy = { class: "phlix-help-popover__header" }, cy = { class: "phlix-help-popover__title" }, ly = { class: "phlix-help-popover__body" }, uy = /*#__PURE__*/ q(/* @__PURE__ */ p({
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
		let { t: r } = W(), a = e, u = `phlix-help-popover-${N()}`, f = i(() => a.fieldLabel ? r("common.helpFor", { field: a.fieldLabel }) : r("common.help")), p = P(e, "open"), m = E(null), h = E(null), { style: g, updatePosition: v } = em(m, h, {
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
		}), (i, a) => (C(), c("span", ay, [l("button", {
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
		}), a[0] ||= l("span", { class: "phlix-help-popover__badge" }, "?", -1)], 8, oy), (C(), o(t, { to: "body" }, [d(n, { name: "phlix-help-popover" }, {
			default: I(() => [p.value ? (C(), c("div", {
				key: 0,
				id: u,
				ref_key: "panelEl",
				ref: h,
				class: "phlix-help-popover__panel",
				style: y(M(g)),
				role: "dialog",
				"aria-modal": "false"
			}, [l("header", sy, [l("span", cy, A(e.title ?? M(r)("help.defaultTitle")), 1), d(H, {
				name: "x",
				label: M(r)("common.close"),
				size: "sm",
				class: "phlix-help-popover__close",
				onClick: x
			}, null, 8, ["label"])]), l("div", ly, [d(_p, {
				text: e.helpText,
				links: e.helpLinks
			}, null, 8, ["text", "links"])])], 4)) : s("", !0)]),
			_: 1
		})]))]));
	}
}), [["__scopeId", "data-v-01f8fdf8"]]), dy = ["aria-label", "role"], fy = {
	key: 1,
	class: "rating-badge__no-rating"
}, py = /*#__PURE__*/ q(/* @__PURE__ */ p({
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
		}, null, 8, ["class"]))), 128)) : (C(), c("span", fy, A(M(n)("rating.none")), 1))], 10, dy));
	}
}), [["__scopeId", "data-v-c160b8ff"]]), my = { class: "user-rating-picker__signin" }, hy = [
	"disabled",
	"aria-label",
	"onMouseenter",
	"onClick"
], gy = /*#__PURE__*/ q(/* @__PURE__ */ p({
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
		let { t: r } = W(), a = t, u = n, f = Y(), p = Z(), m = E(null), h = E(!1), g = ga();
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
		}, [d(K, { name: "star" })], 42, hy))), 128)), S.value ? (C(), o(K, {
			key: 0,
			name: "spinner",
			class: "user-rating-picker__spinner"
		})) : s("", !0)], 64)) : (C(), c(e, { key: 0 }, [d(K, {
			name: "lock",
			class: "user-rating-picker__lock"
		}), l("span", my, A(M(r)("rating.signInToRate")), 1)], 64))], 34));
	}
}), [["__scopeId", "data-v-3b89fc61"]]), _y = {
	name: "admin-dashboard",
	path: "dashboard",
	label: "nav.dashboard",
	icon: "speed",
	component: () => import("./DashboardPage-BZecW-WP.js")
}, e2 = {
	name: "admin-users",
	path: "users",
	label: "nav.users",
	icon: "user",
	component: () => import("./UsersPage-CY4Nf5yQ.js")
}, t2 = {
	name: "admin-logs",
	path: "logs",
	label: "nav.logs",
	icon: "list",
	component: () => import("./LogsPage-7KuQg5Ns.js")
}, n2 = {
	name: "admin-webhooks",
	path: "webhooks",
	label: "nav.webhooks",
	icon: "settings",
	component: () => import("./WebhooksPage-BsxjHnf-.js")
}, r2 = {
	name: "admin-webhook-logs",
	path: "webhook-logs",
	label: "nav.webhookLogs",
	icon: "list",
	component: () => import("./WebhookLogsPage-CuzfYKuy.js")
}, i2 = {
	name: "admin-services",
	path: "services",
	label: "nav.services",
	icon: "star",
	component: () => import("./ServicesPage-DngJH7fO.js")
}, a2 = {
	name: "admin-integrations",
	path: "integrations",
	label: "nav.integrations",
	icon: "settings",
	component: () => import("./IntegrationsPage-CbhQ55Tm.js")
}, o2 = {
	name: "admin-backup",
	path: "backup",
	label: "nav.backup",
	icon: "bookmark",
	component: () => import("./BackupPage-BN1ox7sz.js")
}, s2 = {
	name: "admin-cast",
	path: "cast-devices",
	label: "nav.castDevices",
	icon: "cast",
	component: () => import("./CastDevicesPage-C7k4REmc.js")
}, c2 = {
	name: "admin-dlna",
	path: "dlna",
	label: "nav.dlnaServer",
	icon: "monitor",
	component: () => import("./DlnaServerPage-BhwprORY.js")
}, l2 = {
	name: "admin-remote-access",
	path: "remote-access",
	label: "nav.remoteAccess",
	icon: "expand",
	component: () => import("./RemoteAccessPage-CB7Xuy_r.js")
}, u2 = {
	name: "admin-livetv",
	path: "livetv",
	label: "nav.liveTv",
	icon: "tv",
	component: () => import("./LiveTvPage-CwA05jlC.js")
}, d2 = {
	name: "admin-collections",
	path: "collections",
	label: "nav.collections",
	icon: "list",
	component: () => import("./CollectionsPage-DutojpH3.js")
}, f2 = {
	name: "admin-history",
	path: "history",
	label: "nav.watchHistory",
	icon: "film",
	component: () => import("./HistoryPage-zvKHGzvV.js")
}, p2 = {
	name: "admin-syncplay",
	path: "syncplay",
	label: "nav.syncPlay",
	icon: "play",
	component: () => import("./SyncPlayPage-Cq93dxSd.js")
}, m2 = {
	name: "admin-libraries",
	path: "libraries",
	label: "nav.libraries",
	icon: "image",
	component: () => import("./LibrariesPage-4GlPfZ7F.js")
}, h2 = {
	name: "admin-duplicates",
	path: "duplicates",
	label: "nav.duplicates",
	icon: "filter",
	component: () => import("./DuplicatesPage-xYVZ4F0w.js")
}, g2 = {
	name: "admin-plugins",
	path: "plugins",
	label: "nav.plugins",
	icon: "settings",
	component: () => import("./PluginsPage-D5XYeTwT.js")
}, _2 = {
	name: "admin-tasks",
	path: "tasks",
	label: "nav.tasks",
	icon: "refresh",
	component: () => import("./TasksPage-D2snlz1t.js")
}, e4 = {
	name: "admin-transcoding",
	path: "transcoding",
	label: "nav.transcoding",
	icon: "play",
	component: () => import("./TranscodingSettingsPage-D5jK0a6x.js")
}, t4 = {
	name: "admin-settings",
	path: "settings",
	label: "nav.settings",
	icon: "settings",
	component: () => import("./SettingsPage-CTcUZY_P.js")
}, n4 = {
	name: "admin-hub-dashboard",
	path: "dashboard",
	label: "nav.dashboard",
	icon: "speed",
	component: () => import("./HubDashboardPage-Cz3U2wd2.js")
}, r4 = {
	name: "admin-metrics",
	path: "metrics",
	label: "nav.serverTraffic",
	icon: "speed",
	component: () => import("./MetricsPage-C34BCTn7.js").then((e) => e.t)
}, i4 = {
	name: "admin-audit-logs",
	path: "audit-logs",
	label: "nav.auditLogs",
	icon: "eye",
	component: () => import("./AuditLogsPage-Dimw1NP3.js")
}, a4 = {
	name: "admin-requests",
	path: "requests",
	label: "nav.requestQueue",
	icon: "list",
	component: () => import("./RequestsPage-Cad-Y_gr.js")
}, o4 = [
	_y,
	r4,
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
	h2,
	g2,
	e4,
	_2,
	t4,
	n4,
	i4,
	a4
], s4 = null, c4 = null;
function l4(e, t) {
	return (t ? pe(t) : c4 ??= pe())(e);
}
function u4(e, t) {
	if (!e) return null;
	s4 ??= Object.fromEntries(o4.map((e) => [e.name, e.label]));
	let n = s4[e];
	return n === void 0 ? null : l4(n, t);
}
var d4 = [
	e2,
	t2,
	t4
], f4 = [
	_y,
	r4,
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
	h2,
	g2,
	e4,
	_2
], p4 = [
	n4,
	r4,
	i4,
	a4
], m4 = [
	_y,
	r4,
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
	h2,
	g2,
	e4,
	_2,
	t4
], h4 = [
	n4,
	r4,
	...d4,
	i4,
	a4
];
function g4(e = "/app", t = m4, n) {
	(function(e) {
		iv = e;
	})((e) => u4(e, n));
	let r = `${e}/admin`, i = t.map((e) => ({
		...e,
		label: l4(e.label, n)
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
function _4(e = "/app", t) {
	return g4(e, m4, t);
}
function e3(e = "/app", t) {
	return g4(e, h4, t);
}
function t3(e = "/app", t = m4, n) {
	let r = `${e}/admin`;
	return [{
		id: "admin",
		label: l4("nav.admin", n),
		icon: "settings",
		children: t.map((e) => ({
			id: e.name,
			label: l4(e.label, n),
			icon: e.icon,
			to: `${r}/${e.path}`
		}))
	}];
}
// src/components/ProfileImageSettings.vue?vue&type=script&setup=true&lang.ts
var n3 = { class: "pis" }, r3 = { class: "pis__group" }, i3 = { class: "pis__avatar-wrap" }, a3 = { class: "pis__avatar" }, o3 = ["src"], s3 = {
	key: 1,
	class: "pis__avatar-initials",
	"aria-hidden": "true"
}, c3 = {
	key: 0,
	class: "pis__pending"
}, l3 = { class: "pis__pending-name" }, u3 = { class: "pis__pending-size" }, d3 = { class: "pis__actions" }, f3 = 5242880, p3 = /*#__PURE__*/ q(/* @__PURE__ */ p({
	__name: "ProfileImageSettings",
	setup(e) {
		let { imgSrc: t } = or(), n = [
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
			t && (n.includes(t.type) ? t.size > f3 ? (a.error(f("profiles.avatarTooLarge")), S()) : (y(), m.value = t, g.value = URL.createObjectURL(t)) : (a.error(f("profiles.avatarInvalidType")), S()));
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
					a.error(rp(e, f("profiles.avatarUploadFailed"), o?.locale));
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
					a.error(rp(e, f("profiles.avatarRemoveFailed"), o?.locale));
				} finally {
					v.value = !1;
				}
			}
		}
		let N = i(() => _.value || v.value);
		return (e, n) => (C(), c("div", n3, [l("section", r3, [
			n[2] ||= l("h3", { class: "pis__title" }, "Profile Image", -1),
			l("div", i3, [l("div", a3, [T.value ? (C(), c("img", {
				key: 0,
				src: M(t)(T.value),
				alt: "Your profile image",
				class: "pis__avatar-img"
			}, null, 8, o3)) : (C(), c("span", s3, A(D.value), 1))]), m.value ? (C(), c("div", c3, [l("p", l3, A(m.value.name), 1), l("p", u3, A((m.value.size / 1024).toFixed(1)) + " KB", 1)])) : s("", !0)]),
			l("input", {
				ref_key: "fileInput",
				ref: p,
				type: "file",
				accept: "image/png,image/jpeg,image/webp",
				class: "pis__file-input",
				onChange: x
			}, null, 544),
			l("div", d3, [d(X, {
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
function m3(e, t) {
	let n = ip(), r = !1, i = e.currentRoute.value.name, a = e.currentRoute.value.path, o = () => {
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
var h3 = f(() => import("./MediaDetail-CulghTCp.js").then((e) => e.n)), g3 = f(() => import("./MetadataMatchModal-Dc6J_UOm.js").then((e) => e.n)), _3 = f(() => import("./FilterBar-BCZAdgkI.js").then((e) => e.n)), e6 = f(() => import("./LibraryScanPage-C04Cxj-_.js")), t6 = f(() => import("./MyServersPage-D57R-H4P.js")), n6 = f(() => import("./ServerDetailPage-DtbQcwBP.js")), r6 = f(() => import("./FederationPage-DhcFPvwo.js")), i6 = f(() => import("./FederationSharesPage-XJ8iC7Os.js")), a6 = f(() => import("./ManageSharesPage-CDs4wS94.js")), o6 = f(() => import("./SharedWithMePage-Cv6zt50G.js")), s6 = f(() => import("./RequestsPage-C7mpB_Hs.js")), c6 = f(() => import("./InviteLinksPage-CGq8dxhj.js")), l6 = f(() => import("./AcceptInvitePage-BpK3z47t.js")), u6 = f(() => import("./SearchPage-BTPEEob7.js")), d6 = f(() => import("./SecuritySettingsPage-ChnjWk8m.js").then((e) => e.n)), f6 = f(() => import("./DeviceSessionsPage-Bo57YHTX.js").then((e) => e.n)), p6 = f(() => import("./MusicAlbumPage-DiA3WtIG.js")), m6 = f(() => import("./MusicArtistsPage-4RgE1LUq.js")), h6 = f(() => import("./MusicArtistPage-Dg0hagZU.js")), g6 = f(() => import("./MusicTracksPage-DFaI05tA.js")), _6 = f(() => import("./MusicPlayerPage-Cad-2Qpd.js")), eb = f(() => import("./BooksPage-BLmozRJi.js")), tb = f(() => import("./BookDetailPage-B7-fRcjb.js")), nb = f(() => import("./BookReaderPage-DvRnh65S.js")), rb = f(() => import("./AudiobooksPage-8gfe7oUp.js")), ib = f(() => import("./AudiobookDetailPage-BillbeC0.js")), ab = f(() => import("./AudiobookPlayerPage-DB5xeRMe.js")), ob = f(() => import("./PhotoAlbumsPage-Cmz-RELq.js")), sb = f(() => import("./PhotoAlbumPage-H6s5KW8e.js")), cb = f(() => import("./PhotoViewPage-CIVTe_Tz.js")), lb = f(() => import("./PhotoSlideshowPage-DDEh6SgI.js"));
export { nr as ACTIVE_PROFILE_KEY, au as ALL_LOGS, l6 as AcceptInvitePage, fd as AdminBackupApi, pd as AdminCastApi, _d as AdminCollectionsApi, su as AdminDashboardApi, md as AdminDlnaServerApi, ef as AdminHistoryApi, gf as AdminHubDashboardApi, dd as AdminIntegrationsApi, af as AdminLibrariesApi, gd as AdminLiveTvApi, iu as AdminLogsApi, hf as AdminMaintenanceApi, pl as AdminMetadataSourcesApi, ff as AdminPluginsApi, hd as AdminRemoteAccessApi, ud as AdminServicesApi, of as AdminSettingsApi, tf as AdminSyncPlayApi, ad as AdminUsersApi, cd as AdminWebhooksApi, _i as ApiClient, hr as ApiError, ae as AppBackdrop, gm as AppLayout, ib as AudiobookDetailPage, ab as AudiobookPlayerPage, rb as AudiobooksPage, mt as BUILT_IN_THEME_IDS, ml as Badge, tb as BookDetailPage, nb as BookReaderPage, eb as BooksPage, X as Button, tl as CONNECTION_API_BASE_KEY, hc as CONNECTION_CONFIRMED_ORIGIN_KEY, uc as CURRENT_SERVER_ID_KEY, cc as CURRENT_SERVER_NAME_KEY, lu as Card, _l as Chip, tu as Combobox, nu as ConfirmDialog, fi as CookieTokenStore, rn as DEFAULT_CAPTION_STYLE, _e as DEFAULT_MESSAGES, tn as DEFAULT_PREFERENCES, ed as DEFAULT_THROTTLE_BPS, f6 as DeviceSessionsPage, ni as ERROR_CATALOG_CODES, ea as ERROR_CATALOG_LOADERS, na as ERROR_MESSAGES, ri as ERROR_TITLES, sc as EmptyState, an as FOCUS_RING_MIN_CONTRAST, ce as FOCUS_TRAP_ATTR, r6 as FederationPage, i6 as FederationSharesPage, _3 as FilterBar, ta as GENERIC_ERROR_MESSAGE, pn as HUB_SYNC_PLAY_PORT, uy as HelpPopover, _p as HelpText, K as Icon, H as IconButton, cu as Input, c6 as InviteLinksPage, ms as Kbd, nf as LIBRARY_TYPES, ui as LOCALE_CODES, sr as LOCALE_LOADERS, e6 as LibraryScanPage, ci as LocalStorageTokenStore, tp as LoginForm, pf as MAINTENANCE_ENDPOINTS, mf as MAINTENANCE_TASK_NAMES, cn as MAX_EXTENDS_DEPTH, cv as MCP_TOKENS_ROUTE_NAME, lv as MCP_TOKENS_ROUTE_PATH, pa as MEDIA_CACHE_TTL_MS, pi as MUSIC_PAGE_SIZE, rs as MalformedCastEnvelopeError, a6 as ManageSharesPage, ll as MediaCard, h3 as MediaDetail, ul as MediaGrid, _s as MediaHomeRow, dl as MediaRow, ia as Menu, g3 as MetadataMatchModal, ra as Modal, p6 as MusicAlbumPage, h6 as MusicArtistPage, m6 as MusicArtistsPage, _6 as MusicPlayerPage, g6 as MusicTracksPage, t6 as MyServersPage, gp as NOW_TICK_MS, _r as NetworkError, dv as PLAYER_ROUTE_PATH, uf as PLUGIN_SECRET_MASK, de as PLURAL_CATEGORIES, rd as PROFILE_LAST_ERROR_CODE, hu as PROFILE_LAST_ERROR_TEXT, sl as PageHint, iy as PageTransition, ev as PhlixApp, sb as PhotoAlbumPage, ob as PhotoAlbumsPage, lb as PhotoSlideshowPage, cb as PhotoViewPage, p3 as ProfileImageSettings, uu as RATING_LABELS, td as RATING_MAX, id as RATING_OPTIONS, du as RATING_RANKS, gu as RATING_WRITE_ORDER, dp as REQUEST_SEARCH_DEBOUNCE_MS, sa as RESUME_MAX_RATIO, ca as RESUME_MIN_SECONDS, ht as RING_GROUND_KEYS, uv as ROUTER_BASE_DEFAULT, py as RatingBadge, s6 as RequestsPage, ry as Reveal, rf as SCAN_JOB_TYPES, sf as SETTINGS_SECRET_MASK, cp as SORT_TITLE_ARTICLES, ld as SUBSCRIBABLE_EVENTS, u6 as SearchPage, d6 as SecuritySettingsPage, eu as Select, n6 as ServerDetailPage, o6 as SharedWithMePage, om as Sheet, np as SignupForm, ru as Skeleton, hl as Slider, fl as SourcePriorityEditor, ic as Spinner, gl as Switch, oo as SyncPlayControls, sn as THEME_CACHE_KEY, ft as THEME_TOKEN_ALLOWLIST, no as THEME_TV_ATTR, od as THROTTLE_BPS_LEVELS, fu as THROTTLE_BPS_OPTIONS, hi as TMDB_UNCONFIGURED_CODE, ou as Tabs, ha as ThumbRating, dr as TimeoutError, r1 as ToastHost, rc as Tooltip, gy as UserRatingPicker, sd as WEBHOOK_EVENT_CATEGORIES, er as activeProfileStorageKey, nt as activeThemeStyle, t3 as adminMenu, eo as applyStoredThemeEarly, on as applyThemeTokens, n0 as bestCandidate, m3 as bindMediaStoreToRouter, g4 as buildAdminRoutes, e3 as buildHubAdminRoutes, hn as buildHubRelayUrl, ep as buildMediaQuery, _f as buildMediaUrl, _4 as buildServerAdminRoutes, ua as cacheMediaItem, la as clearMediaItemCache, pt as clearThemeTokens, dn as closeHubRelayConnection, d4 as commonAdminPages, op as compareByStrippedTitle, it as compositedContrastOver, ny as createPhlixApp, pe as createTranslator, up as debounce, ro as deriveAccentVars, fr as errMessage, ei as errorCodeMessage, cr as errorCodeTitle, lp as fetchLibraries, fp as fetchThemes, rt as focusRingLawViolation, $ as focusable, Q as focusableRegistry, ol as formatPageTitle, ps as fuzzyScore, gi as getApi, ii as getDefaultApiHeaders, ln as getHubRelaySocket, fa as getMediaItemCacheEntry, nn as hasStoredPreferences, p4 as hubAdminPages, nc as installFocusable, _c as isAllowedBase, ut as isAllowedThemeToken, en as isBuiltInThemeId, ti as isErrorCatalogLoaded, mn as isHubRelayCustodyStarved, ma as isMediaItemCacheFresh, pr as isOffline, ur as isPhlixErrorLocaleCode, li as isPhlixLocaleCode, pc as isPlaintextPublic, G as isPluralTemplate, dc as isPrivateHost, lr as isRegisteredErrorCode, ir as isRewritableImagePath, tt as isSafeThemeTokenValue, di as isTmdbUnconfigured, go as listAirPlayDevices, ts as listCastDevices, po as listDlnaRenderers, ao as listRokuDevices, gr as loadErrorCatalog, mr as loadLocaleMessages, ds as matchCommand, fv as mcpTokensMenuItem, he as mergeMessages, gc as normalizeBase, pu as normalizeRatingCode, _t as normalizeServerTheme, gn as openHubRelayConnection, el as originOf, un as parsePendingCommandFrame, ct as parseThemeColor, _o as pauseAirPlay, ns as pauseCast, so as pauseDlna, rv as phlixUiVersion, mo as playAirPlay, is as playCast, df as pluginErrorCode, lf as pluginValidationErrors, me as plural, ge as pluralCategory, ue as pluralCount, fe as pluralize, fc as probeServer, nd as ratingDisplayLabel, _u as ratingWriteIndex, lt as readCachedTheme, gt as readStoredPreferences, h1 as rectCenter, ai as resetCookieSessionProbe, ar as resolveImageSrc, rr as resolveImageSrcset, mu as resolveRatingCode, dt as resolveThemeBase, at as resolveThemeTokens, si as resolveTokenStoreMode, oc as safeHref, ot as sanitizeThemeTokens, co as seekCast, lo as seekDlna, et as selectPluralTemplate, es as sendToRoku, f4 as serverAdminPages, il as setAppName, oi as setDefaultApiHeaders, mi as setDefaultTokenStore, fn as setHubRelayCustodyStarveListener, al as setPageTitle, tc as setSpatialStampsEnabled, sp as sortLibraries, ec as spatialStampsEnabled, ho as startAirPlay, fo as startDlna, uo as stopAirPlay, io as stopCast, as as stopDlna, ap as stripLeadingArticle, cs as takeOverCast, _a as useApiBase, Y as useAuthStore, i1 as useCommandPaletteHotkey, us as useCommandStore, mc as useConnectionStore, U as useFocusTrap, or as useImageSrc, hs as useLibrariesStore, ga as useMediaApiBase, ip as useMediaStore, W as useMessages, hp as useNow, mp as useOnline, rl as usePageTitle, aa as usePlayerStore, l1 as usePreconnect, J as usePreferencesStore, cl as usePrefetch, tr as useProfileStore, m1 as useResumeReporter, gs as useResumeSync, lc as useServerStore, cf as useSettingsPrefsStore, s0 as useSpatialNav, os as useTheme, pp as useThemesStore, Z as useToastStore, da as useUserItemDataStore, nl as withScheme, st as writeCachedTheme };

//# sourceMappingURL=phlix-ui.js.map