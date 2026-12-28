import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as ee, onMounted as te, openBlock as l, ref as u, renderList as ne, toDisplayString as d, unref as re, vModelText as f, watch as ie, withCtx as p, withDirectives as m, withModifiers as ae } from "vue";
import { useRouter as oe } from "vue-router";
import { t as se } from "./client-rwzPLkyt.js";
import { d as ce, h as le, n as ue, p as de, s as et, t as tt } from "./users-DF8Zunyy.js";
import { t as nt } from "./useToastStore-C-q9iRWV.js";
import { n as rt } from "./useMessages-BHClAd26.js";
import { t as it } from "./useSequencedFetch-CL2OpUsD.js";
import { r as h } from "./wireErrors-45dNZS2d.js";
import { t as at } from "./Badge-u0QdzKlo.js";
import { t as ot } from "./PageHint-DL2folj6.js";
import { t as st } from "./helpLinks-CN9XVFOD.js";
import { t as g } from "./Button-n-RtX8oL.js";
import { t as _ } from "./Modal-SGE3zlRf.js";
import { t as ct } from "./Select-DY47mgM7.js";
import { t as lt } from "./Switch-Bgy2FZNh.js";
import { t as ut } from "./Skeleton-C0omMph1.js";
import { t as dt } from "./EmptyState-DV5LJXhi.js";
import { f as en } from "./messages-CGC3Uf5_.js";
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
		function nl(e) {
			return e.status ?? "active";
		}
		let rl = {
			pending: "Pending",
			active: "Active",
			disabled: "Disabled"
		}, il = {
			pending: "warning",
			active: "success",
			disabled: "neutral"
		};
		async function al(e) {
			try {
				await v.approve(e.id), y.success(`${e.username} approved.`), await w();
			} catch (e) {
				y.error(h(e, "Couldn’t approve user.", b?.locale));
			}
		}
		let T = u(null);
		async function ol() {
			let e = T.value;
			if (e) try {
				await v.disable(e.id), y.success(`${e.username} disabled.`), T.value = null, await w();
			} catch (e) {
				y.error(h(e, "Couldn’t disable user.", b?.locale)), T.value = null;
			}
		}
		let E = u(null);
		async function sl() {
			let e = E.value;
			if (e) try {
				await v.reject(e.id), y.success(rc("admin.signupRejected", { name: e.username })), E.value = null, await w();
			} catch (e) {
				y.error(h(e, "Couldn’t reject user.", b?.locale)), E.value = null;
			}
		}
		let D = u(!1), O = u(null), k = u(""), A = u(""), j = u(""), M = u(!1), cl = u(!1), N = u(null), P = u(null), F = u(null), ll = /^[^\s@]+@[^\s@]+$/;
		function ul() {
			N.value = null, P.value = null, F.value = null;
		}
		ie(k, () => {
			N.value = null;
		}), ie(A, () => {
			P.value = null;
		}), ie(j, () => {
			F.value = null;
		});
		function dl() {
			ul();
			let e = O.value, t = !0;
			return k.value.trim() || (N.value = "Username is required.", t = !1), A.value.trim() ? ll.test(A.value.trim()) || (P.value = "Enter a valid email address.", t = !1) : (P.value = "Email is required.", t = !1), e || (j.value ? j.value.length < 8 && (F.value = "Password must be at least 8 characters.", t = !1) : (F.value = "Password is required for new users.", t = !1)), t;
		}
		let eu = t(() => O.value ? `Edit user — ${O.value.username}` : "Add user");
		function tu() {
			O.value = null, k.value = "", A.value = "", j.value = "", M.value = !1, ul(), D.value = !0;
		}
		function nu() {
			D.value = !1, O.value = null, ul();
		}
		async function ru() {
			if (!dl()) {
				y.error("Fix the highlighted values before saving.");
				return;
			}
			let e = O.value;
			cl.value = !0;
			try {
				if (e) {
					let t = {
						username: k.value,
						email: A.value
					};
					if (j.value && (t.password = j.value), await v.update(e.id, t), e.is_admin !== M.value) try {
						await v.setAdmin(e.id, M.value);
					} catch (e) {
						y.error(h(e, "Profile saved, but the admin flag change failed.", b?.locale)), nu(), await w();
						return;
					}
					y.success("User updated.");
				} else {
					let e = {
						username: k.value,
						email: A.value,
						password: j.value,
						is_admin: M.value
					};
					await v.create(e), y.success("User created.");
				}
				nu(), await w();
			} catch (e) {
				y.error(h(e, "Couldn’t save user.", b?.locale));
			} finally {
				cl.value = !1;
			}
		}
		let I = u(null), iu = u(!1);
		async function au() {
			let e = I.value;
			if (e && !iu.value) {
				iu.value = !0;
				try {
					await v.remove(e.id), y.success("User deleted."), I.value = null, await w();
				} catch (e) {
					y.error(h(e, "Couldn’t delete user.", b?.locale)), I.value = null;
				} finally {
					iu.value = !1;
				}
			}
		}
		async function ou(e, t) {
			try {
				await v.setAdmin(e.id, t), y.success(t ? "User promoted to admin." : "Admin status removed."), await w();
			} catch (e) {
				y.error(h(e, "Couldn’t update admin status.", b?.locale));
			}
		}
		let L = u(null), R = u(null);
		async function su(e) {
			L.value = e, R.value = null;
			try {
				R.value = await v.resetPassword(e.id);
			} catch (e) {
				y.error(h(e, "Couldn’t reset password.", b?.locale)), L.value = null;
			}
		}
		function cu() {
			L.value = null, R.value = null;
		}
		async function lu() {
			let e = R.value;
			if (e) try {
				await navigator.clipboard.writeText(e.new_password), y.success("Password copied to clipboard.");
			} catch {
				y.error("Couldn’t copy to clipboard.");
			}
		}
		let z = u(null), B = u([]), uu = u(!1), du = t(() => z.value ? `Profiles — ${z.value.username}` : "Profiles"), ed = t({
			get: () => z.value !== null,
			set: (e) => {
				e || (z.value = null, B.value = [], od(), K.value = null, dd());
			}
		}), td = t(() => B.value.length >= ss);
		async function V(e) {
			uu.value = !0;
			try {
				B.value = await v.listProfiles(e);
			} catch (e) {
				y.error(h(e, "Couldn’t load profiles.", b?.locale));
			} finally {
				uu.value = !1;
			}
		}
		async function nd(e) {
			z.value = e, await V(e.id);
		}
		let rd = u(!1), H = u(null), U = u(""), W = u("G"), id = u(!1), G = u(null);
		function ad() {
			H.value = null, U.value = "", W.value = "G", G.value = null, rd.value = !0;
		}
		function od() {
			rd.value = !1, H.value = null, U.value = "", W.value = "G", G.value = null;
		}
		async function sd() {
			let e = z.value;
			if (e) {
				if (G.value = null, !U.value.trim()) G.value = "Profile name is required.", y.error("Fix the highlighted values before saving.");
				else {
					id.value = !0;
					try {
						if (H.value) {
							let e = {
								name: U.value,
								rating: W.value
							};
							await v.updateProfile(H.value.id, e), y.success("Profile updated.");
						} else {
							if (td.value) {
								y.error("A maximum of 5 profiles is allowed.");
								return;
							}
							let t = {
								name: U.value,
								rating: W.value
							};
							await v.createProfile(e.id, t), y.success("Profile created.");
						}
						od(), await V(e.id);
					} catch (e) {
						y.error(h(e, "Couldn’t save profile.", b?.locale));
					} finally {
						id.value = !1;
					}
				}
			}
		}
		let K = u(null);
		async function cd() {
			let e = z.value, t = K.value;
			if (e && t) try {
				await v.removeProfile(t.id), y.success("Profile deleted."), K.value = null, await V(e.id);
			} catch (e) {
				y.error(h(e, "Couldn’t delete profile.", b?.locale)), K.value = null;
			}
		}
		let ld = u(null), q = u(""), ud = u(!1), J = u(null);
		function dd() {
			ld.value = null, q.value = "", J.value = null;
		}
		async function ef() {
			let e = z.value, t = ld.value;
			if (e && t) {
				if (J.value = null, !/^\d{4}$/.test(q.value) && !/^\d{6}$/.test(q.value)) J.value = "PIN must be 4 or 6 digits.", y.error("Fix the highlighted values before saving.");
				else {
					ud.value = !0;
					try {
						await v.setPin(t.id, q.value), y.success("PIN set."), dd(), await V(e.id);
					} catch (e) {
						y.error(h(e, "Couldn’t set PIN.", b?.locale));
					} finally {
						ud.value = !1;
					}
				}
			}
		}
		async function tf(e) {
			let t = z.value;
			if (t) try {
				await v.clearPin(e.id), y.success("PIN cleared."), await V(t.id);
			} catch (e) {
				y.error(h(e, "Couldn’t clear PIN.", b?.locale));
			}
		}
		let nf = t(() => ce.map((e) => ({
			value: e.value,
			label: e.label
		}))), Y = u(null), rf = u(!1), af = u(!1), X = u(null), of = u(ue), Z = u("0"), Q = u("0"), $ = u("0"), sf = u(null), cf = u(null), lf = u(null), uf = u({
			quotaInGiB: "0",
			quotaOutGiB: "0",
			maxStreams: "0"
		}), df = t(() => Y.value ? `Relay limits — ${Y.value.username}` : "Relay limits"), ep = t({
			get: () => Y.value !== null,
			set: (e) => {
				e || ap();
			}
		});
		function tp(e) {
			return e ? String(Number((e / us).toFixed(6))) : "0";
		}
		function np(e) {
			let t = typeof e == "number" ? e : Number(e);
			if (!Number.isFinite(t) || t < 0) return null;
			let n = Math.round(t * us);
			return n > ds ? null : n;
		}
		function rp(e) {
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
		async function ip(e) {
			Y.value = e, X.value = null, sf.value = null, cf.value = null, lf.value = null, rf.value = !0;
			try {
				let t = await v.getBandwidth(e.id);
				X.value = t, of.value = t.throttle_bps, Z.value = tp(t.quota_bytes_in), Q.value = tp(t.quota_bytes_out), $.value = String(t.max_concurrent_streams), uf.value = {
					quotaInGiB: String(Z.value),
					quotaOutGiB: String(Q.value),
					maxStreams: String($.value)
				};
			} catch (e) {
				y.error(h(e, "Couldn’t load relay limits.", b?.locale)), Y.value = null;
			} finally {
				rf.value = !1;
			}
		}
		function ap() {
			Y.value = null, X.value = null;
		}
		async function op() {
			let e = Y.value, t = X.value;
			if (!e || !t) return;
			let n = np(Z.value), r = np(Q.value), i = function(e) {
				let t = typeof e == "number" ? e : Number(e);
				return !Number.isInteger(t) || t < 0 || t > ec ? null : t;
			}($.value);
			if (sf.value = n === null ? "Non-negative GiB, ≤ 1 PiB (0 = unlimited)." : null, cf.value = r === null ? "Non-negative GiB, ≤ 1 PiB (0 = unlimited)." : null, lf.value = i === null ? "A whole number 0–1000 (0 = unlimited)." : null, n === null || r === null || i === null) {
				y.error("Fix the highlighted values before saving.");
				return;
			}
			let a = uf.value, o = of.value !== t.throttle_bps, s = String(Z.value) !== a.quotaInGiB || String(Q.value) !== a.quotaOutGiB || String($.value) !== a.maxStreams;
			if (!o && !s) y.error("No changes to save.");
			else {
				af.value = !0;
				try {
					if (o && await v.setThrottle(e.id, of.value), s) {
						let t = {
							quota_bytes_in: n,
							quota_bytes_out: r,
							max_concurrent_streams: i
						};
						await v.setQuota(e.id, t);
					}
					y.success("Relay limits saved."), ap();
				} catch (e) {
					y.error(h(e, "Couldn’t save relay limits.", b?.locale));
				} finally {
					af.value = !1;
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
				onClick: tu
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
					onClick: tu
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
						onClick: (t) => al(e)
					}, {
						default: p(() => [...c[29] ||= [o(" Approve ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"]), s(g, {
						variant: "ghost",
						size: "sm",
						"aria-label": `Reject ${e.username}`,
						onClick: (t) => E.value = e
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
						return il[nl(e)];
					}(e) }, {
						default: p(() => [o(d(function(e) {
							return rl[nl(e)];
						}(e)), 1)]),
						_: 2
					}, 1032, ["tone"])]),
					a("td", tr, d(e.created_at.slice(0, 10)), 1),
					a("td", null, [a("div", nr, [
						nl(e) === "pending" ? (l(), n(g, {
							key: 0,
							variant: "solid",
							size: "sm",
							"aria-label": `Approve ${e.username}`,
							onClick: (t) => al(e)
						}, {
							default: p(() => [...c[32] ||= [o(" Approve ", -1)]]),
							_: 1
						}, 8, ["aria-label", "onClick"])) : nl(e) === "disabled" ? (l(), n(g, {
							key: 1,
							variant: "ghost",
							size: "sm",
							"aria-label": `Enable ${e.username}`,
							onClick: (t) => al(e)
						}, {
							default: p(() => [...c[33] ||= [o(" Enable ", -1)]]),
							_: 1
						}, 8, ["aria-label", "onClick"])) : (l(), n(g, {
							key: 2,
							variant: "ghost",
							size: "sm",
							"aria-label": `Disable ${e.username}`,
							onClick: (t) => T.value = e
						}, {
							default: p(() => [...c[34] ||= [o(" Disable ", -1)]]),
							_: 1
						}, 8, ["aria-label", "onClick"])),
						nl(e) === "pending" ? (l(), n(g, {
							key: 3,
							variant: "ghost",
							size: "sm",
							"aria-label": `Reject ${e.username}`,
							onClick: (t) => E.value = e
						}, {
							default: p(() => [...c[35] ||= [o(" Reject ", -1)]]),
							_: 1
						}, 8, ["aria-label", "onClick"])) : r("", !0),
						s(g, {
							variant: "ghost",
							size: "sm",
							"aria-label": `Edit ${e.username}`,
							onClick: (t) => function(e) {
								O.value = e, k.value = e.username, A.value = e.email, j.value = "", M.value = e.is_admin, ul(), D.value = !0;
							}(e)
						}, {
							default: p(() => [...c[36] ||= [o(" Edit ", -1)]]),
							_: 1
						}, 8, ["aria-label", "onClick"]),
						s(g, {
							variant: "ghost",
							size: "sm",
							"aria-label": `${e.is_admin ? "Demote" : "Promote"} ${e.username}`,
							onClick: (t) => ou(e, !e.is_admin)
						}, {
							default: p(() => [o(d(e.is_admin ? "Demote" : "Set admin"), 1)]),
							_: 2
						}, 1032, ["aria-label", "onClick"]),
						s(g, {
							variant: "ghost",
							size: "sm",
							"aria-label": `Reset password for ${e.username}`,
							onClick: (t) => su(e)
						}, {
							default: p(() => [...c[37] ||= [o(" Reset password ", -1)]]),
							_: 1
						}, 8, ["aria-label", "onClick"]),
						s(g, {
							variant: "ghost",
							size: "sm",
							"aria-label": `Manage profiles for ${e.username}`,
							onClick: (t) => nd(e)
						}, {
							default: p(() => [...c[38] ||= [o(" Profiles ", -1)]]),
							_: 1
						}, 8, ["aria-label", "onClick"]),
						ic.value ? (l(), n(g, {
							key: 4,
							variant: "ghost",
							size: "sm",
							"aria-label": `Relay limits for ${e.username}`,
							onClick: (t) => ip(e)
						}, {
							default: p(() => [...c[39] ||= [o(" Relay ", -1)]]),
							_: 1
						}, 8, ["aria-label", "onClick"])) : r("", !0),
						s(g, {
							variant: "ghost",
							size: "sm",
							"aria-label": `Delete ${e.username}`,
							onClick: (t) => I.value = e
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
				modelValue: D.value,
				"onUpdate:modelValue": c[6] ||= (e) => D.value = e,
				title: eu.value,
				onClose: nu
			}, {
				footer: p(() => [s(g, {
					variant: "ghost",
					size: "sm",
					onClick: nu
				}, {
					default: p(() => [...c[46] ||= [o("Cancel", -1)]]),
					_: 1
				}), s(g, {
					type: "submit",
					form: "admin-user-form",
					variant: "solid",
					size: "sm",
					loading: cl.value
				}, {
					default: p(() => [o(d(O.value ? "Save" : "Create"), 1)]),
					_: 1
				}, 8, ["loading"])]),
				default: p(() => [a("form", {
					id: "admin-user-form",
					class: "admin-users__form",
					onSubmit: ae(ru, ["prevent"])
				}, [
					a("label", ar, [
						c[44] ||= a("span", { class: "admin-users__label" }, "Username", -1),
						m(a("input", {
							"onUpdate:modelValue": c[2] ||= (e) => k.value = e,
							type: "text",
							class: "admin-users__input",
							autocomplete: "off",
							"aria-invalid": N.value ? "true" : void 0
						}, null, 8, or), [[f, k.value]]),
						N.value ? (l(), i("span", sr, d(N.value), 1)) : r("", !0)
					]),
					a("label", cr, [
						c[45] ||= a("span", { class: "admin-users__label" }, "Email", -1),
						m(a("input", {
							"onUpdate:modelValue": c[3] ||= (e) => A.value = e,
							type: "text",
							inputmode: "email",
							class: "admin-users__input",
							autocomplete: "off",
							"aria-invalid": P.value ? "true" : void 0
						}, null, 8, lr), [[f, A.value]]),
						P.value ? (l(), i("span", ur, d(P.value), 1)) : r("", !0)
					]),
					a("label", dr, [
						a("span", ei, d(O.value ? "Password (leave blank to keep current)" : "Password"), 1),
						m(a("input", {
							"onUpdate:modelValue": c[4] ||= (e) => j.value = e,
							type: "password",
							class: "admin-users__input",
							autocomplete: "new-password",
							"data-lpignore": "true",
							"data-1p-ignore": "",
							"data-bwignore": "",
							"data-form-type": "other",
							placeholder: O.value ? "(unchanged)" : void 0,
							"aria-invalid": F.value ? "true" : void 0
						}, null, 8, ti), [[f, j.value]]),
						F.value ? (l(), i("span", ni, d(F.value), 1)) : r("", !0)
					]),
					s(lt, {
						modelValue: M.value,
						"onUpdate:modelValue": c[5] ||= (e) => M.value = e,
						label: "Admin"
					}, null, 8, ["modelValue"])
				], 32)]),
				_: 1
			}, 8, ["modelValue", "title"]),
			s(_, {
				"model-value": I.value !== null,
				title: "Delete user",
				size: "sm",
				"onUpdate:modelValue": c[8] ||= (e) => I.value = null
			}, {
				footer: p(() => [s(g, {
					variant: "ghost",
					size: "sm",
					onClick: c[7] ||= (e) => I.value = null
				}, {
					default: p(() => [...c[49] ||= [o("Cancel", -1)]]),
					_: 1
				}), s(g, {
					variant: "danger",
					size: "sm",
					loading: iu.value,
					onClick: au
				}, {
					default: p(() => [...c[50] ||= [o("Delete", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: p(() => [a("p", null, [
					c[47] ||= o(" Delete user ", -1),
					a("strong", null, d(I.value?.username), 1),
					c[48] ||= o("? This cannot be undone. ", -1)
				])]),
				_: 1
			}, 8, ["model-value"]),
			s(_, {
				"model-value": T.value !== null,
				title: "Disable user",
				size: "sm",
				"onUpdate:modelValue": c[10] ||= (e) => T.value = null
			}, {
				footer: p(() => [s(g, {
					variant: "ghost",
					size: "sm",
					onClick: c[9] ||= (e) => T.value = null
				}, {
					default: p(() => [...c[53] ||= [o("Cancel", -1)]]),
					_: 1
				}), s(g, {
					variant: "solid",
					size: "sm",
					onClick: ol
				}, {
					default: p(() => [...c[54] ||= [o("Disable", -1)]]),
					_: 1
				})]),
				default: p(() => [a("p", null, [
					c[51] ||= o(" Disable ", -1),
					a("strong", null, d(T.value?.username), 1),
					c[52] ||= o("? They will be signed out and blocked from signing in until re-enabled. ", -1)
				])]),
				_: 1
			}, 8, ["model-value"]),
			s(_, {
				"model-value": E.value !== null,
				title: "Reject signup",
				size: "sm",
				"onUpdate:modelValue": c[12] ||= (e) => E.value = null
			}, {
				footer: p(() => [s(g, {
					variant: "ghost",
					size: "sm",
					onClick: c[11] ||= (e) => E.value = null
				}, {
					default: p(() => [...c[55] ||= [o("Cancel", -1)]]),
					_: 1
				}), s(g, {
					variant: "solid",
					size: "sm",
					onClick: sl
				}, {
					default: p(() => [...c[56] ||= [o("Reject", -1)]]),
					_: 1
				})]),
				default: p(() => [a("p", null, d(re(rc)("admin.rejectSignupConfirm", { name: E.value?.username ?? "" })) + " This removes the pending account. ", 1)]),
				_: 1
			}, 8, ["model-value"]),
			s(_, {
				"model-value": L.value !== null,
				title: L.value ? `Reset password — ${L.value.username}` : "Reset password",
				"onUpdate:modelValue": cu
			}, {
				footer: p(() => [s(g, {
					variant: "solid",
					size: "sm",
					onClick: cu
				}, {
					default: p(() => [...c[61] ||= [o("Close", -1)]]),
					_: 1
				})]),
				default: p(() => [R.value ? (l(), i("div", ri, [a("p", null, d(R.value.message), 1), a("label", ii, [c[58] ||= a("span", { class: "admin-users__label" }, "New password", -1), a("div", ai, [a("input", {
					value: R.value.new_password,
					type: "text",
					class: "admin-users__input",
					readonly: "",
					"aria-readonly": "true"
				}, null, 8, oi), s(g, {
					variant: "outline",
					size: "sm",
					onClick: lu
				}, {
					default: p(() => [...c[57] ||= [o("Copy", -1)]]),
					_: 1
				})])])])) : (l(), i("p", si, [
					c[59] ||= o(" Resetting password for ", -1),
					a("strong", null, d(L.value?.username), 1),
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
						onClick: ad
					}, {
						default: p(() => [o(" Add profile" + d(td.value ? " (max 5)" : ""), 1)]),
						_: 1
					}, 8, ["disabled"])]),
					B.value.length === 0 ? (l(), n(dt, {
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
					])], -1), a("tbody", null, [(l(!0), i(e, null, ne(B.value, (e) => (l(), i("tr", { key: e.id }, [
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
									H.value = e, U.value = e.name, W.value = le(e) ?? "G", G.value = null, rd.value = !0;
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
									ld.value = e, q.value = "", J.value = null;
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
								onClick: (t) => tf(e)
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
								onClick: (t) => K.value = e
							}, {
								default: p(() => [...c[66] ||= [o(" Delete ", -1)]]),
								_: 1
							}, 8, ["aria-label", "onClick"])
						])])
					]))), 128))])])])),
					rd.value ? (l(), i("div", ta, [a("h3", na, d(H.value ? "Edit profile" : "Add profile"), 1), a("form", {
						class: "admin-users__form",
						onSubmit: ae(sd, ["prevent"])
					}, [
						a("label", ra, [
							c[68] ||= a("span", { class: "admin-users__label" }, "Name", -1),
							m(a("input", {
								"onUpdate:modelValue": c[13] ||= (e) => U.value = e,
								type: "text",
								class: "admin-users__input",
								autocomplete: "off",
								"aria-invalid": G.value ? "true" : void 0
							}, null, 8, ia), [[f, U.value]]),
							G.value ? (l(), i("span", aa, d(G.value), 1)) : r("", !0)
						]),
						a("label", oa, [c[69] ||= a("span", { class: "admin-users__label" }, "Rating", -1), s(ct, {
							"model-value": W.value,
							options: sc.value,
							label: "Rating",
							"onUpdate:modelValue": c[14] ||= (e) => W.value = String(e)
						}, null, 8, ["model-value", "options"])]),
						a("div", sa, [s(g, {
							variant: "ghost",
							size: "sm",
							onClick: od
						}, {
							default: p(() => [...c[70] ||= [o("Cancel", -1)]]),
							_: 1
						}), s(g, {
							type: "submit",
							variant: "solid",
							size: "sm",
							loading: id.value
						}, {
							default: p(() => [o(d(H.value ? "Save" : "Create"), 1)]),
							_: 1
						}, 8, ["loading"])])
					], 32)])) : r("", !0),
					K.value ? (l(), i("div", ca, [a("p", null, [
						c[71] ||= o(" Delete profile ", -1),
						a("strong", null, d(K.value.name), 1),
						c[72] ||= o("? This cannot be undone. ", -1)
					]), a("div", la, [s(g, {
						variant: "ghost",
						size: "sm",
						onClick: c[15] ||= (e) => K.value = null
					}, {
						default: p(() => [...c[73] ||= [o("Cancel", -1)]]),
						_: 1
					}), s(g, {
						variant: "danger",
						size: "sm",
						onClick: cd
					}, {
						default: p(() => [...c[74] ||= [o("Delete", -1)]]),
						_: 1
					})])])) : r("", !0),
					ld.value ? (l(), i("div", ua, [a("h3", da, "Set PIN — " + d(ld.value.name), 1), a("form", {
						class: "admin-users__form",
						onSubmit: ae(ef, ["prevent"])
					}, [a("label", eo, [
						c[75] ||= a("span", { class: "admin-users__label" }, "PIN (4 or 6 digits)", -1),
						m(a("input", {
							"onUpdate:modelValue": c[16] ||= (e) => q.value = e,
							type: "password",
							class: "admin-users__input",
							inputmode: "numeric",
							autocomplete: "new-password",
							"data-lpignore": "true",
							"data-1p-ignore": "",
							"data-bwignore": "",
							"data-form-type": "other",
							placeholder: "1234 or 123456",
							"aria-invalid": J.value ? "true" : void 0
						}, null, 8, to), [[f, q.value]]),
						J.value ? (l(), i("span", no, d(J.value), 1)) : r("", !0)
					]), a("div", ro, [s(g, {
						variant: "ghost",
						size: "sm",
						onClick: dd
					}, {
						default: p(() => [...c[76] ||= [o("Cancel", -1)]]),
						_: 1
					}), s(g, {
						type: "submit",
						variant: "solid",
						size: "sm",
						loading: ud.value
					}, {
						default: p(() => [...c[77] ||= [o("Set PIN", -1)]]),
						_: 1
					}, 8, ["loading"])])], 32)])) : r("", !0)
				], 64))]),
				_: 1
			}, 8, ["modelValue", "title"]),
			s(_, {
				modelValue: ep.value,
				"onUpdate:modelValue": c[22] ||= (e) => ep.value = e,
				title: df.value
			}, {
				footer: p(() => [s(g, {
					variant: "ghost",
					size: "sm",
					onClick: ap
				}, {
					default: p(() => [...c[90] ||= [o("Cancel", -1)]]),
					_: 1
				}), s(g, {
					type: "submit",
					form: "admin-relay-form",
					variant: "solid",
					size: "sm",
					loading: af.value,
					disabled: !X.value
				}, {
					default: p(() => [...c[91] ||= [o(" Save ", -1)]]),
					_: 1
				}, 8, ["loading", "disabled"])]),
				default: p(() => [rf.value ? (l(), i("div", io, [s(ut, {
					variant: "text",
					lines: 4
				})])) : X.value ? (l(), i("form", {
					key: 1,
					id: "admin-relay-form",
					class: "admin-users__relay",
					onSubmit: ae(op, ["prevent"])
				}, [a("div", ao, [
					c[79] ||= a("h3", { class: "admin-users__subform-title" }, "Bandwidth throttle", -1),
					c[80] ||= a("p", { class: "admin-users__relay-note" }, [
						o(" A hard cap on the relay stream rate (not a monthly total). The default is 3 Mbps; "),
						a("strong", null, "Unlimited"),
						o(" turns the throttle off for this user. ")
					], -1),
					a("label", oo, [c[78] ||= a("span", { class: "admin-users__label" }, "Throttle", -1), s(ct, {
						"model-value": of.value,
						options: nf.value,
						label: "Throttle",
						"onUpdate:modelValue": c[18] ||= (e) => of.value = Number(e)
					}, null, 8, ["model-value", "options"])])
				]), a("div", so, [
					c[89] ||= a("h3", { class: "admin-users__subform-title" }, "Monthly quota", -1),
					a("p", co, [
						c[81] ||= o(" Per-calendar-month byte caps and a concurrent-stream cap. Enter ", -1),
						c[82] ||= a("strong", null, "0", -1),
						c[83] ||= o(" for unlimited. Used this period: ", -1),
						a("strong", null, d(rp(X.value.bytes_in)), 1),
						c[84] ||= o(" down / ", -1),
						a("strong", null, d(rp(X.value.bytes_out)), 1),
						c[85] ||= o(" up. ", -1)
					]),
					a("label", lo, [
						c[86] ||= a("span", { class: "admin-users__label" }, "Download cap (GiB, 0 = unlimited)", -1),
						m(a("input", {
							"onUpdate:modelValue": c[19] ||= (e) => Z.value = e,
							type: "number",
							min: "0",
							step: "0.1",
							class: "admin-users__input",
							inputmode: "decimal",
							"aria-invalid": sf.value ? "true" : void 0
						}, null, 8, uo), [[f, Z.value]]),
						sf.value ? (l(), i("span", es, d(sf.value), 1)) : r("", !0)
					]),
					a("label", ts, [
						c[87] ||= a("span", { class: "admin-users__label" }, "Upload cap (GiB, 0 = unlimited)", -1),
						m(a("input", {
							"onUpdate:modelValue": c[20] ||= (e) => Q.value = e,
							type: "number",
							min: "0",
							step: "0.1",
							class: "admin-users__input",
							inputmode: "decimal",
							"aria-invalid": cf.value ? "true" : void 0
						}, null, 8, ns), [[f, Q.value]]),
						cf.value ? (l(), i("span", rs, d(cf.value), 1)) : r("", !0)
					]),
					a("label", is, [
						c[88] ||= a("span", { class: "admin-users__label" }, "Max concurrent streams (0 = unlimited)", -1),
						m(a("input", {
							"onUpdate:modelValue": c[21] ||= (e) => $.value = e,
							type: "number",
							min: "0",
							max: "1000",
							step: "1",
							class: "admin-users__input",
							inputmode: "numeric",
							"aria-invalid": lf.value ? "true" : void 0
						}, null, 8, as), [[f, $.value]]),
						lf.value ? (l(), i("span", os, d(lf.value), 1)) : r("", !0)
					])
				])], 32)) : r("", !0)]),
				_: 1
			}, 8, ["modelValue", "title"])
		]));
	}
}), [["__scopeId", "data-v-5cab7522"]]);
export { tc as default };

//# sourceMappingURL=UsersPage-BpJD5O6y.js.map