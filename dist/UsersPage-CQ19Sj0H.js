import { E as e, t } from "./client-Uq9jxPhg.js";
import { a as n, l as r, n as ee, s as te, t as ne } from "./users-D0Xwn42T.js";
import { t as re } from "./useToastStore-C4gUSEOn.js";
import { t as i } from "./Badge-D7vacFbh.js";
import { t as ie } from "./PageHint-CbvgasGc.js";
import { t as ae } from "./helpLinks-3xhEuW25.js";
import { t as a } from "./Button-BQPTR6UK.js";
import { t as o } from "./Modal-CCkDdFjq.js";
import { t as oe } from "./Select-yiJF2MmE.js";
import { t as se } from "./Switch-DnTqiBCp.js";
import { t as ce } from "./Skeleton-GS8NHLEh.js";
import { t as le } from "./EmptyState-DjfWh3kt.js";
import { n as ue } from "./Icon-55iG1rR7.js";
import { Fragment as de, computed as s, createBlock as c, createCommentVNode as l, createElementBlock as u, createElementVNode as d, createTextVNode as f, createVNode as p, defineComponent as fe, inject as pe, onMounted as me, openBlock as m, ref as h, renderList as he, toDisplayString as g, unref as ge, vModelText as _, watch as _e, withCtx as v, withDirectives as y, withModifiers as ve } from "vue";
import { useRouter as ye } from "vue-router";
// src/pages/admin/UsersPage.vue?vue&type=script&setup=true&lang.ts
var be = {
	class: "admin-users",
	"aria-labelledby": "users-heading"
}, xe = { class: "admin-users__head" }, Se = {
	key: 0,
	class: "admin-users__skel"
}, Ce = {
	key: 0,
	class: "admin-users__pending",
	"aria-labelledby": "pending-heading"
}, we = {
	id: "pending-heading",
	class: "admin-users__pending-title"
}, Te = {
	class: "admin-users__table",
	"aria-label": "Pending users"
}, Ee = { class: "admin-users__date" }, De = { class: "admin-users__actions" }, Oe = {
	class: "admin-users__table",
	"aria-label": "Users"
}, ke = { class: "admin-users__date" }, Ae = { class: "admin-users__actions" }, je = { class: "admin-users__field" }, Me = ["aria-invalid"], Ne = {
	key: 0,
	class: "admin-users__field-error",
	role: "alert"
}, Pe = { class: "admin-users__field" }, Fe = ["aria-invalid"], Ie = {
	key: 0,
	class: "admin-users__field-error",
	role: "alert"
}, Le = { class: "admin-users__field" }, Re = { class: "admin-users__label" }, ze = ["placeholder", "aria-invalid"], Be = {
	key: 0,
	class: "admin-users__field-error",
	role: "alert"
}, Ve = { key: 0 }, He = { class: "admin-users__field" }, Ue = { class: "admin-users__password-row" }, We = ["value"], Ge = {
	key: 1,
	role: "status",
	"aria-live": "polite"
}, Ke = {
	key: 0,
	class: "admin-users__skel"
}, qe = { class: "admin-users__profiles-toolbar" }, Je = {
	key: 1,
	class: "admin-users__table",
	"aria-label": "Profiles"
}, Ye = { class: "admin-users__actions" }, Xe = {
	key: 2,
	class: "admin-users__subform"
}, Ze = { class: "admin-users__subform-title" }, Qe = { class: "admin-users__field" }, $e = ["aria-invalid"], et = {
	key: 0,
	class: "admin-users__field-error",
	role: "alert"
}, tt = { class: "admin-users__field" }, nt = { class: "admin-users__subform-actions" }, rt = {
	key: 3,
	class: "admin-users__subform"
}, it = { class: "admin-users__subform-actions" }, at = {
	key: 4,
	class: "admin-users__subform"
}, ot = { class: "admin-users__subform-title" }, st = { class: "admin-users__field" }, ct = ["aria-invalid"], lt = {
	key: 0,
	class: "admin-users__field-error",
	role: "alert"
}, ut = { class: "admin-users__subform-actions" }, dt = {
	key: 0,
	class: "admin-users__skel"
}, ft = { class: "admin-users__relay-section" }, pt = { class: "admin-users__field" }, mt = { class: "admin-users__relay-section" }, ht = { class: "admin-users__relay-note" }, gt = { class: "admin-users__field" }, _t = ["aria-invalid"], vt = {
	key: 0,
	class: "admin-users__field-error",
	role: "alert"
}, yt = { class: "admin-users__field" }, bt = ["aria-invalid"], xt = {
	key: 0,
	class: "admin-users__field-error",
	role: "alert"
}, St = { class: "admin-users__field" }, Ct = ["aria-invalid"], wt = {
	key: 0,
	class: "admin-users__field-error",
	role: "alert"
}, Tt = 5, Et = 1024 ** 3, Dt = 0x4000000000000, Ot = 1e3, kt = /*#__PURE__*/ ue(/* @__PURE__ */ fe({
	__name: "UsersPage",
	props: { client: {} },
	setup(ue) {
		let fe = ue, kt = pe("apiBase", ""), At = s(() => typeof kt == "string" ? kt : kt?.value ?? ""), b = new ne(fe.client ?? new t({ baseUrl: At.value })), x = re(), jt = pe("phlixConfig", null), Mt = s(() => jt?.app === "hub"), Nt = ye(), Pt = s(() => jt?.routerBase ?? "/app");
		function Ft(e) {
			Nt && Nt.push(`${Pt.value}/parental?profile=${e.id}`);
		}
		let It = s(() => te.map((e) => ({
			value: e.value,
			label: e.label
		}))), Lt = h([]), Rt = h(!0), S = h(null);
		async function C() {
			Rt.value = !0, S.value = null;
			try {
				Lt.value = await b.list();
			} catch (t) {
				S.value = e(t, "Failed to load users."), x.error(S.value);
			} finally {
				Rt.value = !1;
			}
		}
		function w(e) {
			return e.status ?? "active";
		}
		let zt = s(() => Lt.value.filter((e) => w(e) === "pending")), Bt = {
			pending: "Pending",
			active: "Active",
			disabled: "Disabled"
		}, Vt = {
			pending: "warning",
			active: "success",
			disabled: "neutral"
		};
		function Ht(e) {
			return Bt[w(e)];
		}
		function Ut(e) {
			return Vt[w(e)];
		}
		async function Wt(t) {
			try {
				await b.approve(t.id), x.success(`${t.username} approved.`), await C();
			} catch (t) {
				x.error(e(t, "Failed to approve user."));
			}
		}
		let T = h(null);
		async function Gt() {
			let t = T.value;
			if (t) try {
				await b.disable(t.id), x.success(`${t.username} disabled.`), T.value = null, await C();
			} catch (t) {
				x.error(e(t, "Failed to disable user.")), T.value = null;
			}
		}
		let E = h(null);
		async function Kt() {
			let t = E.value;
			if (t) try {
				await b.reject(t.id), x.success(`${t.username}'s signup rejected.`), E.value = null, await C();
			} catch (t) {
				x.error(e(t, "Failed to reject user.")), E.value = null;
			}
		}
		let D = h(!1), O = h(null), k = h(""), A = h(""), j = h(""), M = h(!1), qt = h(!1), N = h(null), P = h(null), F = h(null), Jt = /^[^\s@]+@[^\s@]+$/;
		function Yt() {
			N.value = null, P.value = null, F.value = null;
		}
		_e(k, () => {
			N.value = null;
		}), _e(A, () => {
			P.value = null;
		}), _e(j, () => {
			F.value = null;
		});
		function Xt() {
			Yt();
			let e = O.value, t = !0;
			return k.value.trim() || (N.value = "Username is required.", t = !1), A.value.trim() ? Jt.test(A.value.trim()) || (P.value = "Enter a valid email address.", t = !1) : (P.value = "Email is required.", t = !1), e || (j.value ? j.value.length < 8 && (F.value = "Password must be at least 8 characters.", t = !1) : (F.value = "Password is required for new users.", t = !1)), t;
		}
		let Zt = s(() => O.value ? `Edit user — ${O.value.username}` : "Add user");
		function Qt() {
			O.value = null, k.value = "", A.value = "", j.value = "", M.value = !1, Yt(), D.value = !0;
		}
		function $t(e) {
			O.value = e, k.value = e.username, A.value = e.email, j.value = "", M.value = e.is_admin, Yt(), D.value = !0;
		}
		function en() {
			D.value = !1, O.value = null, Yt();
		}
		async function tn() {
			if (!Xt()) {
				x.error("Fix the highlighted values before saving.");
				return;
			}
			let t = O.value;
			qt.value = !0;
			try {
				if (t) {
					let n = {
						username: k.value,
						email: A.value
					};
					if (j.value && (n.password = j.value), await b.update(t.id, n), t.is_admin !== M.value) try {
						await b.setAdmin(t.id, M.value);
					} catch (t) {
						x.error(e(t, "Profile saved, but the admin flag change failed.")), en(), await C();
						return;
					}
					x.success("User updated.");
				} else {
					let e = {
						username: k.value,
						email: A.value,
						password: j.value,
						is_admin: M.value
					};
					await b.create(e), x.success("User created.");
				}
				en(), await C();
			} catch (t) {
				x.error(e(t, "Failed to save user."));
			} finally {
				qt.value = !1;
			}
		}
		let I = h(null);
		async function nn() {
			let t = I.value;
			if (t) try {
				await b.remove(t.id), x.success("User deleted."), I.value = null, await C();
			} catch (t) {
				x.error(e(t, "Failed to delete user.")), I.value = null;
			}
		}
		async function rn(t, n) {
			try {
				await b.setAdmin(t.id, n), x.success(n ? "User promoted to admin." : "Admin status removed."), await C();
			} catch (t) {
				x.error(e(t, "Failed to update admin status."));
			}
		}
		let L = h(null), R = h(null);
		async function an(t) {
			L.value = t, R.value = null;
			try {
				R.value = await b.resetPassword(t.id);
			} catch (t) {
				x.error(e(t, "Failed to reset password.")), L.value = null;
			}
		}
		function on() {
			L.value = null, R.value = null;
		}
		async function sn() {
			let e = R.value;
			if (e) try {
				await navigator.clipboard.writeText(e.new_password), x.success("Password copied to clipboard.");
			} catch {
				x.error("Could not copy to clipboard.");
			}
		}
		let z = h(null), cn = h([]), ln = h(!1), un = s(() => z.value ? `Profiles — ${z.value.username}` : "Profiles"), dn = s({
			get: () => z.value !== null,
			set: (e) => {
				e || hn();
			}
		}), fn = s(() => cn.value.length >= Tt);
		async function pn(t) {
			ln.value = !0;
			try {
				cn.value = await b.listProfiles(t);
			} catch (t) {
				x.error(e(t, "Failed to load profiles."));
			} finally {
				ln.value = !1;
			}
		}
		async function mn(e) {
			z.value = e, await pn(e.id);
		}
		function hn() {
			z.value = null, cn.value = [], bn(), W.value = null, Tn();
		}
		let gn = h(!1), B = h(null), V = h(""), H = h(0), _n = h(!1), U = h(null);
		function vn() {
			B.value = null, V.value = "", H.value = 0, U.value = null, gn.value = !0;
		}
		function yn(e) {
			B.value = e, V.value = e.name, H.value = e.rating, U.value = null, gn.value = !0;
		}
		function bn() {
			gn.value = !1, B.value = null, V.value = "", H.value = 0, U.value = null;
		}
		async function xn() {
			let t = z.value;
			if (t) {
				if (U.value = null, !V.value.trim()) U.value = "Profile name is required.", x.error("Fix the highlighted values before saving.");
				else {
					_n.value = !0;
					try {
						if (B.value) {
							let e = {
								name: V.value,
								rating: H.value
							};
							await b.updateProfile(B.value.id, e), x.success("Profile updated.");
						} else {
							if (fn.value) {
								x.error("Maximum 5 profiles allowed.");
								return;
							}
							let e = {
								name: V.value,
								rating: H.value
							};
							await b.createProfile(t.id, e), x.success("Profile created.");
						}
						bn(), await pn(t.id);
					} catch (t) {
						x.error(e(t, "Failed to save profile."));
					} finally {
						_n.value = !1;
					}
				}
			}
		}
		let W = h(null);
		async function Sn() {
			let t = z.value, n = W.value;
			if (t && n) try {
				await b.removeProfile(n.id), x.success("Profile deleted."), W.value = null, await pn(t.id);
			} catch (t) {
				x.error(e(t, "Failed to delete profile.")), W.value = null;
			}
		}
		let G = h(null), K = h(""), Cn = h(!1), q = h(null);
		function wn(e) {
			G.value = e, K.value = "", q.value = null;
		}
		function Tn() {
			G.value = null, K.value = "", q.value = null;
		}
		async function En() {
			let t = z.value, n = G.value;
			if (t && n) {
				if (q.value = null, !/^\d{4}$/.test(K.value) && !/^\d{6}$/.test(K.value)) q.value = "PIN must be 4 or 6 digits.", x.error("Fix the highlighted values before saving.");
				else {
					Cn.value = !0;
					try {
						await b.setPin(n.id, K.value), x.success("PIN set."), Tn(), await pn(t.id);
					} catch (t) {
						x.error(e(t, "Failed to set PIN."));
					} finally {
						Cn.value = !1;
					}
				}
			}
		}
		async function Dn(t) {
			let n = z.value;
			if (n) try {
				await b.clearPin(t.id), x.success("PIN cleared."), await pn(n.id);
			} catch (t) {
				x.error(e(t, "Failed to clear PIN."));
			}
		}
		let On = s(() => r.map((e) => ({
			value: e.value,
			label: e.label
		}))), J = h(null), kn = h(!1), An = h(!1), Y = h(null), jn = h(ee), X = h("0"), Z = h("0"), Q = h("0"), Mn = h(null), Nn = h(null), $ = h(null), Pn = h({
			quotaInGiB: "0",
			quotaOutGiB: "0",
			maxStreams: "0"
		}), Fn = s(() => J.value ? `Relay limits — ${J.value.username}` : "Relay limits"), In = s({
			get: () => J.value !== null,
			set: (e) => {
				e || Hn();
			}
		});
		function Ln(e) {
			return e ? String(Number((e / Et).toFixed(6))) : "0";
		}
		function Rn(e) {
			let t = typeof e == "number" ? e : Number(e);
			if (!Number.isFinite(t) || t < 0) return null;
			let n = Math.round(t * Et);
			return n > Dt ? null : n;
		}
		function zn(e) {
			let t = typeof e == "number" ? e : Number(e);
			return !Number.isInteger(t) || t < 0 || t > Ot ? null : t;
		}
		function Bn(e) {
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
		async function Vn(t) {
			J.value = t, Y.value = null, Mn.value = null, Nn.value = null, $.value = null, kn.value = !0;
			try {
				let e = await b.getBandwidth(t.id);
				Y.value = e, jn.value = e.throttle_bps, X.value = Ln(e.quota_bytes_in), Z.value = Ln(e.quota_bytes_out), Q.value = String(e.max_concurrent_streams), Pn.value = {
					quotaInGiB: String(X.value),
					quotaOutGiB: String(Z.value),
					maxStreams: String(Q.value)
				};
			} catch (t) {
				x.error(e(t, "Failed to load relay limits.")), J.value = null;
			} finally {
				kn.value = !1;
			}
		}
		function Hn() {
			J.value = null, Y.value = null;
		}
		async function Un() {
			let t = J.value, n = Y.value;
			if (!t || !n) return;
			let r = Rn(X.value), ee = Rn(Z.value), te = zn(Q.value);
			if (Mn.value = r === null ? "Non-negative GiB, ≤ 1 PiB (0 = unlimited)." : null, Nn.value = ee === null ? "Non-negative GiB, ≤ 1 PiB (0 = unlimited)." : null, $.value = te === null ? "A whole number 0–1000 (0 = unlimited)." : null, r === null || ee === null || te === null) {
				x.error("Fix the highlighted values before saving.");
				return;
			}
			let ne = Pn.value, re = jn.value !== n.throttle_bps, i = String(X.value) !== ne.quotaInGiB || String(Z.value) !== ne.quotaOutGiB || String(Q.value) !== ne.maxStreams;
			if (!re && !i) x.error("No changes to save.");
			else {
				An.value = !0;
				try {
					if (re && await b.setThrottle(t.id, jn.value), i) {
						let e = {
							quota_bytes_in: r,
							quota_bytes_out: ee,
							max_concurrent_streams: te
						};
						await b.setQuota(t.id, e);
					}
					x.success("Relay limits saved."), Hn();
				} catch (t) {
					x.error(e(t, "Failed to save relay limits."));
				} finally {
					An.value = !1;
				}
			}
		}
		function Wn(e) {
			return n[e] ?? n[12];
		}
		return me(C), (e, t) => (m(), u("section", be, [
			d("header", xe, [t[22] ||= d("h1", {
				id: "users-heading",
				class: "admin-users__title"
			}, "Users", -1), p(a, {
				variant: "solid",
				size: "sm",
				"left-icon": "plus",
				onClick: Qt
			}, {
				default: v(() => [...t[21] ||= [f("Add user", -1)]]),
				_: 1
			})]),
			p(ie, {
				links: ge(ae).users.links,
				details: ge(ae).users.details
			}, {
				default: v(() => [...t[23] ||= [
					f(" Manage everyone who can sign in. ", -1),
					d("strong", null, "Add user", -1),
					f(" creates an account; ", -1),
					d("strong", null, "Edit", -1),
					f(" changes a name, email, or password. ", -1),
					d("strong", null, "Approve", -1),
					f(" / ", -1),
					d("strong", null, "Reject", -1),
					f(" handle pending sign-up requests, and ", -1),
					d("strong", null, "Disable", -1),
					f(" / ", -1),
					d("strong", null, "Enable", -1),
					f(" block or restore access. ", -1),
					d("strong", null, "Set Admin", -1),
					f(" / ", -1),
					d("strong", null, "Demote", -1),
					f(" toggles admin rights, ", -1),
					d("strong", null, "Reset Password", -1),
					f(" issues a new one, and ", -1),
					d("strong", null, "Profiles", -1),
					f(" manages a user’s watch profiles and their optional PINs. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			Rt.value ? (m(), u("div", Se, [p(ce, {
				variant: "text",
				lines: 6
			})])) : S.value ? (m(), c(le, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load users",
				description: S.value
			}, {
				actions: v(() => [p(a, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: C
				}, {
					default: v(() => [...t[24] ||= [f("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : Lt.value.length === 0 ? (m(), c(le, {
				key: 2,
				icon: "user",
				title: "No users yet"
			}, {
				actions: v(() => [p(a, {
					variant: "solid",
					size: "sm",
					"left-icon": "plus",
					onClick: Qt
				}, {
					default: v(() => [...t[25] ||= [f("Add user", -1)]]),
					_: 1
				})]),
				_: 1
			})) : (m(), u(de, { key: 3 }, [zt.value.length > 0 ? (m(), u("section", Ce, [d("h2", we, [t[26] ||= f(" Pending approval ", -1), p(i, { tone: "warning" }, {
				default: v(() => [f(g(zt.value.length), 1)]),
				_: 1
			})]), d("table", Te, [t[29] ||= d("thead", null, [d("tr", null, [
				d("th", { scope: "col" }, "Username"),
				d("th", { scope: "col" }, "Email"),
				d("th", { scope: "col" }, "Requested"),
				d("th", {
					scope: "col",
					class: "admin-users__actions-col"
				}, "Actions")
			])], -1), d("tbody", null, [(m(!0), u(de, null, he(zt.value, (e) => (m(), u("tr", { key: e.id }, [
				d("td", null, g(e.username), 1),
				d("td", null, g(e.email), 1),
				d("td", Ee, g(e.created_at.slice(0, 10)), 1),
				d("td", null, [d("div", De, [p(a, {
					variant: "solid",
					size: "sm",
					"aria-label": `Approve ${e.username}`,
					onClick: (t) => Wt(e)
				}, {
					default: v(() => [...t[27] ||= [f(" Approve ", -1)]]),
					_: 1
				}, 8, ["aria-label", "onClick"]), p(a, {
					variant: "ghost",
					size: "sm",
					"aria-label": `Reject ${e.username}`,
					onClick: (t) => E.value = e
				}, {
					default: v(() => [...t[28] ||= [f(" Reject ", -1)]]),
					_: 1
				}, 8, ["aria-label", "onClick"])])])
			]))), 128))])])])) : l("", !0), d("table", Oe, [t[39] ||= d("thead", null, [d("tr", null, [
				d("th", { scope: "col" }, "Username"),
				d("th", { scope: "col" }, "Email"),
				d("th", { scope: "col" }, "Role"),
				d("th", { scope: "col" }, "Status"),
				d("th", { scope: "col" }, "Created"),
				d("th", {
					scope: "col",
					class: "admin-users__actions-col"
				}, "Actions")
			])], -1), d("tbody", null, [(m(!0), u(de, null, he(Lt.value, (e) => (m(), u("tr", { key: e.id }, [
				d("td", null, g(e.username), 1),
				d("td", null, g(e.email), 1),
				d("td", null, [p(i, { tone: e.is_admin ? "accent" : "neutral" }, {
					default: v(() => [f(g(e.is_admin ? "Admin" : "User"), 1)]),
					_: 2
				}, 1032, ["tone"])]),
				d("td", null, [p(i, { tone: Ut(e) }, {
					default: v(() => [f(g(Ht(e)), 1)]),
					_: 2
				}, 1032, ["tone"])]),
				d("td", ke, g(e.created_at.slice(0, 10)), 1),
				d("td", null, [d("div", Ae, [
					w(e) === "pending" ? (m(), c(a, {
						key: 0,
						variant: "solid",
						size: "sm",
						"aria-label": `Approve ${e.username}`,
						onClick: (t) => Wt(e)
					}, {
						default: v(() => [...t[30] ||= [f(" Approve ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"])) : w(e) === "disabled" ? (m(), c(a, {
						key: 1,
						variant: "ghost",
						size: "sm",
						"aria-label": `Enable ${e.username}`,
						onClick: (t) => Wt(e)
					}, {
						default: v(() => [...t[31] ||= [f(" Enable ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"])) : (m(), c(a, {
						key: 2,
						variant: "ghost",
						size: "sm",
						"aria-label": `Disable ${e.username}`,
						onClick: (t) => T.value = e
					}, {
						default: v(() => [...t[32] ||= [f(" Disable ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"])),
					w(e) === "pending" ? (m(), c(a, {
						key: 3,
						variant: "ghost",
						size: "sm",
						"aria-label": `Reject ${e.username}`,
						onClick: (t) => E.value = e
					}, {
						default: v(() => [...t[33] ||= [f(" Reject ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"])) : l("", !0),
					p(a, {
						variant: "ghost",
						size: "sm",
						"aria-label": `Edit ${e.username}`,
						onClick: (t) => $t(e)
					}, {
						default: v(() => [...t[34] ||= [f(" Edit ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"]),
					p(a, {
						variant: "ghost",
						size: "sm",
						"aria-label": `${e.is_admin ? "Demote" : "Promote"} ${e.username}`,
						onClick: (t) => rn(e, !e.is_admin)
					}, {
						default: v(() => [f(g(e.is_admin ? "Demote" : "Set Admin"), 1)]),
						_: 2
					}, 1032, ["aria-label", "onClick"]),
					p(a, {
						variant: "ghost",
						size: "sm",
						"aria-label": `Reset password for ${e.username}`,
						onClick: (t) => an(e)
					}, {
						default: v(() => [...t[35] ||= [f(" Reset Password ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"]),
					p(a, {
						variant: "ghost",
						size: "sm",
						"aria-label": `Manage profiles for ${e.username}`,
						onClick: (t) => mn(e)
					}, {
						default: v(() => [...t[36] ||= [f(" Profiles ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"]),
					Mt.value ? (m(), c(a, {
						key: 4,
						variant: "ghost",
						size: "sm",
						"aria-label": `Relay limits for ${e.username}`,
						onClick: (t) => Vn(e)
					}, {
						default: v(() => [...t[37] ||= [f(" Relay ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"])) : l("", !0),
					p(a, {
						variant: "ghost",
						size: "sm",
						"aria-label": `Delete ${e.username}`,
						onClick: (t) => I.value = e
					}, {
						default: v(() => [...t[38] ||= [f(" Delete ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"])
				])])
			]))), 128))])])], 64)),
			p(o, {
				modelValue: D.value,
				"onUpdate:modelValue": t[4] ||= (e) => D.value = e,
				title: Zt.value,
				onClose: en
			}, {
				footer: v(() => [p(a, {
					variant: "ghost",
					size: "sm",
					onClick: en
				}, {
					default: v(() => [...t[42] ||= [f("Cancel", -1)]]),
					_: 1
				}), p(a, {
					type: "submit",
					form: "admin-user-form",
					variant: "solid",
					size: "sm",
					loading: qt.value
				}, {
					default: v(() => [f(g(O.value ? "Save" : "Create"), 1)]),
					_: 1
				}, 8, ["loading"])]),
				default: v(() => [d("form", {
					id: "admin-user-form",
					class: "admin-users__form",
					onSubmit: ve(tn, ["prevent"])
				}, [
					d("label", je, [
						t[40] ||= d("span", { class: "admin-users__label" }, "Username", -1),
						y(d("input", {
							"onUpdate:modelValue": t[0] ||= (e) => k.value = e,
							type: "text",
							class: "admin-users__input",
							autocomplete: "off",
							"aria-invalid": N.value ? "true" : void 0
						}, null, 8, Me), [[_, k.value]]),
						N.value ? (m(), u("span", Ne, g(N.value), 1)) : l("", !0)
					]),
					d("label", Pe, [
						t[41] ||= d("span", { class: "admin-users__label" }, "Email", -1),
						y(d("input", {
							"onUpdate:modelValue": t[1] ||= (e) => A.value = e,
							type: "text",
							inputmode: "email",
							class: "admin-users__input",
							autocomplete: "off",
							"aria-invalid": P.value ? "true" : void 0
						}, null, 8, Fe), [[_, A.value]]),
						P.value ? (m(), u("span", Ie, g(P.value), 1)) : l("", !0)
					]),
					d("label", Le, [
						d("span", Re, g(O.value ? "Password (leave blank to keep current)" : "Password"), 1),
						y(d("input", {
							"onUpdate:modelValue": t[2] ||= (e) => j.value = e,
							type: "password",
							class: "admin-users__input",
							autocomplete: "new-password",
							"data-lpignore": "true",
							"data-1p-ignore": "",
							"data-bwignore": "",
							"data-form-type": "other",
							placeholder: O.value ? "(unchanged)" : void 0,
							"aria-invalid": F.value ? "true" : void 0
						}, null, 8, ze), [[_, j.value]]),
						F.value ? (m(), u("span", Be, g(F.value), 1)) : l("", !0)
					]),
					p(se, {
						modelValue: M.value,
						"onUpdate:modelValue": t[3] ||= (e) => M.value = e,
						label: "Admin"
					}, null, 8, ["modelValue"])
				], 32)]),
				_: 1
			}, 8, ["modelValue", "title"]),
			p(o, {
				"model-value": I.value !== null,
				title: "Delete user",
				size: "sm",
				"onUpdate:modelValue": t[6] ||= (e) => I.value = null
			}, {
				footer: v(() => [p(a, {
					variant: "ghost",
					size: "sm",
					onClick: t[5] ||= (e) => I.value = null
				}, {
					default: v(() => [...t[45] ||= [f("Cancel", -1)]]),
					_: 1
				}), p(a, {
					variant: "danger",
					size: "sm",
					onClick: nn
				}, {
					default: v(() => [...t[46] ||= [f("Delete", -1)]]),
					_: 1
				})]),
				default: v(() => [d("p", null, [
					t[43] ||= f(" Delete user ", -1),
					d("strong", null, g(I.value?.username), 1),
					t[44] ||= f("? This cannot be undone. ", -1)
				])]),
				_: 1
			}, 8, ["model-value"]),
			p(o, {
				"model-value": T.value !== null,
				title: "Disable user",
				size: "sm",
				"onUpdate:modelValue": t[8] ||= (e) => T.value = null
			}, {
				footer: v(() => [p(a, {
					variant: "ghost",
					size: "sm",
					onClick: t[7] ||= (e) => T.value = null
				}, {
					default: v(() => [...t[49] ||= [f("Cancel", -1)]]),
					_: 1
				}), p(a, {
					variant: "solid",
					size: "sm",
					onClick: Gt
				}, {
					default: v(() => [...t[50] ||= [f("Disable", -1)]]),
					_: 1
				})]),
				default: v(() => [d("p", null, [
					t[47] ||= f(" Disable ", -1),
					d("strong", null, g(T.value?.username), 1),
					t[48] ||= f("? They will be signed out and blocked from signing in until re-enabled. ", -1)
				])]),
				_: 1
			}, 8, ["model-value"]),
			p(o, {
				"model-value": E.value !== null,
				title: "Reject signup",
				size: "sm",
				"onUpdate:modelValue": t[10] ||= (e) => E.value = null
			}, {
				footer: v(() => [p(a, {
					variant: "ghost",
					size: "sm",
					onClick: t[9] ||= (e) => E.value = null
				}, {
					default: v(() => [...t[53] ||= [f("Cancel", -1)]]),
					_: 1
				}), p(a, {
					variant: "solid",
					size: "sm",
					onClick: Kt
				}, {
					default: v(() => [...t[54] ||= [f("Reject", -1)]]),
					_: 1
				})]),
				default: v(() => [d("p", null, [
					t[51] ||= f(" Reject ", -1),
					d("strong", null, g(E.value?.username), 1),
					t[52] ||= f("'s signup request? This removes the pending account. ", -1)
				])]),
				_: 1
			}, 8, ["model-value"]),
			p(o, {
				"model-value": L.value !== null,
				title: L.value ? `Reset password — ${L.value.username}` : "Reset password",
				"onUpdate:modelValue": on
			}, {
				footer: v(() => [p(a, {
					variant: "solid",
					size: "sm",
					onClick: on
				}, {
					default: v(() => [...t[59] ||= [f("Close", -1)]]),
					_: 1
				})]),
				default: v(() => [R.value ? (m(), u("div", Ve, [d("p", null, g(R.value.message), 1), d("label", He, [t[56] ||= d("span", { class: "admin-users__label" }, "New password", -1), d("div", Ue, [d("input", {
					value: R.value.new_password,
					type: "text",
					class: "admin-users__input",
					readonly: "",
					"aria-readonly": "true"
				}, null, 8, We), p(a, {
					variant: "outline",
					size: "sm",
					onClick: sn
				}, {
					default: v(() => [...t[55] ||= [f("Copy", -1)]]),
					_: 1
				})])])])) : (m(), u("p", Ge, [
					t[57] ||= f(" Resetting password for ", -1),
					d("strong", null, g(L.value?.username), 1),
					t[58] ||= f("… ", -1)
				]))]),
				_: 1
			}, 8, ["model-value", "title"]),
			p(o, {
				modelValue: dn.value,
				"onUpdate:modelValue": t[15] ||= (e) => dn.value = e,
				title: un.value,
				size: "lg"
			}, {
				default: v(() => [ln.value ? (m(), u("div", Ke, [p(ce, {
					variant: "text",
					lines: 4
				})])) : (m(), u(de, { key: 1 }, [
					d("div", qe, [p(a, {
						variant: "outline",
						size: "sm",
						"left-icon": "plus",
						disabled: fn.value,
						"aria-label": "Add profile",
						onClick: vn
					}, {
						default: v(() => [f(" Add profile" + g(fn.value ? " (max 5)" : ""), 1)]),
						_: 1
					}, 8, ["disabled"])]),
					cn.value.length === 0 ? (m(), c(le, {
						key: 0,
						icon: "user",
						title: "No profiles yet"
					})) : (m(), u("table", Je, [t[65] ||= d("thead", null, [d("tr", null, [
						d("th", { scope: "col" }, "Name"),
						d("th", { scope: "col" }, "Rating"),
						d("th", { scope: "col" }, "PIN"),
						d("th", {
							scope: "col",
							class: "admin-users__actions-col"
						}, "Actions")
					])], -1), d("tbody", null, [(m(!0), u(de, null, he(cn.value, (e) => (m(), u("tr", { key: e.id }, [
						d("td", null, g(e.name), 1),
						d("td", null, [p(i, { tone: "info" }, {
							default: v(() => [f(g(Wn(e.rating)), 1)]),
							_: 2
						}, 1024)]),
						d("td", null, [p(i, { tone: e.pin_hash === null ? "neutral" : "success" }, {
							default: v(() => [f(g(e.pin_hash === null ? "No PIN" : "Has PIN"), 1)]),
							_: 2
						}, 1032, ["tone"])]),
						d("td", null, [d("div", Ye, [
							p(a, {
								variant: "ghost",
								size: "sm",
								"aria-label": `Edit profile ${e.name}`,
								onClick: (t) => yn(e)
							}, {
								default: v(() => [...t[60] ||= [f(" Edit ", -1)]]),
								_: 1
							}, 8, ["aria-label", "onClick"]),
							p(a, {
								variant: "ghost",
								size: "sm",
								"aria-label": `Set PIN for ${e.name}`,
								onClick: (t) => wn(e)
							}, {
								default: v(() => [...t[61] ||= [f(" Set PIN ", -1)]]),
								_: 1
							}, 8, ["aria-label", "onClick"]),
							e.pin_hash === null ? l("", !0) : (m(), c(a, {
								key: 0,
								variant: "ghost",
								size: "sm",
								"aria-label": `Clear PIN for ${e.name}`,
								onClick: (t) => Dn(e)
							}, {
								default: v(() => [...t[62] ||= [f(" Clear PIN ", -1)]]),
								_: 1
							}, 8, ["aria-label", "onClick"])),
							p(a, {
								variant: "ghost",
								size: "sm",
								"data-testid": "users-parental",
								"aria-label": `Parental controls for ${e.name}`,
								onClick: (t) => Ft(e)
							}, {
								default: v(() => [...t[63] ||= [f(" Controls ", -1)]]),
								_: 1
							}, 8, ["aria-label", "onClick"]),
							p(a, {
								variant: "ghost",
								size: "sm",
								"aria-label": `Delete profile ${e.name}`,
								onClick: (t) => W.value = e
							}, {
								default: v(() => [...t[64] ||= [f(" Delete ", -1)]]),
								_: 1
							}, 8, ["aria-label", "onClick"])
						])])
					]))), 128))])])),
					gn.value ? (m(), u("div", Xe, [d("h3", Ze, g(B.value ? "Edit profile" : "Add profile"), 1), d("form", {
						class: "admin-users__form",
						onSubmit: ve(xn, ["prevent"])
					}, [
						d("label", Qe, [
							t[66] ||= d("span", { class: "admin-users__label" }, "Name", -1),
							y(d("input", {
								"onUpdate:modelValue": t[11] ||= (e) => V.value = e,
								type: "text",
								class: "admin-users__input",
								autocomplete: "off",
								"aria-invalid": U.value ? "true" : void 0
							}, null, 8, $e), [[_, V.value]]),
							U.value ? (m(), u("span", et, g(U.value), 1)) : l("", !0)
						]),
						d("label", tt, [t[67] ||= d("span", { class: "admin-users__label" }, "Rating", -1), p(oe, {
							"model-value": H.value,
							options: It.value,
							label: "Rating",
							"onUpdate:modelValue": t[12] ||= (e) => H.value = Number(e)
						}, null, 8, ["model-value", "options"])]),
						d("div", nt, [p(a, {
							variant: "ghost",
							size: "sm",
							onClick: bn
						}, {
							default: v(() => [...t[68] ||= [f("Cancel", -1)]]),
							_: 1
						}), p(a, {
							type: "submit",
							variant: "solid",
							size: "sm",
							loading: _n.value
						}, {
							default: v(() => [f(g(B.value ? "Save" : "Create"), 1)]),
							_: 1
						}, 8, ["loading"])])
					], 32)])) : l("", !0),
					W.value ? (m(), u("div", rt, [d("p", null, [
						t[69] ||= f(" Delete profile ", -1),
						d("strong", null, g(W.value.name), 1),
						t[70] ||= f("? This cannot be undone. ", -1)
					]), d("div", it, [p(a, {
						variant: "ghost",
						size: "sm",
						onClick: t[13] ||= (e) => W.value = null
					}, {
						default: v(() => [...t[71] ||= [f("Cancel", -1)]]),
						_: 1
					}), p(a, {
						variant: "danger",
						size: "sm",
						onClick: Sn
					}, {
						default: v(() => [...t[72] ||= [f("Delete", -1)]]),
						_: 1
					})])])) : l("", !0),
					G.value ? (m(), u("div", at, [d("h3", ot, "Set PIN — " + g(G.value.name), 1), d("form", {
						class: "admin-users__form",
						onSubmit: ve(En, ["prevent"])
					}, [d("label", st, [
						t[73] ||= d("span", { class: "admin-users__label" }, "PIN (4 or 6 digits)", -1),
						y(d("input", {
							"onUpdate:modelValue": t[14] ||= (e) => K.value = e,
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
						}, null, 8, ct), [[_, K.value]]),
						q.value ? (m(), u("span", lt, g(q.value), 1)) : l("", !0)
					]), d("div", ut, [p(a, {
						variant: "ghost",
						size: "sm",
						onClick: Tn
					}, {
						default: v(() => [...t[74] ||= [f("Cancel", -1)]]),
						_: 1
					}), p(a, {
						type: "submit",
						variant: "solid",
						size: "sm",
						loading: Cn.value
					}, {
						default: v(() => [...t[75] ||= [f("Set PIN", -1)]]),
						_: 1
					}, 8, ["loading"])])], 32)])) : l("", !0)
				], 64))]),
				_: 1
			}, 8, ["modelValue", "title"]),
			p(o, {
				modelValue: In.value,
				"onUpdate:modelValue": t[20] ||= (e) => In.value = e,
				title: Fn.value
			}, {
				footer: v(() => [p(a, {
					variant: "ghost",
					size: "sm",
					onClick: Hn
				}, {
					default: v(() => [...t[88] ||= [f("Cancel", -1)]]),
					_: 1
				}), p(a, {
					type: "submit",
					form: "admin-relay-form",
					variant: "solid",
					size: "sm",
					loading: An.value,
					disabled: !Y.value
				}, {
					default: v(() => [...t[89] ||= [f(" Save ", -1)]]),
					_: 1
				}, 8, ["loading", "disabled"])]),
				default: v(() => [kn.value ? (m(), u("div", dt, [p(ce, {
					variant: "text",
					lines: 4
				})])) : Y.value ? (m(), u("form", {
					key: 1,
					id: "admin-relay-form",
					class: "admin-users__relay",
					onSubmit: ve(Un, ["prevent"])
				}, [d("div", ft, [
					t[77] ||= d("h3", { class: "admin-users__subform-title" }, "Bandwidth throttle", -1),
					t[78] ||= d("p", { class: "admin-users__relay-note" }, [
						f(" A hard cap on the relay stream rate (not a monthly total). The default is 3 Mbps; "),
						d("strong", null, "Unlimited"),
						f(" turns the throttle off for this user. ")
					], -1),
					d("label", pt, [t[76] ||= d("span", { class: "admin-users__label" }, "Throttle", -1), p(oe, {
						"model-value": jn.value,
						options: On.value,
						label: "Throttle",
						"onUpdate:modelValue": t[16] ||= (e) => jn.value = Number(e)
					}, null, 8, ["model-value", "options"])])
				]), d("div", mt, [
					t[87] ||= d("h3", { class: "admin-users__subform-title" }, "Monthly quota", -1),
					d("p", ht, [
						t[79] ||= f(" Per-calendar-month byte caps and a concurrent-stream cap. Enter ", -1),
						t[80] ||= d("strong", null, "0", -1),
						t[81] ||= f(" for unlimited. Used this period: ", -1),
						d("strong", null, g(Bn(Y.value.bytes_in)), 1),
						t[82] ||= f(" down / ", -1),
						d("strong", null, g(Bn(Y.value.bytes_out)), 1),
						t[83] ||= f(" up. ", -1)
					]),
					d("label", gt, [
						t[84] ||= d("span", { class: "admin-users__label" }, "Download cap (GiB, 0 = unlimited)", -1),
						y(d("input", {
							"onUpdate:modelValue": t[17] ||= (e) => X.value = e,
							type: "number",
							min: "0",
							step: "0.1",
							class: "admin-users__input",
							inputmode: "decimal",
							"aria-invalid": Mn.value ? "true" : void 0
						}, null, 8, _t), [[_, X.value]]),
						Mn.value ? (m(), u("span", vt, g(Mn.value), 1)) : l("", !0)
					]),
					d("label", yt, [
						t[85] ||= d("span", { class: "admin-users__label" }, "Upload cap (GiB, 0 = unlimited)", -1),
						y(d("input", {
							"onUpdate:modelValue": t[18] ||= (e) => Z.value = e,
							type: "number",
							min: "0",
							step: "0.1",
							class: "admin-users__input",
							inputmode: "decimal",
							"aria-invalid": Nn.value ? "true" : void 0
						}, null, 8, bt), [[_, Z.value]]),
						Nn.value ? (m(), u("span", xt, g(Nn.value), 1)) : l("", !0)
					]),
					d("label", St, [
						t[86] ||= d("span", { class: "admin-users__label" }, "Max concurrent streams (0 = unlimited)", -1),
						y(d("input", {
							"onUpdate:modelValue": t[19] ||= (e) => Q.value = e,
							type: "number",
							min: "0",
							max: "1000",
							step: "1",
							class: "admin-users__input",
							inputmode: "numeric",
							"aria-invalid": $.value ? "true" : void 0
						}, null, 8, Ct), [[_, Q.value]]),
						$.value ? (m(), u("span", wt, g($.value), 1)) : l("", !0)
					])
				])], 32)) : l("", !0)]),
				_: 1
			}, 8, ["modelValue", "title"])
		]));
	}
}), [["__scopeId", "data-v-b02476ee"]]);
export { kt as default };

//# sourceMappingURL=UsersPage-CQ19Sj0H.js.map