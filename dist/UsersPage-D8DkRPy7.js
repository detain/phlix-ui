import { F as e, t } from "./client-CUJH-9ca.js";
import { d as n, h as r, n as ee, p as te, s as ne, t as re } from "./users-DcInuj78.js";
import { t as ie } from "./useToastStore-C4gUSEOn.js";
import { t as i } from "./Badge-DFbUExY4.js";
import { t as ae } from "./PageHint-7S_d7nxC.js";
import { t as oe } from "./helpLinks-3xhEuW25.js";
import { t as a } from "./Button-Cw7aBDq5.js";
import { t as o } from "./Modal-DLTjSKBY.js";
import { t as se } from "./Select-DOecifi6.js";
import { t as ce } from "./Switch-BfBVqF_w.js";
import { t as le } from "./Skeleton-D_aTkTGr.js";
import { t as ue } from "./EmptyState-Cz57Fqfn.js";
import { f as de } from "./messages-Ca6dwCDv.js";
import { Fragment as fe, computed as s, createBlock as c, createCommentVNode as l, createElementBlock as u, createElementVNode as d, createTextVNode as f, createVNode as p, defineComponent as pe, inject as me, onMounted as he, openBlock as m, ref as h, renderList as ge, toDisplayString as g, unref as _e, vModelText as _, watch as ve, withCtx as v, withDirectives as y, withModifiers as ye } from "vue";
import { useRouter as be } from "vue-router";
// src/pages/admin/UsersPage.vue?vue&type=script&setup=true&lang.ts
var xe = {
	class: "admin-users",
	"aria-labelledby": "users-heading"
}, Se = { class: "admin-users__head" }, Ce = {
	key: 0,
	class: "admin-users__skel"
}, we = {
	key: 0,
	class: "admin-users__pending",
	"aria-labelledby": "pending-heading"
}, Te = {
	id: "pending-heading",
	class: "admin-users__pending-title"
}, Ee = { class: "admin__table-wrap" }, De = {
	class: "admin-users__table",
	"aria-label": "Pending users"
}, Oe = { class: "admin-users__date" }, ke = { class: "admin-users__actions" }, Ae = { class: "admin__table-wrap" }, je = {
	class: "admin-users__table",
	"aria-label": "Users"
}, Me = { class: "admin-users__date" }, Ne = { class: "admin-users__actions" }, Pe = { class: "admin-users__field" }, Fe = ["aria-invalid"], Ie = {
	key: 0,
	class: "admin-users__field-error",
	role: "alert"
}, Le = { class: "admin-users__field" }, Re = ["aria-invalid"], ze = {
	key: 0,
	class: "admin-users__field-error",
	role: "alert"
}, Be = { class: "admin-users__field" }, Ve = { class: "admin-users__label" }, He = ["placeholder", "aria-invalid"], Ue = {
	key: 0,
	class: "admin-users__field-error",
	role: "alert"
}, We = { key: 0 }, Ge = { class: "admin-users__field" }, Ke = { class: "admin-users__password-row" }, qe = ["value"], Je = {
	key: 1,
	role: "status",
	"aria-live": "polite"
}, Ye = {
	key: 0,
	class: "admin-users__skel"
}, Xe = { class: "admin-users__profiles-toolbar" }, Ze = {
	key: 1,
	class: "admin__table-wrap"
}, Qe = {
	class: "admin-users__table",
	"aria-label": "Profiles"
}, $e = { class: "admin-users__actions" }, et = {
	key: 2,
	class: "admin-users__subform"
}, tt = { class: "admin-users__subform-title" }, nt = { class: "admin-users__field" }, rt = ["aria-invalid"], it = {
	key: 0,
	class: "admin-users__field-error",
	role: "alert"
}, at = { class: "admin-users__field" }, ot = { class: "admin-users__subform-actions" }, st = {
	key: 3,
	class: "admin-users__subform"
}, ct = { class: "admin-users__subform-actions" }, lt = {
	key: 4,
	class: "admin-users__subform"
}, ut = { class: "admin-users__subform-title" }, dt = { class: "admin-users__field" }, ft = ["aria-invalid"], pt = {
	key: 0,
	class: "admin-users__field-error",
	role: "alert"
}, mt = { class: "admin-users__subform-actions" }, ht = {
	key: 0,
	class: "admin-users__skel"
}, gt = { class: "admin-users__relay-section" }, _t = { class: "admin-users__field" }, vt = { class: "admin-users__relay-section" }, yt = { class: "admin-users__relay-note" }, bt = { class: "admin-users__field" }, xt = ["aria-invalid"], St = {
	key: 0,
	class: "admin-users__field-error",
	role: "alert"
}, Ct = { class: "admin-users__field" }, wt = ["aria-invalid"], Tt = {
	key: 0,
	class: "admin-users__field-error",
	role: "alert"
}, Et = { class: "admin-users__field" }, Dt = ["aria-invalid"], Ot = {
	key: 0,
	class: "admin-users__field-error",
	role: "alert"
}, kt = 5, At = 1024 ** 3, jt = 0x4000000000000, Mt = 1e3, Nt = /*#__PURE__*/ de(/* @__PURE__ */ pe({
	__name: "UsersPage",
	props: { client: {} },
	setup(de) {
		let pe = de, Nt = me("apiBase", ""), Pt = s(() => typeof Nt == "string" ? Nt : Nt?.value ?? ""), b = new re(pe.client ?? new t({ baseUrl: Pt.value })), x = ie(), Ft = me("phlixConfig", null), It = s(() => Ft?.app === "hub"), Lt = be(), Rt = s(() => Ft?.routerBase ?? "/app");
		function zt(e) {
			Lt && Lt.push(`${Rt.value}/parental?profile=${e.id}`);
		}
		let Bt = s(() => ne.map((e) => ({
			value: e.value,
			label: e.label
		}))), Vt = h([]), Ht = h(!0), S = h(null);
		async function C() {
			Ht.value = !0, S.value = null;
			try {
				Vt.value = await b.list();
			} catch (t) {
				S.value = e(t, "Failed to load users."), x.error(S.value);
			} finally {
				Ht.value = !1;
			}
		}
		function w(e) {
			return e.status ?? "active";
		}
		let Ut = s(() => Vt.value.filter((e) => w(e) === "pending")), Wt = {
			pending: "Pending",
			active: "Active",
			disabled: "Disabled"
		}, Gt = {
			pending: "warning",
			active: "success",
			disabled: "neutral"
		};
		function Kt(e) {
			return Wt[w(e)];
		}
		function qt(e) {
			return Gt[w(e)];
		}
		async function Jt(t) {
			try {
				await b.approve(t.id), x.success(`${t.username} approved.`), await C();
			} catch (t) {
				x.error(e(t, "Failed to approve user."));
			}
		}
		let T = h(null);
		async function Yt() {
			let t = T.value;
			if (t) try {
				await b.disable(t.id), x.success(`${t.username} disabled.`), T.value = null, await C();
			} catch (t) {
				x.error(e(t, "Failed to disable user.")), T.value = null;
			}
		}
		let E = h(null);
		async function Xt() {
			let t = E.value;
			if (t) try {
				await b.reject(t.id), x.success(`${t.username}'s signup rejected.`), E.value = null, await C();
			} catch (t) {
				x.error(e(t, "Failed to reject user.")), E.value = null;
			}
		}
		let D = h(!1), O = h(null), k = h(""), A = h(""), j = h(""), M = h(!1), Zt = h(!1), N = h(null), P = h(null), F = h(null), Qt = /^[^\s@]+@[^\s@]+$/;
		function $t() {
			N.value = null, P.value = null, F.value = null;
		}
		ve(k, () => {
			N.value = null;
		}), ve(A, () => {
			P.value = null;
		}), ve(j, () => {
			F.value = null;
		});
		function en() {
			$t();
			let e = O.value, t = !0;
			return k.value.trim() || (N.value = "Username is required.", t = !1), A.value.trim() ? Qt.test(A.value.trim()) || (P.value = "Enter a valid email address.", t = !1) : (P.value = "Email is required.", t = !1), e || (j.value ? j.value.length < 8 && (F.value = "Password must be at least 8 characters.", t = !1) : (F.value = "Password is required for new users.", t = !1)), t;
		}
		let tn = s(() => O.value ? `Edit user — ${O.value.username}` : "Add user");
		function nn() {
			O.value = null, k.value = "", A.value = "", j.value = "", M.value = !1, $t(), D.value = !0;
		}
		function rn(e) {
			O.value = e, k.value = e.username, A.value = e.email, j.value = "", M.value = e.is_admin, $t(), D.value = !0;
		}
		function an() {
			D.value = !1, O.value = null, $t();
		}
		async function on() {
			if (!en()) {
				x.error("Fix the highlighted values before saving.");
				return;
			}
			let t = O.value;
			Zt.value = !0;
			try {
				if (t) {
					let n = {
						username: k.value,
						email: A.value
					};
					if (j.value && (n.password = j.value), await b.update(t.id, n), t.is_admin !== M.value) try {
						await b.setAdmin(t.id, M.value);
					} catch (t) {
						x.error(e(t, "Profile saved, but the admin flag change failed.")), an(), await C();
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
				an(), await C();
			} catch (t) {
				x.error(e(t, "Failed to save user."));
			} finally {
				Zt.value = !1;
			}
		}
		let I = h(null), sn = h(!1);
		async function cn() {
			let t = I.value;
			if (t && !sn.value) {
				sn.value = !0;
				try {
					await b.remove(t.id), x.success("User deleted."), I.value = null, await C();
				} catch (t) {
					x.error(e(t, "Failed to delete user.")), I.value = null;
				} finally {
					sn.value = !1;
				}
			}
		}
		async function ln(t, n) {
			try {
				await b.setAdmin(t.id, n), x.success(n ? "User promoted to admin." : "Admin status removed."), await C();
			} catch (t) {
				x.error(e(t, "Failed to update admin status."));
			}
		}
		let L = h(null), R = h(null);
		async function un(t) {
			L.value = t, R.value = null;
			try {
				R.value = await b.resetPassword(t.id);
			} catch (t) {
				x.error(e(t, "Failed to reset password.")), L.value = null;
			}
		}
		function dn() {
			L.value = null, R.value = null;
		}
		async function fn() {
			let e = R.value;
			if (e) try {
				await navigator.clipboard.writeText(e.new_password), x.success("Password copied to clipboard.");
			} catch {
				x.error("Could not copy to clipboard.");
			}
		}
		let z = h(null), pn = h([]), mn = h(!1), hn = s(() => z.value ? `Profiles — ${z.value.username}` : "Profiles"), gn = s({
			get: () => z.value !== null,
			set: (e) => {
				e || yn();
			}
		}), _n = s(() => pn.value.length >= kt);
		async function B(t) {
			mn.value = !0;
			try {
				pn.value = await b.listProfiles(t);
			} catch (t) {
				x.error(e(t, "Failed to load profiles."));
			} finally {
				mn.value = !1;
			}
		}
		async function vn(e) {
			z.value = e, await B(e.id);
		}
		function yn() {
			z.value = null, pn.value = [], wn(), G.value = null, kn();
		}
		let bn = h(!1), V = h(null), H = h(""), U = h("G"), xn = h(!1), W = h(null);
		function Sn() {
			V.value = null, H.value = "", U.value = "G", W.value = null, bn.value = !0;
		}
		function Cn(e) {
			V.value = e, H.value = e.name, U.value = r(e) ?? "G", W.value = null, bn.value = !0;
		}
		function wn() {
			bn.value = !1, V.value = null, H.value = "", U.value = "G", W.value = null;
		}
		async function Tn() {
			let t = z.value;
			if (t) {
				if (W.value = null, !H.value.trim()) W.value = "Profile name is required.", x.error("Fix the highlighted values before saving.");
				else {
					xn.value = !0;
					try {
						if (V.value) {
							let e = {
								name: H.value,
								rating: U.value
							};
							await b.updateProfile(V.value.id, e), x.success("Profile updated.");
						} else {
							if (_n.value) {
								x.error("Maximum 5 profiles allowed.");
								return;
							}
							let e = {
								name: H.value,
								rating: U.value
							};
							await b.createProfile(t.id, e), x.success("Profile created.");
						}
						wn(), await B(t.id);
					} catch (t) {
						x.error(e(t, "Failed to save profile."));
					} finally {
						xn.value = !1;
					}
				}
			}
		}
		let G = h(null);
		async function En() {
			let t = z.value, n = G.value;
			if (t && n) try {
				await b.removeProfile(n.id), x.success("Profile deleted."), G.value = null, await B(t.id);
			} catch (t) {
				x.error(e(t, "Failed to delete profile.")), G.value = null;
			}
		}
		let K = h(null), q = h(""), Dn = h(!1), J = h(null);
		function On(e) {
			K.value = e, q.value = "", J.value = null;
		}
		function kn() {
			K.value = null, q.value = "", J.value = null;
		}
		async function An() {
			let t = z.value, n = K.value;
			if (t && n) {
				if (J.value = null, !/^\d{4}$/.test(q.value) && !/^\d{6}$/.test(q.value)) J.value = "PIN must be 4 or 6 digits.", x.error("Fix the highlighted values before saving.");
				else {
					Dn.value = !0;
					try {
						await b.setPin(n.id, q.value), x.success("PIN set."), kn(), await B(t.id);
					} catch (t) {
						x.error(e(t, "Failed to set PIN."));
					} finally {
						Dn.value = !1;
					}
				}
			}
		}
		async function jn(t) {
			let n = z.value;
			if (n) try {
				await b.clearPin(t.id), x.success("PIN cleared."), await B(n.id);
			} catch (t) {
				x.error(e(t, "Failed to clear PIN."));
			}
		}
		let Mn = s(() => n.map((e) => ({
			value: e.value,
			label: e.label
		}))), Y = h(null), Nn = h(!1), Pn = h(!1), X = h(null), Fn = h(ee), Z = h("0"), Q = h("0"), $ = h("0"), In = h(null), Ln = h(null), Rn = h(null), zn = h({
			quotaInGiB: "0",
			quotaOutGiB: "0",
			maxStreams: "0"
		}), Bn = s(() => Y.value ? `Relay limits — ${Y.value.username}` : "Relay limits"), Vn = s({
			get: () => Y.value !== null,
			set: (e) => {
				e || qn();
			}
		});
		function Hn(e) {
			return e ? String(Number((e / At).toFixed(6))) : "0";
		}
		function Un(e) {
			let t = typeof e == "number" ? e : Number(e);
			if (!Number.isFinite(t) || t < 0) return null;
			let n = Math.round(t * At);
			return n > jt ? null : n;
		}
		function Wn(e) {
			let t = typeof e == "number" ? e : Number(e);
			return !Number.isInteger(t) || t < 0 || t > Mt ? null : t;
		}
		function Gn(e) {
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
		async function Kn(t) {
			Y.value = t, X.value = null, In.value = null, Ln.value = null, Rn.value = null, Nn.value = !0;
			try {
				let e = await b.getBandwidth(t.id);
				X.value = e, Fn.value = e.throttle_bps, Z.value = Hn(e.quota_bytes_in), Q.value = Hn(e.quota_bytes_out), $.value = String(e.max_concurrent_streams), zn.value = {
					quotaInGiB: String(Z.value),
					quotaOutGiB: String(Q.value),
					maxStreams: String($.value)
				};
			} catch (t) {
				x.error(e(t, "Failed to load relay limits.")), Y.value = null;
			} finally {
				Nn.value = !1;
			}
		}
		function qn() {
			Y.value = null, X.value = null;
		}
		async function Jn() {
			let t = Y.value, n = X.value;
			if (!t || !n) return;
			let r = Un(Z.value), ee = Un(Q.value), te = Wn($.value);
			if (In.value = r === null ? "Non-negative GiB, ≤ 1 PiB (0 = unlimited)." : null, Ln.value = ee === null ? "Non-negative GiB, ≤ 1 PiB (0 = unlimited)." : null, Rn.value = te === null ? "A whole number 0–1000 (0 = unlimited)." : null, r === null || ee === null || te === null) {
				x.error("Fix the highlighted values before saving.");
				return;
			}
			let ne = zn.value, re = Fn.value !== n.throttle_bps, ie = String(Z.value) !== ne.quotaInGiB || String(Q.value) !== ne.quotaOutGiB || String($.value) !== ne.maxStreams;
			if (!re && !ie) x.error("No changes to save.");
			else {
				Pn.value = !0;
				try {
					if (re && await b.setThrottle(t.id, Fn.value), ie) {
						let e = {
							quota_bytes_in: r,
							quota_bytes_out: ee,
							max_concurrent_streams: te
						};
						await b.setQuota(t.id, e);
					}
					x.success("Relay limits saved."), qn();
				} catch (t) {
					x.error(e(t, "Failed to save relay limits."));
				} finally {
					Pn.value = !1;
				}
			}
		}
		return he(C), (e, t) => (m(), u("section", xe, [
			d("header", Se, [t[22] ||= d("h1", {
				id: "users-heading",
				class: "admin-users__title"
			}, "Users", -1), p(a, {
				variant: "solid",
				size: "sm",
				"left-icon": "plus",
				onClick: nn
			}, {
				default: v(() => [...t[21] ||= [f("Add user", -1)]]),
				_: 1
			})]),
			p(ae, {
				links: _e(oe).users.links,
				details: _e(oe).users.details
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
			Ht.value ? (m(), u("div", Ce, [p(le, {
				variant: "text",
				lines: 6
			})])) : S.value ? (m(), c(ue, {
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
			}, 8, ["description"])) : Vt.value.length === 0 ? (m(), c(ue, {
				key: 2,
				icon: "user",
				title: "No users yet"
			}, {
				actions: v(() => [p(a, {
					variant: "solid",
					size: "sm",
					"left-icon": "plus",
					onClick: nn
				}, {
					default: v(() => [...t[25] ||= [f("Add user", -1)]]),
					_: 1
				})]),
				_: 1
			})) : (m(), u(fe, { key: 3 }, [Ut.value.length > 0 ? (m(), u("section", we, [d("h2", Te, [t[26] ||= f(" Pending approval ", -1), p(i, { tone: "warning" }, {
				default: v(() => [f(g(Ut.value.length), 1)]),
				_: 1
			})]), d("div", Ee, [d("table", De, [t[29] ||= d("thead", null, [d("tr", null, [
				d("th", { scope: "col" }, "Username"),
				d("th", { scope: "col" }, "Email"),
				d("th", { scope: "col" }, "Requested"),
				d("th", {
					scope: "col",
					class: "admin-users__actions-col"
				}, "Actions")
			])], -1), d("tbody", null, [(m(!0), u(fe, null, ge(Ut.value, (e) => (m(), u("tr", { key: e.id }, [
				d("td", null, g(e.username), 1),
				d("td", null, g(e.email), 1),
				d("td", Oe, g(e.created_at.slice(0, 10)), 1),
				d("td", null, [d("div", ke, [p(a, {
					variant: "solid",
					size: "sm",
					"aria-label": `Approve ${e.username}`,
					onClick: (t) => Jt(e)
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
			]))), 128))])])])])) : l("", !0), d("div", Ae, [d("table", je, [t[39] ||= d("thead", null, [d("tr", null, [
				d("th", { scope: "col" }, "Username"),
				d("th", { scope: "col" }, "Email"),
				d("th", { scope: "col" }, "Role"),
				d("th", { scope: "col" }, "Status"),
				d("th", { scope: "col" }, "Created"),
				d("th", {
					scope: "col",
					class: "admin-users__actions-col"
				}, "Actions")
			])], -1), d("tbody", null, [(m(!0), u(fe, null, ge(Vt.value, (e) => (m(), u("tr", { key: e.id }, [
				d("td", null, g(e.username), 1),
				d("td", null, g(e.email), 1),
				d("td", null, [p(i, { tone: e.is_admin ? "accent" : "neutral" }, {
					default: v(() => [f(g(e.is_admin ? "Admin" : "User"), 1)]),
					_: 2
				}, 1032, ["tone"])]),
				d("td", null, [p(i, { tone: qt(e) }, {
					default: v(() => [f(g(Kt(e)), 1)]),
					_: 2
				}, 1032, ["tone"])]),
				d("td", Me, g(e.created_at.slice(0, 10)), 1),
				d("td", null, [d("div", Ne, [
					w(e) === "pending" ? (m(), c(a, {
						key: 0,
						variant: "solid",
						size: "sm",
						"aria-label": `Approve ${e.username}`,
						onClick: (t) => Jt(e)
					}, {
						default: v(() => [...t[30] ||= [f(" Approve ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"])) : w(e) === "disabled" ? (m(), c(a, {
						key: 1,
						variant: "ghost",
						size: "sm",
						"aria-label": `Enable ${e.username}`,
						onClick: (t) => Jt(e)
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
						onClick: (t) => rn(e)
					}, {
						default: v(() => [...t[34] ||= [f(" Edit ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"]),
					p(a, {
						variant: "ghost",
						size: "sm",
						"aria-label": `${e.is_admin ? "Demote" : "Promote"} ${e.username}`,
						onClick: (t) => ln(e, !e.is_admin)
					}, {
						default: v(() => [f(g(e.is_admin ? "Demote" : "Set Admin"), 1)]),
						_: 2
					}, 1032, ["aria-label", "onClick"]),
					p(a, {
						variant: "ghost",
						size: "sm",
						"aria-label": `Reset password for ${e.username}`,
						onClick: (t) => un(e)
					}, {
						default: v(() => [...t[35] ||= [f(" Reset Password ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"]),
					p(a, {
						variant: "ghost",
						size: "sm",
						"aria-label": `Manage profiles for ${e.username}`,
						onClick: (t) => vn(e)
					}, {
						default: v(() => [...t[36] ||= [f(" Profiles ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"]),
					It.value ? (m(), c(a, {
						key: 4,
						variant: "ghost",
						size: "sm",
						"aria-label": `Relay limits for ${e.username}`,
						onClick: (t) => Kn(e)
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
			]))), 128))])])])], 64)),
			p(o, {
				modelValue: D.value,
				"onUpdate:modelValue": t[4] ||= (e) => D.value = e,
				title: tn.value,
				onClose: an
			}, {
				footer: v(() => [p(a, {
					variant: "ghost",
					size: "sm",
					onClick: an
				}, {
					default: v(() => [...t[42] ||= [f("Cancel", -1)]]),
					_: 1
				}), p(a, {
					type: "submit",
					form: "admin-user-form",
					variant: "solid",
					size: "sm",
					loading: Zt.value
				}, {
					default: v(() => [f(g(O.value ? "Save" : "Create"), 1)]),
					_: 1
				}, 8, ["loading"])]),
				default: v(() => [d("form", {
					id: "admin-user-form",
					class: "admin-users__form",
					onSubmit: ye(on, ["prevent"])
				}, [
					d("label", Pe, [
						t[40] ||= d("span", { class: "admin-users__label" }, "Username", -1),
						y(d("input", {
							"onUpdate:modelValue": t[0] ||= (e) => k.value = e,
							type: "text",
							class: "admin-users__input",
							autocomplete: "off",
							"aria-invalid": N.value ? "true" : void 0
						}, null, 8, Fe), [[_, k.value]]),
						N.value ? (m(), u("span", Ie, g(N.value), 1)) : l("", !0)
					]),
					d("label", Le, [
						t[41] ||= d("span", { class: "admin-users__label" }, "Email", -1),
						y(d("input", {
							"onUpdate:modelValue": t[1] ||= (e) => A.value = e,
							type: "text",
							inputmode: "email",
							class: "admin-users__input",
							autocomplete: "off",
							"aria-invalid": P.value ? "true" : void 0
						}, null, 8, Re), [[_, A.value]]),
						P.value ? (m(), u("span", ze, g(P.value), 1)) : l("", !0)
					]),
					d("label", Be, [
						d("span", Ve, g(O.value ? "Password (leave blank to keep current)" : "Password"), 1),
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
						}, null, 8, He), [[_, j.value]]),
						F.value ? (m(), u("span", Ue, g(F.value), 1)) : l("", !0)
					]),
					p(ce, {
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
					loading: sn.value,
					onClick: cn
				}, {
					default: v(() => [...t[46] ||= [f("Delete", -1)]]),
					_: 1
				}, 8, ["loading"])]),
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
					onClick: Yt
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
					onClick: Xt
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
				"onUpdate:modelValue": dn
			}, {
				footer: v(() => [p(a, {
					variant: "solid",
					size: "sm",
					onClick: dn
				}, {
					default: v(() => [...t[59] ||= [f("Close", -1)]]),
					_: 1
				})]),
				default: v(() => [R.value ? (m(), u("div", We, [d("p", null, g(R.value.message), 1), d("label", Ge, [t[56] ||= d("span", { class: "admin-users__label" }, "New password", -1), d("div", Ke, [d("input", {
					value: R.value.new_password,
					type: "text",
					class: "admin-users__input",
					readonly: "",
					"aria-readonly": "true"
				}, null, 8, qe), p(a, {
					variant: "outline",
					size: "sm",
					onClick: fn
				}, {
					default: v(() => [...t[55] ||= [f("Copy", -1)]]),
					_: 1
				})])])])) : (m(), u("p", Je, [
					t[57] ||= f(" Resetting password for ", -1),
					d("strong", null, g(L.value?.username), 1),
					t[58] ||= f("… ", -1)
				]))]),
				_: 1
			}, 8, ["model-value", "title"]),
			p(o, {
				modelValue: gn.value,
				"onUpdate:modelValue": t[15] ||= (e) => gn.value = e,
				title: hn.value,
				size: "lg"
			}, {
				default: v(() => [mn.value ? (m(), u("div", Ye, [p(le, {
					variant: "text",
					lines: 4
				})])) : (m(), u(fe, { key: 1 }, [
					d("div", Xe, [p(a, {
						variant: "outline",
						size: "sm",
						"left-icon": "plus",
						disabled: _n.value,
						"aria-label": "Add profile",
						onClick: Sn
					}, {
						default: v(() => [f(" Add profile" + g(_n.value ? " (max 5)" : ""), 1)]),
						_: 1
					}, 8, ["disabled"])]),
					pn.value.length === 0 ? (m(), c(ue, {
						key: 0,
						icon: "user",
						title: "No profiles yet"
					})) : (m(), u("div", Ze, [d("table", Qe, [t[65] ||= d("thead", null, [d("tr", null, [
						d("th", { scope: "col" }, "Name"),
						d("th", { scope: "col" }, "Rating"),
						d("th", { scope: "col" }, "PIN"),
						d("th", {
							scope: "col",
							class: "admin-users__actions-col"
						}, "Actions")
					])], -1), d("tbody", null, [(m(!0), u(fe, null, ge(pn.value, (e) => (m(), u("tr", { key: e.id }, [
						d("td", null, g(e.name), 1),
						d("td", null, [p(i, { tone: "info" }, {
							default: v(() => [f(g(_e(te)(e)), 1)]),
							_: 2
						}, 1024)]),
						d("td", null, [p(i, { tone: e.pin_hash === null ? "neutral" : "success" }, {
							default: v(() => [f(g(e.pin_hash === null ? "No PIN" : "Has PIN"), 1)]),
							_: 2
						}, 1032, ["tone"])]),
						d("td", null, [d("div", $e, [
							p(a, {
								variant: "ghost",
								size: "sm",
								"aria-label": `Edit profile ${e.name}`,
								onClick: (t) => Cn(e)
							}, {
								default: v(() => [...t[60] ||= [f(" Edit ", -1)]]),
								_: 1
							}, 8, ["aria-label", "onClick"]),
							p(a, {
								variant: "ghost",
								size: "sm",
								"aria-label": `Set PIN for ${e.name}`,
								onClick: (t) => On(e)
							}, {
								default: v(() => [...t[61] ||= [f(" Set PIN ", -1)]]),
								_: 1
							}, 8, ["aria-label", "onClick"]),
							e.pin_hash === null ? l("", !0) : (m(), c(a, {
								key: 0,
								variant: "ghost",
								size: "sm",
								"aria-label": `Clear PIN for ${e.name}`,
								onClick: (t) => jn(e)
							}, {
								default: v(() => [...t[62] ||= [f(" Clear PIN ", -1)]]),
								_: 1
							}, 8, ["aria-label", "onClick"])),
							p(a, {
								variant: "ghost",
								size: "sm",
								"data-testid": "users-parental",
								"aria-label": `Parental controls for ${e.name}`,
								onClick: (t) => zt(e)
							}, {
								default: v(() => [...t[63] ||= [f(" Controls ", -1)]]),
								_: 1
							}, 8, ["aria-label", "onClick"]),
							p(a, {
								variant: "ghost",
								size: "sm",
								"aria-label": `Delete profile ${e.name}`,
								onClick: (t) => G.value = e
							}, {
								default: v(() => [...t[64] ||= [f(" Delete ", -1)]]),
								_: 1
							}, 8, ["aria-label", "onClick"])
						])])
					]))), 128))])])])),
					bn.value ? (m(), u("div", et, [d("h3", tt, g(V.value ? "Edit profile" : "Add profile"), 1), d("form", {
						class: "admin-users__form",
						onSubmit: ye(Tn, ["prevent"])
					}, [
						d("label", nt, [
							t[66] ||= d("span", { class: "admin-users__label" }, "Name", -1),
							y(d("input", {
								"onUpdate:modelValue": t[11] ||= (e) => H.value = e,
								type: "text",
								class: "admin-users__input",
								autocomplete: "off",
								"aria-invalid": W.value ? "true" : void 0
							}, null, 8, rt), [[_, H.value]]),
							W.value ? (m(), u("span", it, g(W.value), 1)) : l("", !0)
						]),
						d("label", at, [t[67] ||= d("span", { class: "admin-users__label" }, "Rating", -1), p(se, {
							"model-value": U.value,
							options: Bt.value,
							label: "Rating",
							"onUpdate:modelValue": t[12] ||= (e) => U.value = String(e)
						}, null, 8, ["model-value", "options"])]),
						d("div", ot, [p(a, {
							variant: "ghost",
							size: "sm",
							onClick: wn
						}, {
							default: v(() => [...t[68] ||= [f("Cancel", -1)]]),
							_: 1
						}), p(a, {
							type: "submit",
							variant: "solid",
							size: "sm",
							loading: xn.value
						}, {
							default: v(() => [f(g(V.value ? "Save" : "Create"), 1)]),
							_: 1
						}, 8, ["loading"])])
					], 32)])) : l("", !0),
					G.value ? (m(), u("div", st, [d("p", null, [
						t[69] ||= f(" Delete profile ", -1),
						d("strong", null, g(G.value.name), 1),
						t[70] ||= f("? This cannot be undone. ", -1)
					]), d("div", ct, [p(a, {
						variant: "ghost",
						size: "sm",
						onClick: t[13] ||= (e) => G.value = null
					}, {
						default: v(() => [...t[71] ||= [f("Cancel", -1)]]),
						_: 1
					}), p(a, {
						variant: "danger",
						size: "sm",
						onClick: En
					}, {
						default: v(() => [...t[72] ||= [f("Delete", -1)]]),
						_: 1
					})])])) : l("", !0),
					K.value ? (m(), u("div", lt, [d("h3", ut, "Set PIN — " + g(K.value.name), 1), d("form", {
						class: "admin-users__form",
						onSubmit: ye(An, ["prevent"])
					}, [d("label", dt, [
						t[73] ||= d("span", { class: "admin-users__label" }, "PIN (4 or 6 digits)", -1),
						y(d("input", {
							"onUpdate:modelValue": t[14] ||= (e) => q.value = e,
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
						}, null, 8, ft), [[_, q.value]]),
						J.value ? (m(), u("span", pt, g(J.value), 1)) : l("", !0)
					]), d("div", mt, [p(a, {
						variant: "ghost",
						size: "sm",
						onClick: kn
					}, {
						default: v(() => [...t[74] ||= [f("Cancel", -1)]]),
						_: 1
					}), p(a, {
						type: "submit",
						variant: "solid",
						size: "sm",
						loading: Dn.value
					}, {
						default: v(() => [...t[75] ||= [f("Set PIN", -1)]]),
						_: 1
					}, 8, ["loading"])])], 32)])) : l("", !0)
				], 64))]),
				_: 1
			}, 8, ["modelValue", "title"]),
			p(o, {
				modelValue: Vn.value,
				"onUpdate:modelValue": t[20] ||= (e) => Vn.value = e,
				title: Bn.value
			}, {
				footer: v(() => [p(a, {
					variant: "ghost",
					size: "sm",
					onClick: qn
				}, {
					default: v(() => [...t[88] ||= [f("Cancel", -1)]]),
					_: 1
				}), p(a, {
					type: "submit",
					form: "admin-relay-form",
					variant: "solid",
					size: "sm",
					loading: Pn.value,
					disabled: !X.value
				}, {
					default: v(() => [...t[89] ||= [f(" Save ", -1)]]),
					_: 1
				}, 8, ["loading", "disabled"])]),
				default: v(() => [Nn.value ? (m(), u("div", ht, [p(le, {
					variant: "text",
					lines: 4
				})])) : X.value ? (m(), u("form", {
					key: 1,
					id: "admin-relay-form",
					class: "admin-users__relay",
					onSubmit: ye(Jn, ["prevent"])
				}, [d("div", gt, [
					t[77] ||= d("h3", { class: "admin-users__subform-title" }, "Bandwidth throttle", -1),
					t[78] ||= d("p", { class: "admin-users__relay-note" }, [
						f(" A hard cap on the relay stream rate (not a monthly total). The default is 3 Mbps; "),
						d("strong", null, "Unlimited"),
						f(" turns the throttle off for this user. ")
					], -1),
					d("label", _t, [t[76] ||= d("span", { class: "admin-users__label" }, "Throttle", -1), p(se, {
						"model-value": Fn.value,
						options: Mn.value,
						label: "Throttle",
						"onUpdate:modelValue": t[16] ||= (e) => Fn.value = Number(e)
					}, null, 8, ["model-value", "options"])])
				]), d("div", vt, [
					t[87] ||= d("h3", { class: "admin-users__subform-title" }, "Monthly quota", -1),
					d("p", yt, [
						t[79] ||= f(" Per-calendar-month byte caps and a concurrent-stream cap. Enter ", -1),
						t[80] ||= d("strong", null, "0", -1),
						t[81] ||= f(" for unlimited. Used this period: ", -1),
						d("strong", null, g(Gn(X.value.bytes_in)), 1),
						t[82] ||= f(" down / ", -1),
						d("strong", null, g(Gn(X.value.bytes_out)), 1),
						t[83] ||= f(" up. ", -1)
					]),
					d("label", bt, [
						t[84] ||= d("span", { class: "admin-users__label" }, "Download cap (GiB, 0 = unlimited)", -1),
						y(d("input", {
							"onUpdate:modelValue": t[17] ||= (e) => Z.value = e,
							type: "number",
							min: "0",
							step: "0.1",
							class: "admin-users__input",
							inputmode: "decimal",
							"aria-invalid": In.value ? "true" : void 0
						}, null, 8, xt), [[_, Z.value]]),
						In.value ? (m(), u("span", St, g(In.value), 1)) : l("", !0)
					]),
					d("label", Ct, [
						t[85] ||= d("span", { class: "admin-users__label" }, "Upload cap (GiB, 0 = unlimited)", -1),
						y(d("input", {
							"onUpdate:modelValue": t[18] ||= (e) => Q.value = e,
							type: "number",
							min: "0",
							step: "0.1",
							class: "admin-users__input",
							inputmode: "decimal",
							"aria-invalid": Ln.value ? "true" : void 0
						}, null, 8, wt), [[_, Q.value]]),
						Ln.value ? (m(), u("span", Tt, g(Ln.value), 1)) : l("", !0)
					]),
					d("label", Et, [
						t[86] ||= d("span", { class: "admin-users__label" }, "Max concurrent streams (0 = unlimited)", -1),
						y(d("input", {
							"onUpdate:modelValue": t[19] ||= (e) => $.value = e,
							type: "number",
							min: "0",
							max: "1000",
							step: "1",
							class: "admin-users__input",
							inputmode: "numeric",
							"aria-invalid": Rn.value ? "true" : void 0
						}, null, 8, Dt), [[_, $.value]]),
						Rn.value ? (m(), u("span", Ot, g(Rn.value), 1)) : l("", !0)
					])
				])], 32)) : l("", !0)]),
				_: 1
			}, 8, ["modelValue", "title"])
		]));
	}
}), [["__scopeId", "data-v-1eb73712"]]);
export { Nt as default };

//# sourceMappingURL=UsersPage-D8DkRPy7.js.map