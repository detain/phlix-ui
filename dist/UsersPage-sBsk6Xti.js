import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as ee, onMounted as te, openBlock as l, ref as u, renderList as ne, toDisplayString as d, unref as re, vModelText as f, watch as ie, withCtx as p, withDirectives as m, withModifiers as ae } from "vue";
import { useRouter as oe } from "vue-router";
import { t as se } from "./client-BcECtrP-.js";
import { d as ce, h as le, n as ue, p as de, s as et, t as tt } from "./users-nPjgSxKb.js";
import { t as nt } from "./useToastStore-C-q9iRWV.js";
import { r as h } from "./wireErrors-DUOMCmX8.js";
import { t as rt } from "./Badge-C7GqPYGo.js";
import { t as it } from "./PageHint-CjVXuhQ7.js";
import { t as at } from "./helpLinks-CN9XVFOD.js";
import { t as g } from "./Button-BPdIqb1d.js";
import { t as _ } from "./Modal-OX_eRDpc.js";
import { t as ot } from "./Select-DVeoh14h.js";
import { t as st } from "./Switch-DVaqt9p5.js";
import { t as ct } from "./Skeleton-DcwNpP2V.js";
import { t as lt } from "./EmptyState-0x_3GxOz.js";
import { f as ut } from "./messages-DNOvS52D.js";
// src/pages/admin/UsersPage.vue?vue&type=script&setup=true&lang.ts
var dt = {
	class: "admin-users",
	"aria-labelledby": "users-heading"
}, en = { class: "admin-users__head" }, tn = {
	key: 0,
	class: "admin-users__skel"
}, nn = {
	key: 0,
	class: "admin-users__pending",
	"aria-labelledby": "pending-heading"
}, rn = {
	id: "pending-heading",
	class: "admin-users__pending-title"
}, an = { class: "admin__table-wrap" }, on = {
	class: "admin-users__table",
	"aria-label": "Pending users"
}, sn = { class: "admin-users__date" }, cn = { class: "admin-users__actions" }, ln = { class: "admin__table-wrap" }, un = {
	class: "admin-users__table",
	"aria-label": "Users"
}, dn = { class: "admin-users__date" }, er = { class: "admin-users__actions" }, tr = {
	key: 1,
	class: "admin-users__pagination",
	"aria-label": "Users pages"
}, nr = {
	class: "admin-users__page-info",
	"aria-live": "polite"
}, rr = { class: "admin-users__field" }, ir = ["aria-invalid"], ar = {
	key: 0,
	class: "admin-users__field-error",
	role: "alert"
}, or = { class: "admin-users__field" }, sr = ["aria-invalid"], cr = {
	key: 0,
	class: "admin-users__field-error",
	role: "alert"
}, lr = { class: "admin-users__field" }, ur = { class: "admin-users__label" }, dr = ["placeholder", "aria-invalid"], ei = {
	key: 0,
	class: "admin-users__field-error",
	role: "alert"
}, ti = { key: 0 }, ni = { class: "admin-users__field" }, ri = { class: "admin-users__password-row" }, ii = ["value"], ai = {
	key: 1,
	role: "status",
	"aria-live": "polite"
}, oi = {
	key: 0,
	class: "admin-users__skel"
}, si = { class: "admin-users__profiles-toolbar" }, ci = {
	key: 1,
	class: "admin__table-wrap"
}, li = {
	class: "admin-users__table",
	"aria-label": "Profiles"
}, ui = { class: "admin-users__actions" }, di = {
	key: 2,
	class: "admin-users__subform"
}, ea = { class: "admin-users__subform-title" }, ta = { class: "admin-users__field" }, na = ["aria-invalid"], ra = {
	key: 0,
	class: "admin-users__field-error",
	role: "alert"
}, ia = { class: "admin-users__field" }, aa = { class: "admin-users__subform-actions" }, oa = {
	key: 3,
	class: "admin-users__subform"
}, sa = { class: "admin-users__subform-actions" }, ca = {
	key: 4,
	class: "admin-users__subform"
}, la = { class: "admin-users__subform-title" }, ua = { class: "admin-users__field" }, da = ["aria-invalid"], eo = {
	key: 0,
	class: "admin-users__field-error",
	role: "alert"
}, to = { class: "admin-users__subform-actions" }, no = {
	key: 0,
	class: "admin-users__skel"
}, ro = { class: "admin-users__relay-section" }, io = { class: "admin-users__field" }, ao = { class: "admin-users__relay-section" }, oo = { class: "admin-users__relay-note" }, so = { class: "admin-users__field" }, co = ["aria-invalid"], lo = {
	key: 0,
	class: "admin-users__field-error",
	role: "alert"
}, uo = { class: "admin-users__field" }, es = ["aria-invalid"], ts = {
	key: 0,
	class: "admin-users__field-error",
	role: "alert"
}, ns = { class: "admin-users__field" }, rs = ["aria-invalid"], is = {
	key: 0,
	class: "admin-users__field-error",
	role: "alert"
}, as = 5, os = "Couldn’t load users", ss = 50, cs = 1024 ** 3, ls = 0x4000000000000, us = 1e3, ds = /*#__PURE__*/ ut(/* @__PURE__ */ c({
	__name: "UsersPage",
	props: { client: {} },
	setup(c) {
		let ut = c, ds = ee("apiBase", ""), ec = t(() => typeof ds == "string" ? ds : ds?.value ?? ""), v = new tt(ut.client ?? new se({ baseUrl: ec.value })), y = nt(), b = ee("phlixConfig", null), tc = t(() => b?.app === "hub"), nc = oe(), rc = t(() => b?.routerBase ?? "/app"), ic = t(() => et.map((e) => ({
			value: e.value,
			label: e.label
		}))), ac = u([]), oc = u(!0), x = u(null), S = u(1), C = u(1), sc = u([]);
		async function cc(e) {
			oc.value = !0, x.value = null;
			try {
				let t = Math.max(0, (e - 1) * ss), [n, r] = await Promise.all([v.listPage({
					limit: ss,
					offset: t
				}), v.list({ status: "pending" })]);
				ac.value = n.users, sc.value = r;
				let i = n.pagination.limit > 0 ? n.pagination.limit : ss;
				S.value = e, C.value = Math.max(1, Math.ceil(n.pagination.total / i)), n.users.length === 0 && e > C.value && await cc(C.value);
			} catch (e) {
				x.value = h(e, os, b?.locale), y.error(x.value);
			} finally {
				oc.value = !1;
			}
		}
		async function w() {
			await cc(S.value);
		}
		function lc(e) {
			e < 1 || e > C.value || e === S.value || cc(e);
		}
		function T(e) {
			return e.status ?? "active";
		}
		let uc = {
			pending: "Pending",
			active: "Active",
			disabled: "Disabled"
		}, dc = {
			pending: "warning",
			active: "success",
			disabled: "neutral"
		};
		async function el(e) {
			try {
				await v.approve(e.id), y.success(`${e.username} approved.`), await w();
			} catch (e) {
				y.error(h(e, "Couldn’t approve user.", b?.locale));
			}
		}
		let E = u(null);
		async function tl() {
			let e = E.value;
			if (e) try {
				await v.disable(e.id), y.success(`${e.username} disabled.`), E.value = null, await w();
			} catch (e) {
				y.error(h(e, "Couldn’t disable user.", b?.locale)), E.value = null;
			}
		}
		let D = u(null);
		async function nl() {
			let e = D.value;
			if (e) try {
				await v.reject(e.id), y.success(`${e.username}'s signup rejected.`), D.value = null, await w();
			} catch (e) {
				y.error(h(e, "Couldn’t reject user.", b?.locale)), D.value = null;
			}
		}
		let rl = u(!1), O = u(null), k = u(""), A = u(""), j = u(""), M = u(!1), il = u(!1), N = u(null), P = u(null), F = u(null), al = /^[^\s@]+@[^\s@]+$/;
		function ol() {
			N.value = null, P.value = null, F.value = null;
		}
		ie(k, () => {
			N.value = null;
		}), ie(A, () => {
			P.value = null;
		}), ie(j, () => {
			F.value = null;
		});
		function sl() {
			ol();
			let e = O.value, t = !0;
			return k.value.trim() || (N.value = "Username is required.", t = !1), A.value.trim() ? al.test(A.value.trim()) || (P.value = "Enter a valid email address.", t = !1) : (P.value = "Email is required.", t = !1), e || (j.value ? j.value.length < 8 && (F.value = "Password must be at least 8 characters.", t = !1) : (F.value = "Password is required for new users.", t = !1)), t;
		}
		let cl = t(() => O.value ? `Edit user — ${O.value.username}` : "Add user");
		function ll() {
			O.value = null, k.value = "", A.value = "", j.value = "", M.value = !1, ol(), rl.value = !0;
		}
		function ul() {
			rl.value = !1, O.value = null, ol();
		}
		async function dl() {
			if (!sl()) {
				y.error("Fix the highlighted values before saving.");
				return;
			}
			let e = O.value;
			il.value = !0;
			try {
				if (e) {
					let t = {
						username: k.value,
						email: A.value
					};
					if (j.value && (t.password = j.value), await v.update(e.id, t), e.is_admin !== M.value) try {
						await v.setAdmin(e.id, M.value);
					} catch (e) {
						y.error(h(e, "Profile saved, but the admin flag change failed.", b?.locale)), ul(), await w();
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
				ul(), await w();
			} catch (e) {
				y.error(h(e, "Couldn’t save user.", b?.locale));
			} finally {
				il.value = !1;
			}
		}
		let I = u(null), eu = u(!1);
		async function tu() {
			let e = I.value;
			if (e && !eu.value) {
				eu.value = !0;
				try {
					await v.remove(e.id), y.success("User deleted."), I.value = null, await w();
				} catch (e) {
					y.error(h(e, "Couldn’t delete user.", b?.locale)), I.value = null;
				} finally {
					eu.value = !1;
				}
			}
		}
		async function nu(e, t) {
			try {
				await v.setAdmin(e.id, t), y.success(t ? "User promoted to admin." : "Admin status removed."), await w();
			} catch (e) {
				y.error(h(e, "Couldn’t update admin status.", b?.locale));
			}
		}
		let L = u(null), R = u(null);
		async function ru(e) {
			L.value = e, R.value = null;
			try {
				R.value = await v.resetPassword(e.id);
			} catch (e) {
				y.error(h(e, "Couldn’t reset password.", b?.locale)), L.value = null;
			}
		}
		function iu() {
			L.value = null, R.value = null;
		}
		async function au() {
			let e = R.value;
			if (e) try {
				await navigator.clipboard.writeText(e.new_password), y.success("Password copied to clipboard.");
			} catch {
				y.error("Couldn’t copy to clipboard.");
			}
		}
		let z = u(null), ou = u([]), su = u(!1), cu = t(() => z.value ? `Profiles — ${z.value.username}` : "Profiles"), lu = t({
			get: () => z.value !== null,
			set: (e) => {
				e || (z.value = null, ou.value = [], id(), W.value = null, cd());
			}
		}), uu = t(() => ou.value.length >= as);
		async function du(e) {
			su.value = !0;
			try {
				ou.value = await v.listProfiles(e);
			} catch (e) {
				y.error(h(e, "Couldn’t load profiles.", b?.locale));
			} finally {
				su.value = !1;
			}
		}
		async function ed(e) {
			z.value = e, await du(e.id);
		}
		let td = u(!1), B = u(null), V = u(""), H = u("G"), nd = u(!1), U = u(null);
		function rd() {
			B.value = null, V.value = "", H.value = "G", U.value = null, td.value = !0;
		}
		function id() {
			td.value = !1, B.value = null, V.value = "", H.value = "G", U.value = null;
		}
		async function ad() {
			let e = z.value;
			if (e) {
				if (U.value = null, !V.value.trim()) U.value = "Profile name is required.", y.error("Fix the highlighted values before saving.");
				else {
					nd.value = !0;
					try {
						if (B.value) {
							let e = {
								name: V.value,
								rating: H.value
							};
							await v.updateProfile(B.value.id, e), y.success("Profile updated.");
						} else {
							if (uu.value) {
								y.error("A maximum of 5 profiles is allowed.");
								return;
							}
							let t = {
								name: V.value,
								rating: H.value
							};
							await v.createProfile(e.id, t), y.success("Profile created.");
						}
						id(), await du(e.id);
					} catch (e) {
						y.error(h(e, "Couldn’t save profile.", b?.locale));
					} finally {
						nd.value = !1;
					}
				}
			}
		}
		let W = u(null);
		async function od() {
			let e = z.value, t = W.value;
			if (e && t) try {
				await v.removeProfile(t.id), y.success("Profile deleted."), W.value = null, await du(e.id);
			} catch (e) {
				y.error(h(e, "Couldn’t delete profile.", b?.locale)), W.value = null;
			}
		}
		let G = u(null), K = u(""), sd = u(!1), q = u(null);
		function cd() {
			G.value = null, K.value = "", q.value = null;
		}
		async function ld() {
			let e = z.value, t = G.value;
			if (e && t) {
				if (q.value = null, !/^\d{4}$/.test(K.value) && !/^\d{6}$/.test(K.value)) q.value = "PIN must be 4 or 6 digits.", y.error("Fix the highlighted values before saving.");
				else {
					sd.value = !0;
					try {
						await v.setPin(t.id, K.value), y.success("PIN set."), cd(), await du(e.id);
					} catch (e) {
						y.error(h(e, "Couldn’t set PIN.", b?.locale));
					} finally {
						sd.value = !1;
					}
				}
			}
		}
		async function ud(e) {
			let t = z.value;
			if (t) try {
				await v.clearPin(e.id), y.success("PIN cleared."), await du(t.id);
			} catch (e) {
				y.error(h(e, "Couldn’t clear PIN.", b?.locale));
			}
		}
		let dd = t(() => ce.map((e) => ({
			value: e.value,
			label: e.label
		}))), J = u(null), ef = u(!1), tf = u(!1), Y = u(null), nf = u(ue), X = u("0"), Z = u("0"), Q = u("0"), rf = u(null), af = u(null), $ = u(null), of = u({
			quotaInGiB: "0",
			quotaOutGiB: "0",
			maxStreams: "0"
		}), sf = t(() => J.value ? `Relay limits — ${J.value.username}` : "Relay limits"), cf = t({
			get: () => J.value !== null,
			set: (e) => {
				e || tp();
			}
		});
		function lf(e) {
			return e ? String(Number((e / cs).toFixed(6))) : "0";
		}
		function uf(e) {
			let t = typeof e == "number" ? e : Number(e);
			if (!Number.isFinite(t) || t < 0) return null;
			let n = Math.round(t * cs);
			return n > ls ? null : n;
		}
		function df(e) {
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
		async function ep(e) {
			J.value = e, Y.value = null, rf.value = null, af.value = null, $.value = null, ef.value = !0;
			try {
				let t = await v.getBandwidth(e.id);
				Y.value = t, nf.value = t.throttle_bps, X.value = lf(t.quota_bytes_in), Z.value = lf(t.quota_bytes_out), Q.value = String(t.max_concurrent_streams), of.value = {
					quotaInGiB: String(X.value),
					quotaOutGiB: String(Z.value),
					maxStreams: String(Q.value)
				};
			} catch (e) {
				y.error(h(e, "Couldn’t load relay limits.", b?.locale)), J.value = null;
			} finally {
				ef.value = !1;
			}
		}
		function tp() {
			J.value = null, Y.value = null;
		}
		async function np() {
			let e = J.value, t = Y.value;
			if (!e || !t) return;
			let n = uf(X.value), r = uf(Z.value), i = function(e) {
				let t = typeof e == "number" ? e : Number(e);
				return !Number.isInteger(t) || t < 0 || t > us ? null : t;
			}(Q.value);
			if (rf.value = n === null ? "Non-negative GiB, ≤ 1 PiB (0 = unlimited)." : null, af.value = r === null ? "Non-negative GiB, ≤ 1 PiB (0 = unlimited)." : null, $.value = i === null ? "A whole number 0–1000 (0 = unlimited)." : null, n === null || r === null || i === null) {
				y.error("Fix the highlighted values before saving.");
				return;
			}
			let a = of.value, o = nf.value !== t.throttle_bps, s = String(X.value) !== a.quotaInGiB || String(Z.value) !== a.quotaOutGiB || String(Q.value) !== a.maxStreams;
			if (!o && !s) y.error("No changes to save.");
			else {
				tf.value = !0;
				try {
					if (o && await v.setThrottle(e.id, nf.value), s) {
						let t = {
							quota_bytes_in: n,
							quota_bytes_out: r,
							max_concurrent_streams: i
						};
						await v.setQuota(e.id, t);
					}
					y.success("Relay limits saved."), tp();
				} catch (e) {
					y.error(h(e, "Couldn’t save relay limits.", b?.locale));
				} finally {
					tf.value = !1;
				}
			}
		}
		return te(w), (t, c) => (l(), i("section", dt, [
			a("header", en, [c[24] ||= a("h1", {
				id: "users-heading",
				class: "admin-users__title"
			}, "Users", -1), s(g, {
				variant: "solid",
				size: "sm",
				"left-icon": "plus",
				onClick: ll
			}, {
				default: p(() => [...c[23] ||= [o("Add user", -1)]]),
				_: 1
			})]),
			s(it, {
				links: re(at).users.links,
				details: re(at).users.details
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
			oc.value ? (l(), i("div", tn, [s(ct, {
				variant: "text",
				lines: 6
			})])) : x.value ? (l(), n(lt, {
				key: 1,
				icon: "alert",
				title: os,
				description: x.value && x.value !== os ? x.value : void 0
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
			}, 8, ["description"])) : ac.value.length === 0 ? (l(), n(lt, {
				key: 2,
				icon: "user",
				title: "No users yet"
			}, {
				actions: p(() => [s(g, {
					variant: "solid",
					size: "sm",
					"left-icon": "plus",
					onClick: ll
				}, {
					default: p(() => [...c[27] ||= [o("Add user", -1)]]),
					_: 1
				})]),
				_: 1
			})) : (l(), i(e, { key: 3 }, [
				sc.value.length > 0 ? (l(), i("section", nn, [a("h2", rn, [c[28] ||= o(" Pending approval ", -1), s(rt, { tone: "warning" }, {
					default: p(() => [o(d(sc.value.length), 1)]),
					_: 1
				})]), a("div", an, [a("table", on, [c[31] ||= a("thead", null, [a("tr", null, [
					a("th", { scope: "col" }, "Username"),
					a("th", { scope: "col" }, "Email"),
					a("th", { scope: "col" }, "Requested"),
					a("th", {
						scope: "col",
						class: "admin-users__actions-col"
					}, "Actions")
				])], -1), a("tbody", null, [(l(!0), i(e, null, ne(sc.value, (e) => (l(), i("tr", { key: e.id }, [
					a("td", null, d(e.username), 1),
					a("td", null, d(e.email), 1),
					a("td", sn, d(e.created_at.slice(0, 10)), 1),
					a("td", null, [a("div", cn, [s(g, {
						variant: "solid",
						size: "sm",
						"aria-label": `Approve ${e.username}`,
						onClick: (t) => el(e)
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
				a("div", ln, [a("table", un, [c[41] ||= a("thead", null, [a("tr", null, [
					a("th", { scope: "col" }, "Username"),
					a("th", { scope: "col" }, "Email"),
					a("th", { scope: "col" }, "Role"),
					a("th", { scope: "col" }, "Status"),
					a("th", { scope: "col" }, "Created"),
					a("th", {
						scope: "col",
						class: "admin-users__actions-col"
					}, "Actions")
				])], -1), a("tbody", null, [(l(!0), i(e, null, ne(ac.value, (e) => (l(), i("tr", { key: e.id }, [
					a("td", null, d(e.username), 1),
					a("td", null, d(e.email), 1),
					a("td", null, [s(rt, { tone: e.is_admin ? "accent" : "neutral" }, {
						default: p(() => [o(d(e.is_admin ? "Admin" : "User"), 1)]),
						_: 2
					}, 1032, ["tone"])]),
					a("td", null, [s(rt, { tone: function(e) {
						return dc[T(e)];
					}(e) }, {
						default: p(() => [o(d(function(e) {
							return uc[T(e)];
						}(e)), 1)]),
						_: 2
					}, 1032, ["tone"])]),
					a("td", dn, d(e.created_at.slice(0, 10)), 1),
					a("td", null, [a("div", er, [
						T(e) === "pending" ? (l(), n(g, {
							key: 0,
							variant: "solid",
							size: "sm",
							"aria-label": `Approve ${e.username}`,
							onClick: (t) => el(e)
						}, {
							default: p(() => [...c[32] ||= [o(" Approve ", -1)]]),
							_: 1
						}, 8, ["aria-label", "onClick"])) : T(e) === "disabled" ? (l(), n(g, {
							key: 1,
							variant: "ghost",
							size: "sm",
							"aria-label": `Enable ${e.username}`,
							onClick: (t) => el(e)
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
								O.value = e, k.value = e.username, A.value = e.email, j.value = "", M.value = e.is_admin, ol(), rl.value = !0;
							}(e)
						}, {
							default: p(() => [...c[36] ||= [o(" Edit ", -1)]]),
							_: 1
						}, 8, ["aria-label", "onClick"]),
						s(g, {
							variant: "ghost",
							size: "sm",
							"aria-label": `${e.is_admin ? "Demote" : "Promote"} ${e.username}`,
							onClick: (t) => nu(e, !e.is_admin)
						}, {
							default: p(() => [o(d(e.is_admin ? "Demote" : "Set admin"), 1)]),
							_: 2
						}, 1032, ["aria-label", "onClick"]),
						s(g, {
							variant: "ghost",
							size: "sm",
							"aria-label": `Reset password for ${e.username}`,
							onClick: (t) => ru(e)
						}, {
							default: p(() => [...c[37] ||= [o(" Reset password ", -1)]]),
							_: 1
						}, 8, ["aria-label", "onClick"]),
						s(g, {
							variant: "ghost",
							size: "sm",
							"aria-label": `Manage profiles for ${e.username}`,
							onClick: (t) => ed(e)
						}, {
							default: p(() => [...c[38] ||= [o(" Profiles ", -1)]]),
							_: 1
						}, 8, ["aria-label", "onClick"]),
						tc.value ? (l(), n(g, {
							key: 4,
							variant: "ghost",
							size: "sm",
							"aria-label": `Relay limits for ${e.username}`,
							onClick: (t) => ep(e)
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
				C.value > 1 ? (l(), i("nav", tr, [
					s(g, {
						variant: "ghost",
						size: "sm",
						"left-icon": "chevron-left",
						disabled: S.value <= 1,
						onClick: c[0] ||= (e) => lc(S.value - 1)
					}, {
						default: p(() => [...c[42] ||= [o(" Previous ", -1)]]),
						_: 1
					}, 8, ["disabled"]),
					a("span", nr, " Page " + d(S.value) + " of " + d(C.value), 1),
					s(g, {
						variant: "ghost",
						size: "sm",
						"right-icon": "chevron-right",
						disabled: S.value >= C.value,
						onClick: c[1] ||= (e) => lc(S.value + 1)
					}, {
						default: p(() => [...c[43] ||= [o(" Next ", -1)]]),
						_: 1
					}, 8, ["disabled"])
				])) : r("", !0)
			], 64)),
			s(_, {
				modelValue: rl.value,
				"onUpdate:modelValue": c[6] ||= (e) => rl.value = e,
				title: cl.value,
				onClose: ul
			}, {
				footer: p(() => [s(g, {
					variant: "ghost",
					size: "sm",
					onClick: ul
				}, {
					default: p(() => [...c[46] ||= [o("Cancel", -1)]]),
					_: 1
				}), s(g, {
					type: "submit",
					form: "admin-user-form",
					variant: "solid",
					size: "sm",
					loading: il.value
				}, {
					default: p(() => [o(d(O.value ? "Save" : "Create"), 1)]),
					_: 1
				}, 8, ["loading"])]),
				default: p(() => [a("form", {
					id: "admin-user-form",
					class: "admin-users__form",
					onSubmit: ae(dl, ["prevent"])
				}, [
					a("label", rr, [
						c[44] ||= a("span", { class: "admin-users__label" }, "Username", -1),
						m(a("input", {
							"onUpdate:modelValue": c[2] ||= (e) => k.value = e,
							type: "text",
							class: "admin-users__input",
							autocomplete: "off",
							"aria-invalid": N.value ? "true" : void 0
						}, null, 8, ir), [[f, k.value]]),
						N.value ? (l(), i("span", ar, d(N.value), 1)) : r("", !0)
					]),
					a("label", or, [
						c[45] ||= a("span", { class: "admin-users__label" }, "Email", -1),
						m(a("input", {
							"onUpdate:modelValue": c[3] ||= (e) => A.value = e,
							type: "text",
							inputmode: "email",
							class: "admin-users__input",
							autocomplete: "off",
							"aria-invalid": P.value ? "true" : void 0
						}, null, 8, sr), [[f, A.value]]),
						P.value ? (l(), i("span", cr, d(P.value), 1)) : r("", !0)
					]),
					a("label", lr, [
						a("span", ur, d(O.value ? "Password (leave blank to keep current)" : "Password"), 1),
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
						}, null, 8, dr), [[f, j.value]]),
						F.value ? (l(), i("span", ei, d(F.value), 1)) : r("", !0)
					]),
					s(st, {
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
					loading: eu.value,
					onClick: tu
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
					onClick: tl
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
					default: p(() => [...c[57] ||= [o("Cancel", -1)]]),
					_: 1
				}), s(g, {
					variant: "solid",
					size: "sm",
					onClick: nl
				}, {
					default: p(() => [...c[58] ||= [o("Reject", -1)]]),
					_: 1
				})]),
				default: p(() => [a("p", null, [
					c[55] ||= o(" Reject ", -1),
					a("strong", null, d(D.value?.username), 1),
					c[56] ||= o("'s signup request? This removes the pending account. ", -1)
				])]),
				_: 1
			}, 8, ["model-value"]),
			s(_, {
				"model-value": L.value !== null,
				title: L.value ? `Reset password — ${L.value.username}` : "Reset password",
				"onUpdate:modelValue": iu
			}, {
				footer: p(() => [s(g, {
					variant: "solid",
					size: "sm",
					onClick: iu
				}, {
					default: p(() => [...c[63] ||= [o("Close", -1)]]),
					_: 1
				})]),
				default: p(() => [R.value ? (l(), i("div", ti, [a("p", null, d(R.value.message), 1), a("label", ni, [c[60] ||= a("span", { class: "admin-users__label" }, "New password", -1), a("div", ri, [a("input", {
					value: R.value.new_password,
					type: "text",
					class: "admin-users__input",
					readonly: "",
					"aria-readonly": "true"
				}, null, 8, ii), s(g, {
					variant: "outline",
					size: "sm",
					onClick: au
				}, {
					default: p(() => [...c[59] ||= [o("Copy", -1)]]),
					_: 1
				})])])])) : (l(), i("p", ai, [
					c[61] ||= o(" Resetting password for ", -1),
					a("strong", null, d(L.value?.username), 1),
					c[62] ||= o("… ", -1)
				]))]),
				_: 1
			}, 8, ["model-value", "title"]),
			s(_, {
				modelValue: lu.value,
				"onUpdate:modelValue": c[17] ||= (e) => lu.value = e,
				title: cu.value,
				size: "lg"
			}, {
				default: p(() => [su.value ? (l(), i("div", oi, [s(ct, {
					variant: "text",
					lines: 4
				})])) : (l(), i(e, { key: 1 }, [
					a("div", si, [s(g, {
						variant: "outline",
						size: "sm",
						"left-icon": "plus",
						disabled: uu.value,
						"aria-label": "Add profile",
						onClick: rd
					}, {
						default: p(() => [o(" Add profile" + d(uu.value ? " (max 5)" : ""), 1)]),
						_: 1
					}, 8, ["disabled"])]),
					ou.value.length === 0 ? (l(), n(lt, {
						key: 0,
						icon: "user",
						title: "No profiles yet"
					})) : (l(), i("div", ci, [a("table", li, [c[69] ||= a("thead", null, [a("tr", null, [
						a("th", { scope: "col" }, "Name"),
						a("th", { scope: "col" }, "Rating"),
						a("th", { scope: "col" }, "PIN"),
						a("th", {
							scope: "col",
							class: "admin-users__actions-col"
						}, "Actions")
					])], -1), a("tbody", null, [(l(!0), i(e, null, ne(ou.value, (e) => (l(), i("tr", { key: e.id }, [
						a("td", null, d(e.name), 1),
						a("td", null, [s(rt, { tone: "info" }, {
							default: p(() => [o(d(re(de)(e)), 1)]),
							_: 2
						}, 1024)]),
						a("td", null, [s(rt, { tone: e.pin_hash === null ? "neutral" : "success" }, {
							default: p(() => [o(d(e.pin_hash === null ? "No PIN" : "Has PIN"), 1)]),
							_: 2
						}, 1032, ["tone"])]),
						a("td", null, [a("div", ui, [
							s(g, {
								variant: "ghost",
								size: "sm",
								"aria-label": `Edit profile ${e.name}`,
								onClick: (t) => function(e) {
									B.value = e, V.value = e.name, H.value = le(e) ?? "G", U.value = null, td.value = !0;
								}(e)
							}, {
								default: p(() => [...c[64] ||= [o(" Edit ", -1)]]),
								_: 1
							}, 8, ["aria-label", "onClick"]),
							s(g, {
								variant: "ghost",
								size: "sm",
								"aria-label": `Set PIN for ${e.name}`,
								onClick: (t) => function(e) {
									G.value = e, K.value = "", q.value = null;
								}(e)
							}, {
								default: p(() => [...c[65] ||= [o(" Set PIN ", -1)]]),
								_: 1
							}, 8, ["aria-label", "onClick"]),
							e.pin_hash === null ? r("", !0) : (l(), n(g, {
								key: 0,
								variant: "ghost",
								size: "sm",
								"aria-label": `Clear PIN for ${e.name}`,
								onClick: (t) => ud(e)
							}, {
								default: p(() => [...c[66] ||= [o(" Clear PIN ", -1)]]),
								_: 1
							}, 8, ["aria-label", "onClick"])),
							s(g, {
								variant: "ghost",
								size: "sm",
								"data-testid": "users-parental",
								"aria-label": `Parental controls for ${e.name}`,
								onClick: (t) => function(e) {
									nc && nc.push(`${rc.value}/parental?profile=${e.id}`);
								}(e)
							}, {
								default: p(() => [...c[67] ||= [o(" Controls ", -1)]]),
								_: 1
							}, 8, ["aria-label", "onClick"]),
							s(g, {
								variant: "ghost",
								size: "sm",
								"aria-label": `Delete profile ${e.name}`,
								onClick: (t) => W.value = e
							}, {
								default: p(() => [...c[68] ||= [o(" Delete ", -1)]]),
								_: 1
							}, 8, ["aria-label", "onClick"])
						])])
					]))), 128))])])])),
					td.value ? (l(), i("div", di, [a("h3", ea, d(B.value ? "Edit profile" : "Add profile"), 1), a("form", {
						class: "admin-users__form",
						onSubmit: ae(ad, ["prevent"])
					}, [
						a("label", ta, [
							c[70] ||= a("span", { class: "admin-users__label" }, "Name", -1),
							m(a("input", {
								"onUpdate:modelValue": c[13] ||= (e) => V.value = e,
								type: "text",
								class: "admin-users__input",
								autocomplete: "off",
								"aria-invalid": U.value ? "true" : void 0
							}, null, 8, na), [[f, V.value]]),
							U.value ? (l(), i("span", ra, d(U.value), 1)) : r("", !0)
						]),
						a("label", ia, [c[71] ||= a("span", { class: "admin-users__label" }, "Rating", -1), s(ot, {
							"model-value": H.value,
							options: ic.value,
							label: "Rating",
							"onUpdate:modelValue": c[14] ||= (e) => H.value = String(e)
						}, null, 8, ["model-value", "options"])]),
						a("div", aa, [s(g, {
							variant: "ghost",
							size: "sm",
							onClick: id
						}, {
							default: p(() => [...c[72] ||= [o("Cancel", -1)]]),
							_: 1
						}), s(g, {
							type: "submit",
							variant: "solid",
							size: "sm",
							loading: nd.value
						}, {
							default: p(() => [o(d(B.value ? "Save" : "Create"), 1)]),
							_: 1
						}, 8, ["loading"])])
					], 32)])) : r("", !0),
					W.value ? (l(), i("div", oa, [a("p", null, [
						c[73] ||= o(" Delete profile ", -1),
						a("strong", null, d(W.value.name), 1),
						c[74] ||= o("? This cannot be undone. ", -1)
					]), a("div", sa, [s(g, {
						variant: "ghost",
						size: "sm",
						onClick: c[15] ||= (e) => W.value = null
					}, {
						default: p(() => [...c[75] ||= [o("Cancel", -1)]]),
						_: 1
					}), s(g, {
						variant: "danger",
						size: "sm",
						onClick: od
					}, {
						default: p(() => [...c[76] ||= [o("Delete", -1)]]),
						_: 1
					})])])) : r("", !0),
					G.value ? (l(), i("div", ca, [a("h3", la, "Set PIN — " + d(G.value.name), 1), a("form", {
						class: "admin-users__form",
						onSubmit: ae(ld, ["prevent"])
					}, [a("label", ua, [
						c[77] ||= a("span", { class: "admin-users__label" }, "PIN (4 or 6 digits)", -1),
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
						}, null, 8, da), [[f, K.value]]),
						q.value ? (l(), i("span", eo, d(q.value), 1)) : r("", !0)
					]), a("div", to, [s(g, {
						variant: "ghost",
						size: "sm",
						onClick: cd
					}, {
						default: p(() => [...c[78] ||= [o("Cancel", -1)]]),
						_: 1
					}), s(g, {
						type: "submit",
						variant: "solid",
						size: "sm",
						loading: sd.value
					}, {
						default: p(() => [...c[79] ||= [o("Set PIN", -1)]]),
						_: 1
					}, 8, ["loading"])])], 32)])) : r("", !0)
				], 64))]),
				_: 1
			}, 8, ["modelValue", "title"]),
			s(_, {
				modelValue: cf.value,
				"onUpdate:modelValue": c[22] ||= (e) => cf.value = e,
				title: sf.value
			}, {
				footer: p(() => [s(g, {
					variant: "ghost",
					size: "sm",
					onClick: tp
				}, {
					default: p(() => [...c[92] ||= [o("Cancel", -1)]]),
					_: 1
				}), s(g, {
					type: "submit",
					form: "admin-relay-form",
					variant: "solid",
					size: "sm",
					loading: tf.value,
					disabled: !Y.value
				}, {
					default: p(() => [...c[93] ||= [o(" Save ", -1)]]),
					_: 1
				}, 8, ["loading", "disabled"])]),
				default: p(() => [ef.value ? (l(), i("div", no, [s(ct, {
					variant: "text",
					lines: 4
				})])) : Y.value ? (l(), i("form", {
					key: 1,
					id: "admin-relay-form",
					class: "admin-users__relay",
					onSubmit: ae(np, ["prevent"])
				}, [a("div", ro, [
					c[81] ||= a("h3", { class: "admin-users__subform-title" }, "Bandwidth throttle", -1),
					c[82] ||= a("p", { class: "admin-users__relay-note" }, [
						o(" A hard cap on the relay stream rate (not a monthly total). The default is 3 Mbps; "),
						a("strong", null, "Unlimited"),
						o(" turns the throttle off for this user. ")
					], -1),
					a("label", io, [c[80] ||= a("span", { class: "admin-users__label" }, "Throttle", -1), s(ot, {
						"model-value": nf.value,
						options: dd.value,
						label: "Throttle",
						"onUpdate:modelValue": c[18] ||= (e) => nf.value = Number(e)
					}, null, 8, ["model-value", "options"])])
				]), a("div", ao, [
					c[91] ||= a("h3", { class: "admin-users__subform-title" }, "Monthly quota", -1),
					a("p", oo, [
						c[83] ||= o(" Per-calendar-month byte caps and a concurrent-stream cap. Enter ", -1),
						c[84] ||= a("strong", null, "0", -1),
						c[85] ||= o(" for unlimited. Used this period: ", -1),
						a("strong", null, d(df(Y.value.bytes_in)), 1),
						c[86] ||= o(" down / ", -1),
						a("strong", null, d(df(Y.value.bytes_out)), 1),
						c[87] ||= o(" up. ", -1)
					]),
					a("label", so, [
						c[88] ||= a("span", { class: "admin-users__label" }, "Download cap (GiB, 0 = unlimited)", -1),
						m(a("input", {
							"onUpdate:modelValue": c[19] ||= (e) => X.value = e,
							type: "number",
							min: "0",
							step: "0.1",
							class: "admin-users__input",
							inputmode: "decimal",
							"aria-invalid": rf.value ? "true" : void 0
						}, null, 8, co), [[f, X.value]]),
						rf.value ? (l(), i("span", lo, d(rf.value), 1)) : r("", !0)
					]),
					a("label", uo, [
						c[89] ||= a("span", { class: "admin-users__label" }, "Upload cap (GiB, 0 = unlimited)", -1),
						m(a("input", {
							"onUpdate:modelValue": c[20] ||= (e) => Z.value = e,
							type: "number",
							min: "0",
							step: "0.1",
							class: "admin-users__input",
							inputmode: "decimal",
							"aria-invalid": af.value ? "true" : void 0
						}, null, 8, es), [[f, Z.value]]),
						af.value ? (l(), i("span", ts, d(af.value), 1)) : r("", !0)
					]),
					a("label", ns, [
						c[90] ||= a("span", { class: "admin-users__label" }, "Max concurrent streams (0 = unlimited)", -1),
						m(a("input", {
							"onUpdate:modelValue": c[21] ||= (e) => Q.value = e,
							type: "number",
							min: "0",
							max: "1000",
							step: "1",
							class: "admin-users__input",
							inputmode: "numeric",
							"aria-invalid": $.value ? "true" : void 0
						}, null, 8, rs), [[f, Q.value]]),
						$.value ? (l(), i("span", is, d($.value), 1)) : r("", !0)
					])
				])], 32)) : r("", !0)]),
				_: 1
			}, 8, ["modelValue", "title"])
		]));
	}
}), [["__scopeId", "data-v-7e200c2c"]]);
export { ds as default };

//# sourceMappingURL=UsersPage-sBsk6Xti.js.map