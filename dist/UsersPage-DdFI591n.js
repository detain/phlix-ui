import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as ee, onMounted as te, openBlock as l, ref as u, renderList as ne, toDisplayString as d, unref as re, vModelText as f, watch as ie, withCtx as p, withDirectives as m, withModifiers as ae } from "vue";
import { useRouter as oe } from "vue-router";
import { t as se } from "./client-CLFnaJ8r.js";
import { d as ce, h as le, n as ue, p as de, s as et, t as tt } from "./users-B9Vv9E3O.js";
import { t as nt } from "./useToastStore-C-q9iRWV.js";
import { n as rt } from "./useMessages-QXLYhyF5.js";
import { r as h } from "./wireErrors-CSnvt3ac.js";
import { t as it } from "./Badge-BYhCQhTs.js";
import { t as at } from "./PageHint-BeBbZDK6.js";
import { t as ot } from "./helpLinks-CN9XVFOD.js";
import { t as g } from "./Button-CT9-m_Qs.js";
import { t as _ } from "./Modal-CuQwcuT5.js";
import { t as st } from "./Select-CiAMMC8t.js";
import { t as ct } from "./Switch-HfgULg35.js";
import { t as lt } from "./Skeleton-qPrcvaO_.js";
import { t as ut } from "./EmptyState-CRaoFq3q.js";
import { f as dt } from "./messages-DWWyXumD.js";
// src/pages/admin/UsersPage.vue?vue&type=script&setup=true&lang.ts
var en = {
	class: "admin-users",
	"aria-labelledby": "users-heading"
}, tn = { class: "admin-users__head" }, nn = {
	key: 0,
	class: "admin-users__skel"
}, rn = {
	key: 0,
	class: "admin-users__pending",
	"aria-labelledby": "pending-heading"
}, an = {
	id: "pending-heading",
	class: "admin-users__pending-title"
}, on = { class: "admin__table-wrap" }, sn = {
	class: "admin-users__table",
	"aria-label": "Pending users"
}, cn = { class: "admin-users__date" }, ln = { class: "admin-users__actions" }, un = { class: "admin__table-wrap" }, dn = {
	class: "admin-users__table",
	"aria-label": "Users"
}, er = { class: "admin-users__date" }, tr = { class: "admin-users__actions" }, nr = {
	key: 1,
	class: "admin-users__pagination",
	"aria-label": "Users pages"
}, rr = {
	class: "admin-users__page-info",
	"aria-live": "polite"
}, ir = { class: "admin-users__field" }, ar = ["aria-invalid"], or = {
	key: 0,
	class: "admin-users__field-error",
	role: "alert"
}, sr = { class: "admin-users__field" }, cr = ["aria-invalid"], lr = {
	key: 0,
	class: "admin-users__field-error",
	role: "alert"
}, ur = { class: "admin-users__field" }, dr = { class: "admin-users__label" }, ei = ["placeholder", "aria-invalid"], ti = {
	key: 0,
	class: "admin-users__field-error",
	role: "alert"
}, ni = { key: 0 }, ri = { class: "admin-users__field" }, ii = { class: "admin-users__password-row" }, ai = ["value"], oi = {
	key: 1,
	role: "status",
	"aria-live": "polite"
}, si = {
	key: 0,
	class: "admin-users__skel"
}, ci = { class: "admin-users__profiles-toolbar" }, li = {
	key: 1,
	class: "admin__table-wrap"
}, ui = {
	class: "admin-users__table",
	"aria-label": "Profiles"
}, di = { class: "admin-users__actions" }, ea = {
	key: 2,
	class: "admin-users__subform"
}, ta = { class: "admin-users__subform-title" }, na = { class: "admin-users__field" }, ra = ["aria-invalid"], ia = {
	key: 0,
	class: "admin-users__field-error",
	role: "alert"
}, aa = { class: "admin-users__field" }, oa = { class: "admin-users__subform-actions" }, sa = {
	key: 3,
	class: "admin-users__subform"
}, ca = { class: "admin-users__subform-actions" }, la = {
	key: 4,
	class: "admin-users__subform"
}, ua = { class: "admin-users__subform-title" }, da = { class: "admin-users__field" }, eo = ["aria-invalid"], to = {
	key: 0,
	class: "admin-users__field-error",
	role: "alert"
}, no = { class: "admin-users__subform-actions" }, ro = {
	key: 0,
	class: "admin-users__skel"
}, io = { class: "admin-users__relay-section" }, ao = { class: "admin-users__field" }, oo = { class: "admin-users__relay-section" }, so = { class: "admin-users__relay-note" }, co = { class: "admin-users__field" }, lo = ["aria-invalid"], uo = {
	key: 0,
	class: "admin-users__field-error",
	role: "alert"
}, es = { class: "admin-users__field" }, ts = ["aria-invalid"], ns = {
	key: 0,
	class: "admin-users__field-error",
	role: "alert"
}, rs = { class: "admin-users__field" }, is = ["aria-invalid"], as = {
	key: 0,
	class: "admin-users__field-error",
	role: "alert"
}, os = 5, ss = "Couldn’t load users", cs = 50, ls = 1024 ** 3, us = 0x4000000000000, ds = 1e3, ec = /*#__PURE__*/ dt(/* @__PURE__ */ c({
	__name: "UsersPage",
	props: { client: {} },
	setup(c) {
		let dt = c, ec = ee("apiBase", ""), tc = t(() => typeof ec == "string" ? ec : ec?.value ?? ""), v = new tt(dt.client ?? new se({ baseUrl: tc.value })), y = nt(), { t: nc } = rt(), b = ee("phlixConfig", null), rc = t(() => b?.app === "hub"), ic = oe(), ac = t(() => b?.routerBase ?? "/app"), oc = t(() => et.map((e) => ({
			value: e.value,
			label: e.label
		}))), sc = u([]), cc = u(!0), x = u(null), S = u(1), C = u(1), lc = u([]);
		async function uc(e) {
			cc.value = !0, x.value = null;
			try {
				let t = Math.max(0, (e - 1) * cs), [n, r] = await Promise.all([v.listPage({
					limit: cs,
					offset: t
				}), v.list({ status: "pending" })]);
				sc.value = n.users, lc.value = r;
				let i = n.pagination.limit > 0 ? n.pagination.limit : cs;
				S.value = e, C.value = Math.max(1, Math.ceil(n.pagination.total / i)), n.users.length === 0 && e > C.value && await uc(C.value);
			} catch (e) {
				x.value = h(e, ss, b?.locale), y.error(x.value);
			} finally {
				cc.value = !1;
			}
		}
		async function w() {
			await uc(S.value);
		}
		function dc(e) {
			e < 1 || e > C.value || e === S.value || uc(e);
		}
		function T(e) {
			return e.status ?? "active";
		}
		let el = {
			pending: "Pending",
			active: "Active",
			disabled: "Disabled"
		}, tl = {
			pending: "warning",
			active: "success",
			disabled: "neutral"
		};
		async function nl(e) {
			try {
				await v.approve(e.id), y.success(`${e.username} approved.`), await w();
			} catch (e) {
				y.error(h(e, "Couldn’t approve user.", b?.locale));
			}
		}
		let E = u(null);
		async function rl() {
			let e = E.value;
			if (e) try {
				await v.disable(e.id), y.success(`${e.username} disabled.`), E.value = null, await w();
			} catch (e) {
				y.error(h(e, "Couldn’t disable user.", b?.locale)), E.value = null;
			}
		}
		let D = u(null);
		async function il() {
			let e = D.value;
			if (e) try {
				await v.reject(e.id), y.success(nc("admin.signupRejected", { name: e.username })), D.value = null, await w();
			} catch (e) {
				y.error(h(e, "Couldn’t reject user.", b?.locale)), D.value = null;
			}
		}
		let al = u(!1), O = u(null), k = u(""), A = u(""), j = u(""), M = u(!1), ol = u(!1), N = u(null), P = u(null), F = u(null), sl = /^[^\s@]+@[^\s@]+$/;
		function cl() {
			N.value = null, P.value = null, F.value = null;
		}
		ie(k, () => {
			N.value = null;
		}), ie(A, () => {
			P.value = null;
		}), ie(j, () => {
			F.value = null;
		});
		function ll() {
			cl();
			let e = O.value, t = !0;
			return k.value.trim() || (N.value = "Username is required.", t = !1), A.value.trim() ? sl.test(A.value.trim()) || (P.value = "Enter a valid email address.", t = !1) : (P.value = "Email is required.", t = !1), e || (j.value ? j.value.length < 8 && (F.value = "Password must be at least 8 characters.", t = !1) : (F.value = "Password is required for new users.", t = !1)), t;
		}
		let ul = t(() => O.value ? `Edit user — ${O.value.username}` : "Add user");
		function dl() {
			O.value = null, k.value = "", A.value = "", j.value = "", M.value = !1, cl(), al.value = !0;
		}
		function eu() {
			al.value = !1, O.value = null, cl();
		}
		async function tu() {
			if (!ll()) {
				y.error("Fix the highlighted values before saving.");
				return;
			}
			let e = O.value;
			ol.value = !0;
			try {
				if (e) {
					let t = {
						username: k.value,
						email: A.value
					};
					if (j.value && (t.password = j.value), await v.update(e.id, t), e.is_admin !== M.value) try {
						await v.setAdmin(e.id, M.value);
					} catch (e) {
						y.error(h(e, "Profile saved, but the admin flag change failed.", b?.locale)), eu(), await w();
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
				eu(), await w();
			} catch (e) {
				y.error(h(e, "Couldn’t save user.", b?.locale));
			} finally {
				ol.value = !1;
			}
		}
		let I = u(null), nu = u(!1);
		async function ru() {
			let e = I.value;
			if (e && !nu.value) {
				nu.value = !0;
				try {
					await v.remove(e.id), y.success("User deleted."), I.value = null, await w();
				} catch (e) {
					y.error(h(e, "Couldn’t delete user.", b?.locale)), I.value = null;
				} finally {
					nu.value = !1;
				}
			}
		}
		async function iu(e, t) {
			try {
				await v.setAdmin(e.id, t), y.success(t ? "User promoted to admin." : "Admin status removed."), await w();
			} catch (e) {
				y.error(h(e, "Couldn’t update admin status.", b?.locale));
			}
		}
		let L = u(null), R = u(null);
		async function au(e) {
			L.value = e, R.value = null;
			try {
				R.value = await v.resetPassword(e.id);
			} catch (e) {
				y.error(h(e, "Couldn’t reset password.", b?.locale)), L.value = null;
			}
		}
		function ou() {
			L.value = null, R.value = null;
		}
		async function su() {
			let e = R.value;
			if (e) try {
				await navigator.clipboard.writeText(e.new_password), y.success("Password copied to clipboard.");
			} catch {
				y.error("Couldn’t copy to clipboard.");
			}
		}
		let z = u(null), B = u([]), cu = u(!1), lu = t(() => z.value ? `Profiles — ${z.value.username}` : "Profiles"), uu = t({
			get: () => z.value !== null,
			set: (e) => {
				e || (z.value = null, B.value = [], id(), K.value = null, ld());
			}
		}), du = t(() => B.value.length >= os);
		async function V(e) {
			cu.value = !0;
			try {
				B.value = await v.listProfiles(e);
			} catch (e) {
				y.error(h(e, "Couldn’t load profiles.", b?.locale));
			} finally {
				cu.value = !1;
			}
		}
		async function ed(e) {
			z.value = e, await V(e.id);
		}
		let td = u(!1), H = u(null), U = u(""), W = u("G"), nd = u(!1), G = u(null);
		function rd() {
			H.value = null, U.value = "", W.value = "G", G.value = null, td.value = !0;
		}
		function id() {
			td.value = !1, H.value = null, U.value = "", W.value = "G", G.value = null;
		}
		async function ad() {
			let e = z.value;
			if (e) {
				if (G.value = null, !U.value.trim()) G.value = "Profile name is required.", y.error("Fix the highlighted values before saving.");
				else {
					nd.value = !0;
					try {
						if (H.value) {
							let e = {
								name: U.value,
								rating: W.value
							};
							await v.updateProfile(H.value.id, e), y.success("Profile updated.");
						} else {
							if (du.value) {
								y.error("A maximum of 5 profiles is allowed.");
								return;
							}
							let t = {
								name: U.value,
								rating: W.value
							};
							await v.createProfile(e.id, t), y.success("Profile created.");
						}
						id(), await V(e.id);
					} catch (e) {
						y.error(h(e, "Couldn’t save profile.", b?.locale));
					} finally {
						nd.value = !1;
					}
				}
			}
		}
		let K = u(null);
		async function od() {
			let e = z.value, t = K.value;
			if (e && t) try {
				await v.removeProfile(t.id), y.success("Profile deleted."), K.value = null, await V(e.id);
			} catch (e) {
				y.error(h(e, "Couldn’t delete profile.", b?.locale)), K.value = null;
			}
		}
		let sd = u(null), q = u(""), cd = u(!1), J = u(null);
		function ld() {
			sd.value = null, q.value = "", J.value = null;
		}
		async function ud() {
			let e = z.value, t = sd.value;
			if (e && t) {
				if (J.value = null, !/^\d{4}$/.test(q.value) && !/^\d{6}$/.test(q.value)) J.value = "PIN must be 4 or 6 digits.", y.error("Fix the highlighted values before saving.");
				else {
					cd.value = !0;
					try {
						await v.setPin(t.id, q.value), y.success("PIN set."), ld(), await V(e.id);
					} catch (e) {
						y.error(h(e, "Couldn’t set PIN.", b?.locale));
					} finally {
						cd.value = !1;
					}
				}
			}
		}
		async function dd(e) {
			let t = z.value;
			if (t) try {
				await v.clearPin(e.id), y.success("PIN cleared."), await V(t.id);
			} catch (e) {
				y.error(h(e, "Couldn’t clear PIN.", b?.locale));
			}
		}
		let ef = t(() => ce.map((e) => ({
			value: e.value,
			label: e.label
		}))), Y = u(null), tf = u(!1), nf = u(!1), X = u(null), rf = u(ue), Z = u("0"), Q = u("0"), $ = u("0"), af = u(null), of = u(null), sf = u(null), cf = u({
			quotaInGiB: "0",
			quotaOutGiB: "0",
			maxStreams: "0"
		}), lf = t(() => Y.value ? `Relay limits — ${Y.value.username}` : "Relay limits"), uf = t({
			get: () => Y.value !== null,
			set: (e) => {
				e || rp();
			}
		});
		function df(e) {
			return e ? String(Number((e / ls).toFixed(6))) : "0";
		}
		function ep(e) {
			let t = typeof e == "number" ? e : Number(e);
			if (!Number.isFinite(t) || t < 0) return null;
			let n = Math.round(t * ls);
			return n > us ? null : n;
		}
		function tp(e) {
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
		async function np(e) {
			Y.value = e, X.value = null, af.value = null, of.value = null, sf.value = null, tf.value = !0;
			try {
				let t = await v.getBandwidth(e.id);
				X.value = t, rf.value = t.throttle_bps, Z.value = df(t.quota_bytes_in), Q.value = df(t.quota_bytes_out), $.value = String(t.max_concurrent_streams), cf.value = {
					quotaInGiB: String(Z.value),
					quotaOutGiB: String(Q.value),
					maxStreams: String($.value)
				};
			} catch (e) {
				y.error(h(e, "Couldn’t load relay limits.", b?.locale)), Y.value = null;
			} finally {
				tf.value = !1;
			}
		}
		function rp() {
			Y.value = null, X.value = null;
		}
		async function ip() {
			let e = Y.value, t = X.value;
			if (!e || !t) return;
			let n = ep(Z.value), r = ep(Q.value), i = function(e) {
				let t = typeof e == "number" ? e : Number(e);
				return !Number.isInteger(t) || t < 0 || t > ds ? null : t;
			}($.value);
			if (af.value = n === null ? "Non-negative GiB, ≤ 1 PiB (0 = unlimited)." : null, of.value = r === null ? "Non-negative GiB, ≤ 1 PiB (0 = unlimited)." : null, sf.value = i === null ? "A whole number 0–1000 (0 = unlimited)." : null, n === null || r === null || i === null) {
				y.error("Fix the highlighted values before saving.");
				return;
			}
			let a = cf.value, o = rf.value !== t.throttle_bps, s = String(Z.value) !== a.quotaInGiB || String(Q.value) !== a.quotaOutGiB || String($.value) !== a.maxStreams;
			if (!o && !s) y.error("No changes to save.");
			else {
				nf.value = !0;
				try {
					if (o && await v.setThrottle(e.id, rf.value), s) {
						let t = {
							quota_bytes_in: n,
							quota_bytes_out: r,
							max_concurrent_streams: i
						};
						await v.setQuota(e.id, t);
					}
					y.success("Relay limits saved."), rp();
				} catch (e) {
					y.error(h(e, "Couldn’t save relay limits.", b?.locale));
				} finally {
					nf.value = !1;
				}
			}
		}
		return te(w), (t, c) => (l(), i("section", en, [
			a("header", tn, [c[24] ||= a("h1", {
				id: "users-heading",
				class: "admin-users__title"
			}, "Users", -1), s(g, {
				variant: "solid",
				size: "sm",
				"left-icon": "plus",
				onClick: dl
			}, {
				default: p(() => [...c[23] ||= [o("Add user", -1)]]),
				_: 1
			})]),
			s(at, {
				links: re(ot).users.links,
				details: re(ot).users.details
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
			cc.value ? (l(), i("div", nn, [s(lt, {
				variant: "text",
				lines: 6
			})])) : x.value ? (l(), n(ut, {
				key: 1,
				icon: "alert",
				title: ss,
				description: x.value && x.value !== ss ? x.value : void 0,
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
			}, 8, ["description"])) : sc.value.length === 0 ? (l(), n(ut, {
				key: 2,
				icon: "user",
				title: "No users yet"
			}, {
				actions: p(() => [s(g, {
					variant: "solid",
					size: "sm",
					"left-icon": "plus",
					onClick: dl
				}, {
					default: p(() => [...c[27] ||= [o("Add user", -1)]]),
					_: 1
				})]),
				_: 1
			})) : (l(), i(e, { key: 3 }, [
				lc.value.length > 0 ? (l(), i("section", rn, [a("h2", an, [c[28] ||= o(" Pending approval ", -1), s(it, { tone: "warning" }, {
					default: p(() => [o(d(lc.value.length), 1)]),
					_: 1
				})]), a("div", on, [a("table", sn, [c[31] ||= a("thead", null, [a("tr", null, [
					a("th", { scope: "col" }, "Username"),
					a("th", { scope: "col" }, "Email"),
					a("th", { scope: "col" }, "Requested"),
					a("th", {
						scope: "col",
						class: "admin-users__actions-col"
					}, "Actions")
				])], -1), a("tbody", null, [(l(!0), i(e, null, ne(lc.value, (e) => (l(), i("tr", { key: e.id }, [
					a("td", null, d(e.username), 1),
					a("td", null, d(e.email), 1),
					a("td", cn, d(e.created_at.slice(0, 10)), 1),
					a("td", null, [a("div", ln, [s(g, {
						variant: "solid",
						size: "sm",
						"aria-label": `Approve ${e.username}`,
						onClick: (t) => nl(e)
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
				a("div", un, [a("table", dn, [c[41] ||= a("thead", null, [a("tr", null, [
					a("th", { scope: "col" }, "Username"),
					a("th", { scope: "col" }, "Email"),
					a("th", { scope: "col" }, "Role"),
					a("th", { scope: "col" }, "Status"),
					a("th", { scope: "col" }, "Created"),
					a("th", {
						scope: "col",
						class: "admin-users__actions-col"
					}, "Actions")
				])], -1), a("tbody", null, [(l(!0), i(e, null, ne(sc.value, (e) => (l(), i("tr", { key: e.id }, [
					a("td", null, d(e.username), 1),
					a("td", null, d(e.email), 1),
					a("td", null, [s(it, { tone: e.is_admin ? "accent" : "neutral" }, {
						default: p(() => [o(d(e.is_admin ? "Admin" : "User"), 1)]),
						_: 2
					}, 1032, ["tone"])]),
					a("td", null, [s(it, { tone: function(e) {
						return tl[T(e)];
					}(e) }, {
						default: p(() => [o(d(function(e) {
							return el[T(e)];
						}(e)), 1)]),
						_: 2
					}, 1032, ["tone"])]),
					a("td", er, d(e.created_at.slice(0, 10)), 1),
					a("td", null, [a("div", tr, [
						T(e) === "pending" ? (l(), n(g, {
							key: 0,
							variant: "solid",
							size: "sm",
							"aria-label": `Approve ${e.username}`,
							onClick: (t) => nl(e)
						}, {
							default: p(() => [...c[32] ||= [o(" Approve ", -1)]]),
							_: 1
						}, 8, ["aria-label", "onClick"])) : T(e) === "disabled" ? (l(), n(g, {
							key: 1,
							variant: "ghost",
							size: "sm",
							"aria-label": `Enable ${e.username}`,
							onClick: (t) => nl(e)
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
								O.value = e, k.value = e.username, A.value = e.email, j.value = "", M.value = e.is_admin, cl(), al.value = !0;
							}(e)
						}, {
							default: p(() => [...c[36] ||= [o(" Edit ", -1)]]),
							_: 1
						}, 8, ["aria-label", "onClick"]),
						s(g, {
							variant: "ghost",
							size: "sm",
							"aria-label": `${e.is_admin ? "Demote" : "Promote"} ${e.username}`,
							onClick: (t) => iu(e, !e.is_admin)
						}, {
							default: p(() => [o(d(e.is_admin ? "Demote" : "Set admin"), 1)]),
							_: 2
						}, 1032, ["aria-label", "onClick"]),
						s(g, {
							variant: "ghost",
							size: "sm",
							"aria-label": `Reset password for ${e.username}`,
							onClick: (t) => au(e)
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
						rc.value ? (l(), n(g, {
							key: 4,
							variant: "ghost",
							size: "sm",
							"aria-label": `Relay limits for ${e.username}`,
							onClick: (t) => np(e)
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
				C.value > 1 ? (l(), i("nav", nr, [
					s(g, {
						variant: "ghost",
						size: "sm",
						"left-icon": "chevron-left",
						disabled: S.value <= 1,
						onClick: c[0] ||= (e) => dc(S.value - 1)
					}, {
						default: p(() => [...c[42] ||= [o(" Previous ", -1)]]),
						_: 1
					}, 8, ["disabled"]),
					a("span", rr, " Page " + d(S.value) + " of " + d(C.value), 1),
					s(g, {
						variant: "ghost",
						size: "sm",
						"right-icon": "chevron-right",
						disabled: S.value >= C.value,
						onClick: c[1] ||= (e) => dc(S.value + 1)
					}, {
						default: p(() => [...c[43] ||= [o(" Next ", -1)]]),
						_: 1
					}, 8, ["disabled"])
				])) : r("", !0)
			], 64)),
			s(_, {
				modelValue: al.value,
				"onUpdate:modelValue": c[6] ||= (e) => al.value = e,
				title: ul.value,
				onClose: eu
			}, {
				footer: p(() => [s(g, {
					variant: "ghost",
					size: "sm",
					onClick: eu
				}, {
					default: p(() => [...c[46] ||= [o("Cancel", -1)]]),
					_: 1
				}), s(g, {
					type: "submit",
					form: "admin-user-form",
					variant: "solid",
					size: "sm",
					loading: ol.value
				}, {
					default: p(() => [o(d(O.value ? "Save" : "Create"), 1)]),
					_: 1
				}, 8, ["loading"])]),
				default: p(() => [a("form", {
					id: "admin-user-form",
					class: "admin-users__form",
					onSubmit: ae(tu, ["prevent"])
				}, [
					a("label", ir, [
						c[44] ||= a("span", { class: "admin-users__label" }, "Username", -1),
						m(a("input", {
							"onUpdate:modelValue": c[2] ||= (e) => k.value = e,
							type: "text",
							class: "admin-users__input",
							autocomplete: "off",
							"aria-invalid": N.value ? "true" : void 0
						}, null, 8, ar), [[f, k.value]]),
						N.value ? (l(), i("span", or, d(N.value), 1)) : r("", !0)
					]),
					a("label", sr, [
						c[45] ||= a("span", { class: "admin-users__label" }, "Email", -1),
						m(a("input", {
							"onUpdate:modelValue": c[3] ||= (e) => A.value = e,
							type: "text",
							inputmode: "email",
							class: "admin-users__input",
							autocomplete: "off",
							"aria-invalid": P.value ? "true" : void 0
						}, null, 8, cr), [[f, A.value]]),
						P.value ? (l(), i("span", lr, d(P.value), 1)) : r("", !0)
					]),
					a("label", ur, [
						a("span", dr, d(O.value ? "Password (leave blank to keep current)" : "Password"), 1),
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
						}, null, 8, ei), [[f, j.value]]),
						F.value ? (l(), i("span", ti, d(F.value), 1)) : r("", !0)
					]),
					s(ct, {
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
					loading: nu.value,
					onClick: ru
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
					onClick: rl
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
					onClick: il
				}, {
					default: p(() => [...c[56] ||= [o("Reject", -1)]]),
					_: 1
				})]),
				default: p(() => [a("p", null, d(re(nc)("admin.rejectSignupConfirm", { name: D.value?.username ?? "" })) + " This removes the pending account. ", 1)]),
				_: 1
			}, 8, ["model-value"]),
			s(_, {
				"model-value": L.value !== null,
				title: L.value ? `Reset password — ${L.value.username}` : "Reset password",
				"onUpdate:modelValue": ou
			}, {
				footer: p(() => [s(g, {
					variant: "solid",
					size: "sm",
					onClick: ou
				}, {
					default: p(() => [...c[61] ||= [o("Close", -1)]]),
					_: 1
				})]),
				default: p(() => [R.value ? (l(), i("div", ni, [a("p", null, d(R.value.message), 1), a("label", ri, [c[58] ||= a("span", { class: "admin-users__label" }, "New password", -1), a("div", ii, [a("input", {
					value: R.value.new_password,
					type: "text",
					class: "admin-users__input",
					readonly: "",
					"aria-readonly": "true"
				}, null, 8, ai), s(g, {
					variant: "outline",
					size: "sm",
					onClick: su
				}, {
					default: p(() => [...c[57] ||= [o("Copy", -1)]]),
					_: 1
				})])])])) : (l(), i("p", oi, [
					c[59] ||= o(" Resetting password for ", -1),
					a("strong", null, d(L.value?.username), 1),
					c[60] ||= o("… ", -1)
				]))]),
				_: 1
			}, 8, ["model-value", "title"]),
			s(_, {
				modelValue: uu.value,
				"onUpdate:modelValue": c[17] ||= (e) => uu.value = e,
				title: lu.value,
				size: "lg"
			}, {
				default: p(() => [cu.value ? (l(), i("div", si, [s(lt, {
					variant: "text",
					lines: 4
				})])) : (l(), i(e, { key: 1 }, [
					a("div", ci, [s(g, {
						variant: "outline",
						size: "sm",
						"left-icon": "plus",
						disabled: du.value,
						"aria-label": "Add profile",
						onClick: rd
					}, {
						default: p(() => [o(" Add profile" + d(du.value ? " (max 5)" : ""), 1)]),
						_: 1
					}, 8, ["disabled"])]),
					B.value.length === 0 ? (l(), n(ut, {
						key: 0,
						icon: "user",
						title: "No profiles yet"
					})) : (l(), i("div", li, [a("table", ui, [c[67] ||= a("thead", null, [a("tr", null, [
						a("th", { scope: "col" }, "Name"),
						a("th", { scope: "col" }, "Rating"),
						a("th", { scope: "col" }, "PIN"),
						a("th", {
							scope: "col",
							class: "admin-users__actions-col"
						}, "Actions")
					])], -1), a("tbody", null, [(l(!0), i(e, null, ne(B.value, (e) => (l(), i("tr", { key: e.id }, [
						a("td", null, d(e.name), 1),
						a("td", null, [s(it, { tone: "info" }, {
							default: p(() => [o(d(re(de)(e)), 1)]),
							_: 2
						}, 1024)]),
						a("td", null, [s(it, { tone: e.pin_hash === null ? "neutral" : "success" }, {
							default: p(() => [o(d(e.pin_hash === null ? "No PIN" : "Has PIN"), 1)]),
							_: 2
						}, 1032, ["tone"])]),
						a("td", null, [a("div", di, [
							s(g, {
								variant: "ghost",
								size: "sm",
								"aria-label": `Edit profile ${e.name}`,
								onClick: (t) => function(e) {
									H.value = e, U.value = e.name, W.value = le(e) ?? "G", G.value = null, td.value = !0;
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
									sd.value = e, q.value = "", J.value = null;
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
								onClick: (t) => dd(e)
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
									ic && ic.push(`${ac.value}/parental?profile=${e.id}`);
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
					td.value ? (l(), i("div", ea, [a("h3", ta, d(H.value ? "Edit profile" : "Add profile"), 1), a("form", {
						class: "admin-users__form",
						onSubmit: ae(ad, ["prevent"])
					}, [
						a("label", na, [
							c[68] ||= a("span", { class: "admin-users__label" }, "Name", -1),
							m(a("input", {
								"onUpdate:modelValue": c[13] ||= (e) => U.value = e,
								type: "text",
								class: "admin-users__input",
								autocomplete: "off",
								"aria-invalid": G.value ? "true" : void 0
							}, null, 8, ra), [[f, U.value]]),
							G.value ? (l(), i("span", ia, d(G.value), 1)) : r("", !0)
						]),
						a("label", aa, [c[69] ||= a("span", { class: "admin-users__label" }, "Rating", -1), s(st, {
							"model-value": W.value,
							options: oc.value,
							label: "Rating",
							"onUpdate:modelValue": c[14] ||= (e) => W.value = String(e)
						}, null, 8, ["model-value", "options"])]),
						a("div", oa, [s(g, {
							variant: "ghost",
							size: "sm",
							onClick: id
						}, {
							default: p(() => [...c[70] ||= [o("Cancel", -1)]]),
							_: 1
						}), s(g, {
							type: "submit",
							variant: "solid",
							size: "sm",
							loading: nd.value
						}, {
							default: p(() => [o(d(H.value ? "Save" : "Create"), 1)]),
							_: 1
						}, 8, ["loading"])])
					], 32)])) : r("", !0),
					K.value ? (l(), i("div", sa, [a("p", null, [
						c[71] ||= o(" Delete profile ", -1),
						a("strong", null, d(K.value.name), 1),
						c[72] ||= o("? This cannot be undone. ", -1)
					]), a("div", ca, [s(g, {
						variant: "ghost",
						size: "sm",
						onClick: c[15] ||= (e) => K.value = null
					}, {
						default: p(() => [...c[73] ||= [o("Cancel", -1)]]),
						_: 1
					}), s(g, {
						variant: "danger",
						size: "sm",
						onClick: od
					}, {
						default: p(() => [...c[74] ||= [o("Delete", -1)]]),
						_: 1
					})])])) : r("", !0),
					sd.value ? (l(), i("div", la, [a("h3", ua, "Set PIN — " + d(sd.value.name), 1), a("form", {
						class: "admin-users__form",
						onSubmit: ae(ud, ["prevent"])
					}, [a("label", da, [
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
						}, null, 8, eo), [[f, q.value]]),
						J.value ? (l(), i("span", to, d(J.value), 1)) : r("", !0)
					]), a("div", no, [s(g, {
						variant: "ghost",
						size: "sm",
						onClick: ld
					}, {
						default: p(() => [...c[76] ||= [o("Cancel", -1)]]),
						_: 1
					}), s(g, {
						type: "submit",
						variant: "solid",
						size: "sm",
						loading: cd.value
					}, {
						default: p(() => [...c[77] ||= [o("Set PIN", -1)]]),
						_: 1
					}, 8, ["loading"])])], 32)])) : r("", !0)
				], 64))]),
				_: 1
			}, 8, ["modelValue", "title"]),
			s(_, {
				modelValue: uf.value,
				"onUpdate:modelValue": c[22] ||= (e) => uf.value = e,
				title: lf.value
			}, {
				footer: p(() => [s(g, {
					variant: "ghost",
					size: "sm",
					onClick: rp
				}, {
					default: p(() => [...c[90] ||= [o("Cancel", -1)]]),
					_: 1
				}), s(g, {
					type: "submit",
					form: "admin-relay-form",
					variant: "solid",
					size: "sm",
					loading: nf.value,
					disabled: !X.value
				}, {
					default: p(() => [...c[91] ||= [o(" Save ", -1)]]),
					_: 1
				}, 8, ["loading", "disabled"])]),
				default: p(() => [tf.value ? (l(), i("div", ro, [s(lt, {
					variant: "text",
					lines: 4
				})])) : X.value ? (l(), i("form", {
					key: 1,
					id: "admin-relay-form",
					class: "admin-users__relay",
					onSubmit: ae(ip, ["prevent"])
				}, [a("div", io, [
					c[79] ||= a("h3", { class: "admin-users__subform-title" }, "Bandwidth throttle", -1),
					c[80] ||= a("p", { class: "admin-users__relay-note" }, [
						o(" A hard cap on the relay stream rate (not a monthly total). The default is 3 Mbps; "),
						a("strong", null, "Unlimited"),
						o(" turns the throttle off for this user. ")
					], -1),
					a("label", ao, [c[78] ||= a("span", { class: "admin-users__label" }, "Throttle", -1), s(st, {
						"model-value": rf.value,
						options: ef.value,
						label: "Throttle",
						"onUpdate:modelValue": c[18] ||= (e) => rf.value = Number(e)
					}, null, 8, ["model-value", "options"])])
				]), a("div", oo, [
					c[89] ||= a("h3", { class: "admin-users__subform-title" }, "Monthly quota", -1),
					a("p", so, [
						c[81] ||= o(" Per-calendar-month byte caps and a concurrent-stream cap. Enter ", -1),
						c[82] ||= a("strong", null, "0", -1),
						c[83] ||= o(" for unlimited. Used this period: ", -1),
						a("strong", null, d(tp(X.value.bytes_in)), 1),
						c[84] ||= o(" down / ", -1),
						a("strong", null, d(tp(X.value.bytes_out)), 1),
						c[85] ||= o(" up. ", -1)
					]),
					a("label", co, [
						c[86] ||= a("span", { class: "admin-users__label" }, "Download cap (GiB, 0 = unlimited)", -1),
						m(a("input", {
							"onUpdate:modelValue": c[19] ||= (e) => Z.value = e,
							type: "number",
							min: "0",
							step: "0.1",
							class: "admin-users__input",
							inputmode: "decimal",
							"aria-invalid": af.value ? "true" : void 0
						}, null, 8, lo), [[f, Z.value]]),
						af.value ? (l(), i("span", uo, d(af.value), 1)) : r("", !0)
					]),
					a("label", es, [
						c[87] ||= a("span", { class: "admin-users__label" }, "Upload cap (GiB, 0 = unlimited)", -1),
						m(a("input", {
							"onUpdate:modelValue": c[20] ||= (e) => Q.value = e,
							type: "number",
							min: "0",
							step: "0.1",
							class: "admin-users__input",
							inputmode: "decimal",
							"aria-invalid": of.value ? "true" : void 0
						}, null, 8, ts), [[f, Q.value]]),
						of.value ? (l(), i("span", ns, d(of.value), 1)) : r("", !0)
					]),
					a("label", rs, [
						c[88] ||= a("span", { class: "admin-users__label" }, "Max concurrent streams (0 = unlimited)", -1),
						m(a("input", {
							"onUpdate:modelValue": c[21] ||= (e) => $.value = e,
							type: "number",
							min: "0",
							max: "1000",
							step: "1",
							class: "admin-users__input",
							inputmode: "numeric",
							"aria-invalid": sf.value ? "true" : void 0
						}, null, 8, is), [[f, $.value]]),
						sf.value ? (l(), i("span", as, d(sf.value), 1)) : r("", !0)
					])
				])], 32)) : r("", !0)]),
				_: 1
			}, 8, ["modelValue", "title"])
		]));
	}
}), [["__scopeId", "data-v-e144e62d"]]);
export { ec as default };

//# sourceMappingURL=UsersPage-DdFI591n.js.map