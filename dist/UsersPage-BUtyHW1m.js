import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as ee, onMounted as te, openBlock as l, ref as u, renderList as ne, toDisplayString as d, unref as re, vModelText as f, watch as ie, withCtx as p, withDirectives as m, withModifiers as ae } from "vue";
import { useRouter as oe } from "vue-router";
import { t as se } from "./client-BX-_lJa2.js";
import { d as ce, h as le, n as ue, p as de, s as et, t as tt } from "./users-DBQxlBD_.js";
import { t as nt } from "./useToastStore-C-q9iRWV.js";
import { n as rt } from "./useMessages-jvpG1uPT.js";
import { t as it } from "./useSequencedFetch-CL2OpUsD.js";
import { r as h } from "./wireErrors-DwE17KLg.js";
import { t as at } from "./Badge-CU4oiu5A.js";
import { t as ot } from "./PageHint-CisNonli.js";
import { t as st } from "./helpLinks-CN9XVFOD.js";
import { t as g } from "./Button-CvISsL1K.js";
import { t as _ } from "./Modal-Ck847P2J.js";
import { t as ct } from "./Select-BgzzxvNt.js";
import { t as lt } from "./Switch-C_xtUQ25.js";
import { t as ut } from "./Skeleton-BYvmo4Wh.js";
import { t as dt } from "./EmptyState-C0b6xKuh.js";
import { t as en } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/pages/admin/UsersPage.vue?vue&type=script&setup=true&lang.ts
var tn = {
	class: "admin-users",
	"aria-labelledby": "users-heading"
}, nn = { class: "admin-users__head" }, rn = {
	key: 0,
	class: "admin-users__skel"
}, an = {
	key: 0,
	class: "admin-users__pending",
	"aria-labelledby": "pending-heading"
}, on = {
	id: "pending-heading",
	class: "admin-users__pending-title"
}, sn = { class: "admin__table-wrap" }, cn = {
	class: "admin-users__table",
	"aria-label": "Pending users"
}, ln = { class: "admin-users__date" }, un = { class: "admin-users__actions" }, dn = { class: "admin__table-wrap" }, er = {
	class: "admin-users__table",
	"aria-label": "Users"
}, tr = { class: "admin-users__date" }, nr = { class: "admin-users__actions" }, rr = {
	key: 1,
	class: "admin-users__pagination",
	"aria-label": "Users pages"
}, ir = {
	class: "admin-users__page-info",
	"aria-live": "polite"
}, ar = { class: "admin-users__field" }, or = ["aria-invalid"], sr = {
	key: 0,
	class: "admin-users__field-error",
	role: "alert"
}, cr = { class: "admin-users__field" }, lr = ["aria-invalid"], ur = {
	key: 0,
	class: "admin-users__field-error",
	role: "alert"
}, dr = { class: "admin-users__field" }, ei = { class: "admin-users__label" }, ti = ["placeholder", "aria-invalid"], ni = {
	key: 0,
	class: "admin-users__field-error",
	role: "alert"
}, ri = { key: 0 }, ii = { class: "admin-users__field" }, ai = { class: "admin-users__password-row" }, oi = ["value"], si = {
	key: 1,
	role: "status",
	"aria-live": "polite"
}, ci = {
	key: 0,
	class: "admin-users__skel"
}, li = { class: "admin-users__profiles-toolbar" }, ui = {
	key: 1,
	class: "admin__table-wrap"
}, di = {
	class: "admin-users__table",
	"aria-label": "Profiles"
}, ea = { class: "admin-users__actions" }, ta = {
	key: 2,
	class: "admin-users__subform"
}, na = { class: "admin-users__subform-title" }, ra = { class: "admin-users__field" }, ia = ["aria-invalid"], aa = {
	key: 0,
	class: "admin-users__field-error",
	role: "alert"
}, oa = { class: "admin-users__field" }, sa = { class: "admin-users__subform-actions" }, ca = {
	key: 3,
	class: "admin-users__subform"
}, la = { class: "admin-users__subform-actions" }, ua = {
	key: 4,
	class: "admin-users__subform"
}, da = { class: "admin-users__subform-title" }, eo = { class: "admin-users__field" }, to = ["aria-invalid"], no = {
	key: 0,
	class: "admin-users__field-error",
	role: "alert"
}, ro = { class: "admin-users__subform-actions" }, io = {
	key: 0,
	class: "admin-users__skel"
}, ao = { class: "admin-users__relay-section" }, oo = { class: "admin-users__field" }, so = { class: "admin-users__relay-section" }, co = { class: "admin-users__relay-note" }, lo = { class: "admin-users__field" }, uo = ["aria-invalid"], es = {
	key: 0,
	class: "admin-users__field-error",
	role: "alert"
}, ts = { class: "admin-users__field" }, ns = ["aria-invalid"], rs = {
	key: 0,
	class: "admin-users__field-error",
	role: "alert"
}, is = { class: "admin-users__field" }, as = ["aria-invalid"], os = {
	key: 0,
	class: "admin-users__field-error",
	role: "alert"
}, ss = 5, cs = "Couldn’t load users", ls = 50, us = 1024 ** 3, ds = 0x4000000000000, ec = 1e3, tc = /*#__PURE__*/ en(/* @__PURE__ */ c({
	__name: "UsersPage",
	props: { client: {} },
	setup(c) {
		let en = c, tc = ee("apiBase", ""), nc = t(() => typeof tc == "string" ? tc : tc?.value ?? ""), v = new tt(en.client ?? new se({ baseUrl: nc.value })), y = nt(), { t: rc } = rt(), b = ee("phlixConfig", null), ic = t(() => b?.app === "hub"), ac = oe(), oc = t(() => b?.routerBase ?? "/app"), sc = t(() => et.map((e) => ({
			value: e.value,
			label: e.label
		}))), cc = u([]), lc = u(!0), x = u(null), S = u(1), C = u(1), uc = u([]), dc = it();
		async function el(e) {
			lc.value = !0;
			let t = null;
			await dc.run(async () => {
				let t = Math.max(0, (e - 1) * ls), [n, r] = await Promise.all([v.listPage({
					limit: ls,
					offset: t
				}), v.list({ status: "pending" })]);
				return {
					pageWindow: n,
					pending: r
				};
			}, {
				apply: ({ pageWindow: n, pending: r }) => {
					cc.value = n.users, uc.value = r, x.value = null;
					let i = n.pagination.limit > 0 ? n.pagination.limit : ls;
					S.value = e, C.value = Math.max(1, Math.ceil(n.pagination.total / i)), n.users.length === 0 && e > C.value && (t = C.value);
				},
				fail: (e) => {
					x.value = h(e, cs, b?.locale), y.error(x.value);
				},
				settle: () => {
					lc.value = !1;
				}
			}), t !== null && await el(t);
		}
		async function w() {
			await el(S.value);
		}
		function tl(e) {
			e < 1 || e > C.value || e === S.value || el(e);
		}
		function T(e) {
			return e.status ?? "active";
		}
		let nl = {
			pending: "Pending",
			active: "Active",
			disabled: "Disabled"
		}, rl = {
			pending: "warning",
			active: "success",
			disabled: "neutral"
		};
		async function il(e) {
			try {
				await v.approve(e.id), y.success(`${e.username} approved.`), await w();
			} catch (e) {
				y.error(h(e, "Couldn’t approve user.", b?.locale));
			}
		}
		let E = u(null);
		async function al() {
			let e = E.value;
			if (e) try {
				await v.disable(e.id), y.success(`${e.username} disabled.`), E.value = null, await w();
			} catch (e) {
				y.error(h(e, "Couldn’t disable user.", b?.locale)), E.value = null;
			}
		}
		let D = u(null);
		async function ol() {
			let e = D.value;
			if (e) try {
				await v.reject(e.id), y.success(rc("admin.signupRejected", { name: e.username })), D.value = null, await w();
			} catch (e) {
				y.error(h(e, "Couldn’t reject user.", b?.locale)), D.value = null;
			}
		}
		let O = u(!1), k = u(null), A = u(""), j = u(""), M = u(""), N = u(!1), sl = u(!1), P = u(null), F = u(null), I = u(null), cl = /^[^\s@]+@[^\s@]+$/;
		function ll() {
			P.value = null, F.value = null, I.value = null;
		}
		ie(A, () => {
			P.value = null;
		}), ie(j, () => {
			F.value = null;
		}), ie(M, () => {
			I.value = null;
		});
		function ul() {
			ll();
			let e = k.value, t = !0;
			return A.value.trim() || (P.value = "Username is required.", t = !1), j.value.trim() ? cl.test(j.value.trim()) || (F.value = "Enter a valid email address.", t = !1) : (F.value = "Email is required.", t = !1), e || (M.value ? M.value.length < 8 && (I.value = "Password must be at least 8 characters.", t = !1) : (I.value = "Password is required for new users.", t = !1)), t;
		}
		let dl = t(() => k.value ? `Edit user — ${k.value.username}` : "Add user");
		function eu() {
			k.value = null, A.value = "", j.value = "", M.value = "", N.value = !1, ll(), O.value = !0;
		}
		function tu() {
			O.value = !1, k.value = null, ll();
		}
		async function nu() {
			if (!ul()) {
				y.error("Fix the highlighted values before saving.");
				return;
			}
			let e = k.value;
			sl.value = !0;
			try {
				if (e) {
					let t = {
						username: A.value,
						email: j.value
					};
					if (M.value && (t.password = M.value), await v.update(e.id, t), e.is_admin !== N.value) try {
						await v.setAdmin(e.id, N.value);
					} catch (e) {
						y.error(h(e, "Profile saved, but the admin flag change failed.", b?.locale)), tu(), await w();
						return;
					}
					y.success("User updated.");
				} else {
					let e = {
						username: A.value,
						email: j.value,
						password: M.value,
						is_admin: N.value
					};
					await v.create(e), y.success("User created.");
				}
				tu(), await w();
			} catch (e) {
				y.error(h(e, "Couldn’t save user.", b?.locale));
			} finally {
				sl.value = !1;
			}
		}
		let L = u(null), ru = u(!1);
		async function iu() {
			let e = L.value;
			if (e && !ru.value) {
				ru.value = !0;
				try {
					await v.remove(e.id), y.success("User deleted."), L.value = null, await w();
				} catch (e) {
					y.error(h(e, "Couldn’t delete user.", b?.locale)), L.value = null;
				} finally {
					ru.value = !1;
				}
			}
		}
		async function au(e, t) {
			try {
				await v.setAdmin(e.id, t), y.success(t ? "User promoted to admin." : "Admin status removed."), await w();
			} catch (e) {
				y.error(h(e, "Couldn’t update admin status.", b?.locale));
			}
		}
		let R = u(null), z = u(null);
		async function ou(e) {
			R.value = e, z.value = null;
			try {
				z.value = await v.resetPassword(e.id);
			} catch (e) {
				y.error(h(e, "Couldn’t reset password.", b?.locale)), R.value = null;
			}
		}
		function su() {
			R.value = null, z.value = null;
		}
		async function cu() {
			let e = z.value;
			if (e) try {
				await navigator.clipboard.writeText(e.new_password), y.success("Password copied to clipboard.");
			} catch {
				y.error("Couldn’t copy to clipboard.");
			}
		}
		let B = u(null), lu = u([]), uu = u(!1), du = t(() => B.value ? `Profiles — ${B.value.username}` : "Profiles"), ed = t({
			get: () => B.value !== null,
			set: (e) => {
				e || (B.value = null, lu.value = [], sd(), G.value = null, ef());
			}
		}), td = t(() => lu.value.length >= ss);
		async function nd(e) {
			uu.value = !0;
			try {
				lu.value = await v.listProfiles(e);
			} catch (e) {
				y.error(h(e, "Couldn’t load profiles.", b?.locale));
			} finally {
				uu.value = !1;
			}
		}
		async function rd(e) {
			B.value = e, await nd(e.id);
		}
		let id = u(!1), V = u(null), H = u(""), U = u("G"), ad = u(!1), W = u(null);
		function od() {
			V.value = null, H.value = "", U.value = "G", W.value = null, id.value = !0;
		}
		function sd() {
			id.value = !1, V.value = null, H.value = "", U.value = "G", W.value = null;
		}
		async function cd() {
			let e = B.value;
			if (e) {
				if (W.value = null, !H.value.trim()) W.value = "Profile name is required.", y.error("Fix the highlighted values before saving.");
				else {
					ad.value = !0;
					try {
						if (V.value) {
							let e = {
								name: H.value,
								rating: U.value
							};
							await v.updateProfile(V.value.id, e), y.success("Profile updated.");
						} else {
							if (td.value) {
								y.error("A maximum of 5 profiles is allowed.");
								return;
							}
							let t = {
								name: H.value,
								rating: U.value
							};
							await v.createProfile(e.id, t), y.success("Profile created.");
						}
						sd(), await nd(e.id);
					} catch (e) {
						y.error(h(e, "Couldn’t save profile.", b?.locale));
					} finally {
						ad.value = !1;
					}
				}
			}
		}
		let G = u(null);
		async function ld() {
			let e = B.value, t = G.value;
			if (e && t) try {
				await v.removeProfile(t.id), y.success("Profile deleted."), G.value = null, await nd(e.id);
			} catch (e) {
				y.error(h(e, "Couldn’t delete profile.", b?.locale)), G.value = null;
			}
		}
		let ud = u(null), K = u(""), dd = u(!1), q = u(null);
		function ef() {
			ud.value = null, K.value = "", q.value = null;
		}
		async function tf() {
			let e = B.value, t = ud.value;
			if (e && t) {
				if (q.value = null, !/^\d{4}$/.test(K.value) && !/^\d{6}$/.test(K.value)) q.value = "PIN must be 4 or 6 digits.", y.error("Fix the highlighted values before saving.");
				else {
					dd.value = !0;
					try {
						await v.setPin(t.id, K.value), y.success("PIN set."), ef(), await nd(e.id);
					} catch (e) {
						y.error(h(e, "Couldn’t set PIN.", b?.locale));
					} finally {
						dd.value = !1;
					}
				}
			}
		}
		async function nf(e) {
			let t = B.value;
			if (t) try {
				await v.clearPin(e.id), y.success("PIN cleared."), await nd(t.id);
			} catch (e) {
				y.error(h(e, "Couldn’t clear PIN.", b?.locale));
			}
		}
		let rf = t(() => ce.map((e) => ({
			value: e.value,
			label: e.label
		}))), J = u(null), af = u(!1), of = u(!1), Y = u(null), sf = u(ue), X = u("0"), Z = u("0"), Q = u("0"), cf = u(null), lf = u(null), $ = u(null), uf = u({
			quotaInGiB: "0",
			quotaOutGiB: "0",
			maxStreams: "0"
		}), df = it(), ep = t(() => J.value ? `Relay limits — ${J.value.username}` : "Relay limits"), tp = t({
			get: () => J.value !== null,
			set: (e) => {
				e || op();
			}
		});
		function np(e) {
			return e ? String(Number((e / us).toFixed(6))) : "0";
		}
		function rp(e) {
			let t = typeof e == "number" ? e : Number(e);
			if (!Number.isFinite(t) || t < 0) return null;
			let n = Math.round(t * us);
			return n > ds ? null : n;
		}
		function ip(e) {
			if (e <= 0) return "0 B";
			let t = [
				"B",
				"KiB",
				"MiB",
				"GiB",
				"TiB",
				"PiB"
			], n = Math.min(t.length - 1, Math.floor(Math.log(e) / Math.log(1024))), r = e / 1024 ** n;
			return `${n === 0 ? r : Number(r.toFixed(2))} ${t[n]}`;
		}
		async function ap(e) {
			J.value = e, Y.value = null, cf.value = null, lf.value = null, $.value = null, af.value = !0, await df.run(() => v.getBandwidth(e.id), {
				apply: (t) => {
					J.value?.id === e.id && (Y.value = t, sf.value = t.throttle_bps, X.value = np(t.quota_bytes_in), Z.value = np(t.quota_bytes_out), Q.value = String(t.max_concurrent_streams), uf.value = {
						quotaInGiB: String(X.value),
						quotaOutGiB: String(Z.value),
						maxStreams: String(Q.value)
					});
				},
				fail: (t) => {
					J.value?.id === e.id && (y.error(h(t, "Couldn’t load relay limits.", b?.locale)), J.value = null);
				},
				settle: () => {
					af.value = !1;
				}
			});
		}
		function op() {
			J.value = null, Y.value = null;
		}
		async function sp() {
			let e = J.value, t = Y.value;
			if (!e || !t) return;
			let n = rp(X.value), r = rp(Z.value), i = function(e) {
				let t = typeof e == "number" ? e : Number(e);
				return !Number.isInteger(t) || t < 0 || t > ec ? null : t;
			}(Q.value);
			if (cf.value = n === null ? "Non-negative GiB, ≤ 1 PiB (0 = unlimited)." : null, lf.value = r === null ? "Non-negative GiB, ≤ 1 PiB (0 = unlimited)." : null, $.value = i === null ? "A whole number 0–1000 (0 = unlimited)." : null, n === null || r === null || i === null) {
				y.error("Fix the highlighted values before saving.");
				return;
			}
			let a = uf.value, o = sf.value !== t.throttle_bps, s = String(X.value) !== a.quotaInGiB || String(Z.value) !== a.quotaOutGiB || String(Q.value) !== a.maxStreams;
			if (!o && !s) y.error("No changes to save.");
			else {
				of.value = !0;
				try {
					if (o && await v.setThrottle(e.id, sf.value), s) {
						let t = {
							quota_bytes_in: n,
							quota_bytes_out: r,
							max_concurrent_streams: i
						};
						await v.setQuota(e.id, t);
					}
					y.success("Relay limits saved."), op();
				} catch (e) {
					y.error(h(e, "Couldn’t save relay limits.", b?.locale));
				} finally {
					of.value = !1;
				}
			}
		}
		return te(w), (t, c) => (l(), i("section", tn, [
			a("header", nn, [c[24] ||= a("h1", {
				id: "users-heading",
				class: "admin-users__title"
			}, "Users", -1), s(g, {
				variant: "solid",
				size: "sm",
				"left-icon": "plus",
				onClick: eu
			}, {
				default: p(() => [...c[23] ||= [o("Add user", -1)]]),
				_: 1
			})]),
			s(ot, {
				links: re(st).users.links,
				details: re(st).users.details
			}, {
				default: p(() => [...c[25] ||= [
					o(" Manage everyone who can sign in. ", -1),
					a("strong", null, "Add user", -1),
					o(" creates an account; ", -1),
					a("strong", null, "Edit", -1),
					o(" changes a name, email, or password. ", -1),
					a("strong", null, "Approve", -1),
					o(" / ", -1),
					a("strong", null, "Reject", -1),
					o(" handle pending sign-up requests, and ", -1),
					a("strong", null, "Disable", -1),
					o(" / ", -1),
					a("strong", null, "Enable", -1),
					o(" block or restore access. ", -1),
					a("strong", null, "Set admin", -1),
					o(" / ", -1),
					a("strong", null, "Demote", -1),
					o(" toggles admin rights, ", -1),
					a("strong", null, "Reset password", -1),
					o(" issues a new one, and ", -1),
					a("strong", null, "Profiles", -1),
					o(" manages a user’s watch profiles and their optional PINs. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			lc.value ? (l(), i("div", rn, [s(ut, {
				variant: "text",
				lines: 6
			})])) : x.value ? (l(), n(dt, {
				key: 1,
				icon: "alert",
				title: cs,
				description: x.value && x.value !== cs ? x.value : void 0,
				role: "alert"
			}, {
				actions: p(() => [s(g, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: w
				}, {
					default: p(() => [...c[26] ||= [o("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : cc.value.length === 0 ? (l(), n(dt, {
				key: 2,
				icon: "user",
				title: "No users yet"
			}, {
				actions: p(() => [s(g, {
					variant: "solid",
					size: "sm",
					"left-icon": "plus",
					onClick: eu
				}, {
					default: p(() => [...c[27] ||= [o("Add user", -1)]]),
					_: 1
				})]),
				_: 1
			})) : (l(), i(e, { key: 3 }, [
				uc.value.length > 0 ? (l(), i("section", an, [a("h2", on, [c[28] ||= o(" Pending approval ", -1), s(at, { tone: "warning" }, {
					default: p(() => [o(d(uc.value.length), 1)]),
					_: 1
				})]), a("div", sn, [a("table", cn, [c[31] ||= a("thead", null, [a("tr", null, [
					a("th", { scope: "col" }, "Username"),
					a("th", { scope: "col" }, "Email"),
					a("th", { scope: "col" }, "Requested"),
					a("th", {
						scope: "col",
						class: "admin-users__actions-col"
					}, "Actions")
				])], -1), a("tbody", null, [(l(!0), i(e, null, ne(uc.value, (e) => (l(), i("tr", { key: e.id }, [
					a("td", null, d(e.username), 1),
					a("td", null, d(e.email), 1),
					a("td", ln, d(e.created_at.slice(0, 10)), 1),
					a("td", null, [a("div", un, [s(g, {
						variant: "solid",
						size: "sm",
						"aria-label": `Approve ${e.username}`,
						onClick: (t) => il(e)
					}, {
						default: p(() => [...c[29] ||= [o(" Approve ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"]), s(g, {
						variant: "ghost",
						size: "sm",
						"aria-label": `Reject ${e.username}`,
						onClick: (t) => D.value = e
					}, {
						default: p(() => [...c[30] ||= [o(" Reject ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"])])])
				]))), 128))])])])])) : r("", !0),
				a("div", dn, [a("table", er, [c[41] ||= a("thead", null, [a("tr", null, [
					a("th", { scope: "col" }, "Username"),
					a("th", { scope: "col" }, "Email"),
					a("th", { scope: "col" }, "Role"),
					a("th", { scope: "col" }, "Status"),
					a("th", { scope: "col" }, "Created"),
					a("th", {
						scope: "col",
						class: "admin-users__actions-col"
					}, "Actions")
				])], -1), a("tbody", null, [(l(!0), i(e, null, ne(cc.value, (e) => (l(), i("tr", { key: e.id }, [
					a("td", null, d(e.username), 1),
					a("td", null, d(e.email), 1),
					a("td", null, [s(at, { tone: e.is_admin ? "accent" : "neutral" }, {
						default: p(() => [o(d(e.is_admin ? "Admin" : "User"), 1)]),
						_: 2
					}, 1032, ["tone"])]),
					a("td", null, [s(at, { tone: function(e) {
						return rl[T(e)];
					}(e) }, {
						default: p(() => [o(d(function(e) {
							return nl[T(e)];
						}(e)), 1)]),
						_: 2
					}, 1032, ["tone"])]),
					a("td", tr, d(e.created_at.slice(0, 10)), 1),
					a("td", null, [a("div", nr, [
						T(e) === "pending" ? (l(), n(g, {
							key: 0,
							variant: "solid",
							size: "sm",
							"aria-label": `Approve ${e.username}`,
							onClick: (t) => il(e)
						}, {
							default: p(() => [...c[32] ||= [o(" Approve ", -1)]]),
							_: 1
						}, 8, ["aria-label", "onClick"])) : T(e) === "disabled" ? (l(), n(g, {
							key: 1,
							variant: "ghost",
							size: "sm",
							"aria-label": `Enable ${e.username}`,
							onClick: (t) => il(e)
						}, {
							default: p(() => [...c[33] ||= [o(" Enable ", -1)]]),
							_: 1
						}, 8, ["aria-label", "onClick"])) : (l(), n(g, {
							key: 2,
							variant: "ghost",
							size: "sm",
							"aria-label": `Disable ${e.username}`,
							onClick: (t) => E.value = e
						}, {
							default: p(() => [...c[34] ||= [o(" Disable ", -1)]]),
							_: 1
						}, 8, ["aria-label", "onClick"])),
						T(e) === "pending" ? (l(), n(g, {
							key: 3,
							variant: "ghost",
							size: "sm",
							"aria-label": `Reject ${e.username}`,
							onClick: (t) => D.value = e
						}, {
							default: p(() => [...c[35] ||= [o(" Reject ", -1)]]),
							_: 1
						}, 8, ["aria-label", "onClick"])) : r("", !0),
						s(g, {
							variant: "ghost",
							size: "sm",
							"aria-label": `Edit ${e.username}`,
							onClick: (t) => function(e) {
								k.value = e, A.value = e.username, j.value = e.email, M.value = "", N.value = e.is_admin, ll(), O.value = !0;
							}(e)
						}, {
							default: p(() => [...c[36] ||= [o(" Edit ", -1)]]),
							_: 1
						}, 8, ["aria-label", "onClick"]),
						s(g, {
							variant: "ghost",
							size: "sm",
							"aria-label": `${e.is_admin ? "Demote" : "Promote"} ${e.username}`,
							onClick: (t) => au(e, !e.is_admin)
						}, {
							default: p(() => [o(d(e.is_admin ? "Demote" : "Set admin"), 1)]),
							_: 2
						}, 1032, ["aria-label", "onClick"]),
						s(g, {
							variant: "ghost",
							size: "sm",
							"aria-label": `Reset password for ${e.username}`,
							onClick: (t) => ou(e)
						}, {
							default: p(() => [...c[37] ||= [o(" Reset password ", -1)]]),
							_: 1
						}, 8, ["aria-label", "onClick"]),
						s(g, {
							variant: "ghost",
							size: "sm",
							"aria-label": `Manage profiles for ${e.username}`,
							onClick: (t) => rd(e)
						}, {
							default: p(() => [...c[38] ||= [o(" Profiles ", -1)]]),
							_: 1
						}, 8, ["aria-label", "onClick"]),
						ic.value ? (l(), n(g, {
							key: 4,
							variant: "ghost",
							size: "sm",
							"aria-label": `Relay limits for ${e.username}`,
							onClick: (t) => ap(e)
						}, {
							default: p(() => [...c[39] ||= [o(" Relay ", -1)]]),
							_: 1
						}, 8, ["aria-label", "onClick"])) : r("", !0),
						s(g, {
							variant: "ghost",
							size: "sm",
							"aria-label": `Delete ${e.username}`,
							onClick: (t) => L.value = e
						}, {
							default: p(() => [...c[40] ||= [o(" Delete ", -1)]]),
							_: 1
						}, 8, ["aria-label", "onClick"])
					])])
				]))), 128))])])]),
				C.value > 1 ? (l(), i("nav", rr, [
					s(g, {
						variant: "ghost",
						size: "sm",
						"left-icon": "chevron-left",
						disabled: S.value <= 1,
						onClick: c[0] ||= (e) => tl(S.value - 1)
					}, {
						default: p(() => [...c[42] ||= [o(" Previous ", -1)]]),
						_: 1
					}, 8, ["disabled"]),
					a("span", ir, " Page " + d(S.value) + " of " + d(C.value), 1),
					s(g, {
						variant: "ghost",
						size: "sm",
						"right-icon": "chevron-right",
						disabled: S.value >= C.value,
						onClick: c[1] ||= (e) => tl(S.value + 1)
					}, {
						default: p(() => [...c[43] ||= [o(" Next ", -1)]]),
						_: 1
					}, 8, ["disabled"])
				])) : r("", !0)
			], 64)),
			s(_, {
				modelValue: O.value,
				"onUpdate:modelValue": c[6] ||= (e) => O.value = e,
				title: dl.value,
				onClose: tu
			}, {
				footer: p(() => [s(g, {
					variant: "ghost",
					size: "sm",
					onClick: tu
				}, {
					default: p(() => [...c[46] ||= [o("Cancel", -1)]]),
					_: 1
				}), s(g, {
					type: "submit",
					form: "admin-user-form",
					variant: "solid",
					size: "sm",
					loading: sl.value
				}, {
					default: p(() => [o(d(k.value ? "Save" : "Create"), 1)]),
					_: 1
				}, 8, ["loading"])]),
				default: p(() => [a("form", {
					id: "admin-user-form",
					class: "admin-users__form",
					onSubmit: ae(nu, ["prevent"])
				}, [
					a("label", ar, [
						c[44] ||= a("span", { class: "admin-users__label" }, "Username", -1),
						m(a("input", {
							"onUpdate:modelValue": c[2] ||= (e) => A.value = e,
							type: "text",
							class: "admin-users__input",
							autocomplete: "off",
							"aria-invalid": P.value ? "true" : void 0
						}, null, 8, or), [[f, A.value]]),
						P.value ? (l(), i("span", sr, d(P.value), 1)) : r("", !0)
					]),
					a("label", cr, [
						c[45] ||= a("span", { class: "admin-users__label" }, "Email", -1),
						m(a("input", {
							"onUpdate:modelValue": c[3] ||= (e) => j.value = e,
							type: "text",
							inputmode: "email",
							class: "admin-users__input",
							autocomplete: "off",
							"aria-invalid": F.value ? "true" : void 0
						}, null, 8, lr), [[f, j.value]]),
						F.value ? (l(), i("span", ur, d(F.value), 1)) : r("", !0)
					]),
					a("label", dr, [
						a("span", ei, d(k.value ? "Password (leave blank to keep current)" : "Password"), 1),
						m(a("input", {
							"onUpdate:modelValue": c[4] ||= (e) => M.value = e,
							type: "password",
							class: "admin-users__input",
							autocomplete: "new-password",
							"data-lpignore": "true",
							"data-1p-ignore": "",
							"data-bwignore": "",
							"data-form-type": "other",
							placeholder: k.value ? "(unchanged)" : void 0,
							"aria-invalid": I.value ? "true" : void 0
						}, null, 8, ti), [[f, M.value]]),
						I.value ? (l(), i("span", ni, d(I.value), 1)) : r("", !0)
					]),
					s(lt, {
						modelValue: N.value,
						"onUpdate:modelValue": c[5] ||= (e) => N.value = e,
						label: "Admin"
					}, null, 8, ["modelValue"])
				], 32)]),
				_: 1
			}, 8, ["modelValue", "title"]),
			s(_, {
				"model-value": L.value !== null,
				title: "Delete user",
				size: "sm",
				"onUpdate:modelValue": c[8] ||= (e) => L.value = null
			}, {
				footer: p(() => [s(g, {
					variant: "ghost",
					size: "sm",
					onClick: c[7] ||= (e) => L.value = null
				}, {
					default: p(() => [...c[49] ||= [o("Cancel", -1)]]),
					_: 1
				}), s(g, {
					variant: "danger",
					size: "sm",
					loading: ru.value,
					onClick: iu
				}, {
					default: p(() => [...c[50] ||= [o("Delete", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: p(() => [a("p", null, [
					c[47] ||= o(" Delete user ", -1),
					a("strong", null, d(L.value?.username), 1),
					c[48] ||= o("? This cannot be undone. ", -1)
				])]),
				_: 1
			}, 8, ["model-value"]),
			s(_, {
				"model-value": E.value !== null,
				title: "Disable user",
				size: "sm",
				"onUpdate:modelValue": c[10] ||= (e) => E.value = null
			}, {
				footer: p(() => [s(g, {
					variant: "ghost",
					size: "sm",
					onClick: c[9] ||= (e) => E.value = null
				}, {
					default: p(() => [...c[53] ||= [o("Cancel", -1)]]),
					_: 1
				}), s(g, {
					variant: "solid",
					size: "sm",
					onClick: al
				}, {
					default: p(() => [...c[54] ||= [o("Disable", -1)]]),
					_: 1
				})]),
				default: p(() => [a("p", null, [
					c[51] ||= o(" Disable ", -1),
					a("strong", null, d(E.value?.username), 1),
					c[52] ||= o("? They will be signed out and blocked from signing in until re-enabled. ", -1)
				])]),
				_: 1
			}, 8, ["model-value"]),
			s(_, {
				"model-value": D.value !== null,
				title: "Reject signup",
				size: "sm",
				"onUpdate:modelValue": c[12] ||= (e) => D.value = null
			}, {
				footer: p(() => [s(g, {
					variant: "ghost",
					size: "sm",
					onClick: c[11] ||= (e) => D.value = null
				}, {
					default: p(() => [...c[55] ||= [o("Cancel", -1)]]),
					_: 1
				}), s(g, {
					variant: "solid",
					size: "sm",
					onClick: ol
				}, {
					default: p(() => [...c[56] ||= [o("Reject", -1)]]),
					_: 1
				})]),
				default: p(() => [a("p", null, d(re(rc)("admin.rejectSignupConfirm", { name: D.value?.username ?? "" })) + " This removes the pending account. ", 1)]),
				_: 1
			}, 8, ["model-value"]),
			s(_, {
				"model-value": R.value !== null,
				title: R.value ? `Reset password — ${R.value.username}` : "Reset password",
				"onUpdate:modelValue": su
			}, {
				footer: p(() => [s(g, {
					variant: "solid",
					size: "sm",
					onClick: su
				}, {
					default: p(() => [...c[61] ||= [o("Close", -1)]]),
					_: 1
				})]),
				default: p(() => [z.value ? (l(), i("div", ri, [a("p", null, d(z.value.message), 1), a("label", ii, [c[58] ||= a("span", { class: "admin-users__label" }, "New password", -1), a("div", ai, [a("input", {
					value: z.value.new_password,
					type: "text",
					class: "admin-users__input",
					readonly: "",
					"aria-readonly": "true"
				}, null, 8, oi), s(g, {
					variant: "outline",
					size: "sm",
					onClick: cu
				}, {
					default: p(() => [...c[57] ||= [o("Copy", -1)]]),
					_: 1
				})])])])) : (l(), i("p", si, [
					c[59] ||= o(" Resetting password for ", -1),
					a("strong", null, d(R.value?.username), 1),
					c[60] ||= o("… ", -1)
				]))]),
				_: 1
			}, 8, ["model-value", "title"]),
			s(_, {
				modelValue: ed.value,
				"onUpdate:modelValue": c[17] ||= (e) => ed.value = e,
				title: du.value,
				size: "lg"
			}, {
				default: p(() => [uu.value ? (l(), i("div", ci, [s(ut, {
					variant: "text",
					lines: 4
				})])) : (l(), i(e, { key: 1 }, [
					a("div", li, [s(g, {
						variant: "outline",
						size: "sm",
						"left-icon": "plus",
						disabled: td.value,
						"aria-label": "Add profile",
						onClick: od
					}, {
						default: p(() => [o(" Add profile" + d(td.value ? " (max 5)" : ""), 1)]),
						_: 1
					}, 8, ["disabled"])]),
					lu.value.length === 0 ? (l(), n(dt, {
						key: 0,
						icon: "user",
						title: "No profiles yet"
					})) : (l(), i("div", ui, [a("table", di, [c[67] ||= a("thead", null, [a("tr", null, [
						a("th", { scope: "col" }, "Name"),
						a("th", { scope: "col" }, "Rating"),
						a("th", { scope: "col" }, "PIN"),
						a("th", {
							scope: "col",
							class: "admin-users__actions-col"
						}, "Actions")
					])], -1), a("tbody", null, [(l(!0), i(e, null, ne(lu.value, (e) => (l(), i("tr", { key: e.id }, [
						a("td", null, d(e.name), 1),
						a("td", null, [s(at, { tone: "info" }, {
							default: p(() => [o(d(re(de)(e)), 1)]),
							_: 2
						}, 1024)]),
						a("td", null, [s(at, { tone: e.pin_hash === null ? "neutral" : "success" }, {
							default: p(() => [o(d(e.pin_hash === null ? "No PIN" : "Has PIN"), 1)]),
							_: 2
						}, 1032, ["tone"])]),
						a("td", null, [a("div", ea, [
							s(g, {
								variant: "ghost",
								size: "sm",
								"aria-label": `Edit profile ${e.name}`,
								onClick: (t) => function(e) {
									V.value = e, H.value = e.name, U.value = le(e) ?? "G", W.value = null, id.value = !0;
								}(e)
							}, {
								default: p(() => [...c[62] ||= [o(" Edit ", -1)]]),
								_: 1
							}, 8, ["aria-label", "onClick"]),
							s(g, {
								variant: "ghost",
								size: "sm",
								"aria-label": `Set PIN for ${e.name}`,
								onClick: (t) => function(e) {
									ud.value = e, K.value = "", q.value = null;
								}(e)
							}, {
								default: p(() => [...c[63] ||= [o(" Set PIN ", -1)]]),
								_: 1
							}, 8, ["aria-label", "onClick"]),
							e.pin_hash === null ? r("", !0) : (l(), n(g, {
								key: 0,
								variant: "ghost",
								size: "sm",
								"aria-label": `Clear PIN for ${e.name}`,
								onClick: (t) => nf(e)
							}, {
								default: p(() => [...c[64] ||= [o(" Clear PIN ", -1)]]),
								_: 1
							}, 8, ["aria-label", "onClick"])),
							s(g, {
								variant: "ghost",
								size: "sm",
								"data-testid": "users-parental",
								"aria-label": `Parental controls for ${e.name}`,
								onClick: (t) => function(e) {
									ac && ac.push(`${oc.value}/parental?profile=${e.id}`);
								}(e)
							}, {
								default: p(() => [...c[65] ||= [o(" Controls ", -1)]]),
								_: 1
							}, 8, ["aria-label", "onClick"]),
							s(g, {
								variant: "ghost",
								size: "sm",
								"aria-label": `Delete profile ${e.name}`,
								onClick: (t) => G.value = e
							}, {
								default: p(() => [...c[66] ||= [o(" Delete ", -1)]]),
								_: 1
							}, 8, ["aria-label", "onClick"])
						])])
					]))), 128))])])])),
					id.value ? (l(), i("div", ta, [a("h3", na, d(V.value ? "Edit profile" : "Add profile"), 1), a("form", {
						class: "admin-users__form",
						onSubmit: ae(cd, ["prevent"])
					}, [
						a("label", ra, [
							c[68] ||= a("span", { class: "admin-users__label" }, "Name", -1),
							m(a("input", {
								"onUpdate:modelValue": c[13] ||= (e) => H.value = e,
								type: "text",
								class: "admin-users__input",
								autocomplete: "off",
								"aria-invalid": W.value ? "true" : void 0
							}, null, 8, ia), [[f, H.value]]),
							W.value ? (l(), i("span", aa, d(W.value), 1)) : r("", !0)
						]),
						a("label", oa, [c[69] ||= a("span", { class: "admin-users__label" }, "Rating", -1), s(ct, {
							"model-value": U.value,
							options: sc.value,
							label: "Rating",
							"onUpdate:modelValue": c[14] ||= (e) => U.value = String(e)
						}, null, 8, ["model-value", "options"])]),
						a("div", sa, [s(g, {
							variant: "ghost",
							size: "sm",
							onClick: sd
						}, {
							default: p(() => [...c[70] ||= [o("Cancel", -1)]]),
							_: 1
						}), s(g, {
							type: "submit",
							variant: "solid",
							size: "sm",
							loading: ad.value
						}, {
							default: p(() => [o(d(V.value ? "Save" : "Create"), 1)]),
							_: 1
						}, 8, ["loading"])])
					], 32)])) : r("", !0),
					G.value ? (l(), i("div", ca, [a("p", null, [
						c[71] ||= o(" Delete profile ", -1),
						a("strong", null, d(G.value.name), 1),
						c[72] ||= o("? This cannot be undone. ", -1)
					]), a("div", la, [s(g, {
						variant: "ghost",
						size: "sm",
						onClick: c[15] ||= (e) => G.value = null
					}, {
						default: p(() => [...c[73] ||= [o("Cancel", -1)]]),
						_: 1
					}), s(g, {
						variant: "danger",
						size: "sm",
						onClick: ld
					}, {
						default: p(() => [...c[74] ||= [o("Delete", -1)]]),
						_: 1
					})])])) : r("", !0),
					ud.value ? (l(), i("div", ua, [a("h3", da, "Set PIN — " + d(ud.value.name), 1), a("form", {
						class: "admin-users__form",
						onSubmit: ae(tf, ["prevent"])
					}, [a("label", eo, [
						c[75] ||= a("span", { class: "admin-users__label" }, "PIN (4 or 6 digits)", -1),
						m(a("input", {
							"onUpdate:modelValue": c[16] ||= (e) => K.value = e,
							type: "password",
							class: "admin-users__input",
							inputmode: "numeric",
							autocomplete: "new-password",
							"data-lpignore": "true",
							"data-1p-ignore": "",
							"data-bwignore": "",
							"data-form-type": "other",
							placeholder: "1234 or 123456",
							"aria-invalid": q.value ? "true" : void 0
						}, null, 8, to), [[f, K.value]]),
						q.value ? (l(), i("span", no, d(q.value), 1)) : r("", !0)
					]), a("div", ro, [s(g, {
						variant: "ghost",
						size: "sm",
						onClick: ef
					}, {
						default: p(() => [...c[76] ||= [o("Cancel", -1)]]),
						_: 1
					}), s(g, {
						type: "submit",
						variant: "solid",
						size: "sm",
						loading: dd.value
					}, {
						default: p(() => [...c[77] ||= [o("Set PIN", -1)]]),
						_: 1
					}, 8, ["loading"])])], 32)])) : r("", !0)
				], 64))]),
				_: 1
			}, 8, ["modelValue", "title"]),
			s(_, {
				modelValue: tp.value,
				"onUpdate:modelValue": c[22] ||= (e) => tp.value = e,
				title: ep.value
			}, {
				footer: p(() => [s(g, {
					variant: "ghost",
					size: "sm",
					onClick: op
				}, {
					default: p(() => [...c[90] ||= [o("Cancel", -1)]]),
					_: 1
				}), s(g, {
					type: "submit",
					form: "admin-relay-form",
					variant: "solid",
					size: "sm",
					loading: of.value,
					disabled: !Y.value
				}, {
					default: p(() => [...c[91] ||= [o(" Save ", -1)]]),
					_: 1
				}, 8, ["loading", "disabled"])]),
				default: p(() => [af.value ? (l(), i("div", io, [s(ut, {
					variant: "text",
					lines: 4
				})])) : Y.value ? (l(), i("form", {
					key: 1,
					id: "admin-relay-form",
					class: "admin-users__relay",
					onSubmit: ae(sp, ["prevent"])
				}, [a("div", ao, [
					c[79] ||= a("h3", { class: "admin-users__subform-title" }, "Bandwidth throttle", -1),
					c[80] ||= a("p", { class: "admin-users__relay-note" }, [
						o(" A hard cap on the relay stream rate (not a monthly total). The default is 3 Mbps; "),
						a("strong", null, "Unlimited"),
						o(" turns the throttle off for this user. ")
					], -1),
					a("label", oo, [c[78] ||= a("span", { class: "admin-users__label" }, "Throttle", -1), s(ct, {
						"model-value": sf.value,
						options: rf.value,
						label: "Throttle",
						"onUpdate:modelValue": c[18] ||= (e) => sf.value = Number(e)
					}, null, 8, ["model-value", "options"])])
				]), a("div", so, [
					c[89] ||= a("h3", { class: "admin-users__subform-title" }, "Monthly quota", -1),
					a("p", co, [
						c[81] ||= o(" Per-calendar-month byte caps and a concurrent-stream cap. Enter ", -1),
						c[82] ||= a("strong", null, "0", -1),
						c[83] ||= o(" for unlimited. Used this period: ", -1),
						a("strong", null, d(ip(Y.value.bytes_in)), 1),
						c[84] ||= o(" down / ", -1),
						a("strong", null, d(ip(Y.value.bytes_out)), 1),
						c[85] ||= o(" up. ", -1)
					]),
					a("label", lo, [
						c[86] ||= a("span", { class: "admin-users__label" }, "Download cap (GiB, 0 = unlimited)", -1),
						m(a("input", {
							"onUpdate:modelValue": c[19] ||= (e) => X.value = e,
							type: "number",
							min: "0",
							step: "0.1",
							class: "admin-users__input",
							inputmode: "decimal",
							"aria-invalid": cf.value ? "true" : void 0
						}, null, 8, uo), [[f, X.value]]),
						cf.value ? (l(), i("span", es, d(cf.value), 1)) : r("", !0)
					]),
					a("label", ts, [
						c[87] ||= a("span", { class: "admin-users__label" }, "Upload cap (GiB, 0 = unlimited)", -1),
						m(a("input", {
							"onUpdate:modelValue": c[20] ||= (e) => Z.value = e,
							type: "number",
							min: "0",
							step: "0.1",
							class: "admin-users__input",
							inputmode: "decimal",
							"aria-invalid": lf.value ? "true" : void 0
						}, null, 8, ns), [[f, Z.value]]),
						lf.value ? (l(), i("span", rs, d(lf.value), 1)) : r("", !0)
					]),
					a("label", is, [
						c[88] ||= a("span", { class: "admin-users__label" }, "Max concurrent streams (0 = unlimited)", -1),
						m(a("input", {
							"onUpdate:modelValue": c[21] ||= (e) => Q.value = e,
							type: "number",
							min: "0",
							max: "1000",
							step: "1",
							class: "admin-users__input",
							inputmode: "numeric",
							"aria-invalid": $.value ? "true" : void 0
						}, null, 8, as), [[f, Q.value]]),
						$.value ? (l(), i("span", os, d($.value), 1)) : r("", !0)
					])
				])], 32)) : r("", !0)]),
				_: 1
			}, 8, ["modelValue", "title"])
		]));
	}
}), [["__scopeId", "data-v-70991527"]]);
export { tc as default };

//# sourceMappingURL=UsersPage-BUtyHW1m.js.map