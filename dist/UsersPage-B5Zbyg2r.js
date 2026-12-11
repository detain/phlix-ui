import { t as e } from "./client-CK5-Gw7N.js";
import { d as t, h as n, n as r, p as ee, s as te, t as ne } from "./users-3eI_3Jnp.js";
import { t as re } from "./useToastStore-C4gUSEOn.js";
import { r as i } from "./wireErrors-DheLYjp4.js";
import { t as ie } from "./Badge-WI8cqfTf.js";
import { t as ae } from "./PageHint-DW6JDPyw.js";
import { t as oe } from "./helpLinks-BiOTyPos.js";
import { t as a } from "./Button-vXcAhJq4.js";
import { t as o } from "./Modal-B8-acZLs.js";
import { t as se } from "./Select-DVYWeYbz.js";
import { t as ce } from "./Switch-Fjrzr4Hv.js";
import { t as le } from "./Skeleton-hadcC6aV.js";
import { t as ue } from "./EmptyState-BkTKUlNZ.js";
import { f as de } from "./messages-CJrHtZON.js";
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
}, kt = 5, At = "Couldn’t load users", jt = 1024 ** 3, Mt = 0x4000000000000, Nt = 1e3, Pt = /*#__PURE__*/ de(/* @__PURE__ */ pe({
	__name: "UsersPage",
	props: { client: {} },
	setup(de) {
		let pe = de, Pt = me("apiBase", ""), Ft = s(() => typeof Pt == "string" ? Pt : Pt?.value ?? ""), b = new ne(pe.client ?? new e({ baseUrl: Ft.value })), x = re(), S = me("phlixConfig", null), It = s(() => S?.app === "hub"), Lt = be(), Rt = s(() => S?.routerBase ?? "/app");
		function zt(e) {
			Lt && Lt.push(`${Rt.value}/parental?profile=${e.id}`);
		}
		let Bt = s(() => te.map((e) => ({
			value: e.value,
			label: e.label
		}))), Vt = h([]), Ht = h(!0), C = h(null);
		async function w() {
			Ht.value = !0, C.value = null;
			try {
				Vt.value = await b.list();
			} catch (e) {
				C.value = i(e, At, S?.locale), x.error(C.value);
			} finally {
				Ht.value = !1;
			}
		}
		function T(e) {
			return e.status ?? "active";
		}
		let Ut = s(() => Vt.value.filter((e) => T(e) === "pending")), Wt = {
			pending: "Pending",
			active: "Active",
			disabled: "Disabled"
		}, Gt = {
			pending: "warning",
			active: "success",
			disabled: "neutral"
		};
		function Kt(e) {
			return Wt[T(e)];
		}
		function qt(e) {
			return Gt[T(e)];
		}
		async function Jt(e) {
			try {
				await b.approve(e.id), x.success(`${e.username} approved.`), await w();
			} catch (e) {
				x.error(i(e, "Couldn’t approve user.", S?.locale));
			}
		}
		let E = h(null);
		async function Yt() {
			let e = E.value;
			if (e) try {
				await b.disable(e.id), x.success(`${e.username} disabled.`), E.value = null, await w();
			} catch (e) {
				x.error(i(e, "Couldn’t disable user.", S?.locale)), E.value = null;
			}
		}
		let D = h(null);
		async function Xt() {
			let e = D.value;
			if (e) try {
				await b.reject(e.id), x.success(`${e.username}'s signup rejected.`), D.value = null, await w();
			} catch (e) {
				x.error(i(e, "Couldn’t reject user.", S?.locale)), D.value = null;
			}
		}
		let Zt = h(!1), O = h(null), k = h(""), A = h(""), j = h(""), M = h(!1), Qt = h(!1), N = h(null), P = h(null), F = h(null), $t = /^[^\s@]+@[^\s@]+$/;
		function en() {
			N.value = null, P.value = null, F.value = null;
		}
		ve(k, () => {
			N.value = null;
		}), ve(A, () => {
			P.value = null;
		}), ve(j, () => {
			F.value = null;
		});
		function tn() {
			en();
			let e = O.value, t = !0;
			return k.value.trim() || (N.value = "Username is required.", t = !1), A.value.trim() ? $t.test(A.value.trim()) || (P.value = "Enter a valid email address.", t = !1) : (P.value = "Email is required.", t = !1), e || (j.value ? j.value.length < 8 && (F.value = "Password must be at least 8 characters.", t = !1) : (F.value = "Password is required for new users.", t = !1)), t;
		}
		let nn = s(() => O.value ? `Edit user — ${O.value.username}` : "Add user");
		function rn() {
			O.value = null, k.value = "", A.value = "", j.value = "", M.value = !1, en(), Zt.value = !0;
		}
		function an(e) {
			O.value = e, k.value = e.username, A.value = e.email, j.value = "", M.value = e.is_admin, en(), Zt.value = !0;
		}
		function on() {
			Zt.value = !1, O.value = null, en();
		}
		async function sn() {
			if (!tn()) {
				x.error("Fix the highlighted values before saving.");
				return;
			}
			let e = O.value;
			Qt.value = !0;
			try {
				if (e) {
					let t = {
						username: k.value,
						email: A.value
					};
					if (j.value && (t.password = j.value), await b.update(e.id, t), e.is_admin !== M.value) try {
						await b.setAdmin(e.id, M.value);
					} catch (e) {
						x.error(i(e, "Profile saved, but the admin flag change failed.", S?.locale)), on(), await w();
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
				on(), await w();
			} catch (e) {
				x.error(i(e, "Couldn’t save user.", S?.locale));
			} finally {
				Qt.value = !1;
			}
		}
		let I = h(null), cn = h(!1);
		async function ln() {
			let e = I.value;
			if (e && !cn.value) {
				cn.value = !0;
				try {
					await b.remove(e.id), x.success("User deleted."), I.value = null, await w();
				} catch (e) {
					x.error(i(e, "Couldn’t delete user.", S?.locale)), I.value = null;
				} finally {
					cn.value = !1;
				}
			}
		}
		async function un(e, t) {
			try {
				await b.setAdmin(e.id, t), x.success(t ? "User promoted to admin." : "Admin status removed."), await w();
			} catch (e) {
				x.error(i(e, "Couldn’t update admin status.", S?.locale));
			}
		}
		let L = h(null), R = h(null);
		async function dn(e) {
			L.value = e, R.value = null;
			try {
				R.value = await b.resetPassword(e.id);
			} catch (e) {
				x.error(i(e, "Couldn’t reset password.", S?.locale)), L.value = null;
			}
		}
		function fn() {
			L.value = null, R.value = null;
		}
		async function pn() {
			let e = R.value;
			if (e) try {
				await navigator.clipboard.writeText(e.new_password), x.success("Password copied to clipboard.");
			} catch {
				x.error("Couldn’t copy to clipboard.");
			}
		}
		let z = h(null), mn = h([]), hn = h(!1), gn = s(() => z.value ? `Profiles — ${z.value.username}` : "Profiles"), _n = s({
			get: () => z.value !== null,
			set: (e) => {
				e || xn();
			}
		}), vn = s(() => mn.value.length >= kt);
		async function yn(e) {
			hn.value = !0;
			try {
				mn.value = await b.listProfiles(e);
			} catch (e) {
				x.error(i(e, "Couldn’t load profiles.", S?.locale));
			} finally {
				hn.value = !1;
			}
		}
		async function bn(e) {
			z.value = e, await yn(e.id);
		}
		function xn() {
			z.value = null, mn.value = [], En(), W.value = null, Mn();
		}
		let Sn = h(!1), B = h(null), V = h(""), H = h("G"), Cn = h(!1), U = h(null);
		function wn() {
			B.value = null, V.value = "", H.value = "G", U.value = null, Sn.value = !0;
		}
		function Tn(e) {
			B.value = e, V.value = e.name, H.value = n(e) ?? "G", U.value = null, Sn.value = !0;
		}
		function En() {
			Sn.value = !1, B.value = null, V.value = "", H.value = "G", U.value = null;
		}
		async function Dn() {
			let e = z.value;
			if (e) {
				if (U.value = null, !V.value.trim()) U.value = "Profile name is required.", x.error("Fix the highlighted values before saving.");
				else {
					Cn.value = !0;
					try {
						if (B.value) {
							let e = {
								name: V.value,
								rating: H.value
							};
							await b.updateProfile(B.value.id, e), x.success("Profile updated.");
						} else {
							if (vn.value) {
								x.error("A maximum of 5 profiles is allowed.");
								return;
							}
							let t = {
								name: V.value,
								rating: H.value
							};
							await b.createProfile(e.id, t), x.success("Profile created.");
						}
						En(), await yn(e.id);
					} catch (e) {
						x.error(i(e, "Couldn’t save profile.", S?.locale));
					} finally {
						Cn.value = !1;
					}
				}
			}
		}
		let W = h(null);
		async function On() {
			let e = z.value, t = W.value;
			if (e && t) try {
				await b.removeProfile(t.id), x.success("Profile deleted."), W.value = null, await yn(e.id);
			} catch (e) {
				x.error(i(e, "Couldn’t delete profile.", S?.locale)), W.value = null;
			}
		}
		let kn = h(null), G = h(""), An = h(!1), K = h(null);
		function jn(e) {
			kn.value = e, G.value = "", K.value = null;
		}
		function Mn() {
			kn.value = null, G.value = "", K.value = null;
		}
		async function Nn() {
			let e = z.value, t = kn.value;
			if (e && t) {
				if (K.value = null, !/^\d{4}$/.test(G.value) && !/^\d{6}$/.test(G.value)) K.value = "PIN must be 4 or 6 digits.", x.error("Fix the highlighted values before saving.");
				else {
					An.value = !0;
					try {
						await b.setPin(t.id, G.value), x.success("PIN set."), Mn(), await yn(e.id);
					} catch (e) {
						x.error(i(e, "Couldn’t set PIN.", S?.locale));
					} finally {
						An.value = !1;
					}
				}
			}
		}
		async function Pn(e) {
			let t = z.value;
			if (t) try {
				await b.clearPin(e.id), x.success("PIN cleared."), await yn(t.id);
			} catch (e) {
				x.error(i(e, "Couldn’t clear PIN.", S?.locale));
			}
		}
		let Fn = s(() => t.map((e) => ({
			value: e.value,
			label: e.label
		}))), q = h(null), In = h(!1), Ln = h(!1), J = h(null), Y = h(r), X = h("0"), Z = h("0"), Q = h("0"), Rn = h(null), zn = h(null), $ = h(null), Bn = h({
			quotaInGiB: "0",
			quotaOutGiB: "0",
			maxStreams: "0"
		}), Vn = s(() => q.value ? `Relay limits — ${q.value.username}` : "Relay limits"), Hn = s({
			get: () => q.value !== null,
			set: (e) => {
				e || Jn();
			}
		});
		function Un(e) {
			return e ? String(Number((e / jt).toFixed(6))) : "0";
		}
		function Wn(e) {
			let t = typeof e == "number" ? e : Number(e);
			if (!Number.isFinite(t) || t < 0) return null;
			let n = Math.round(t * jt);
			return n > Mt ? null : n;
		}
		function Gn(e) {
			let t = typeof e == "number" ? e : Number(e);
			return !Number.isInteger(t) || t < 0 || t > Nt ? null : t;
		}
		function Kn(e) {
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
		async function qn(e) {
			q.value = e, J.value = null, Rn.value = null, zn.value = null, $.value = null, In.value = !0;
			try {
				let t = await b.getBandwidth(e.id);
				J.value = t, Y.value = t.throttle_bps, X.value = Un(t.quota_bytes_in), Z.value = Un(t.quota_bytes_out), Q.value = String(t.max_concurrent_streams), Bn.value = {
					quotaInGiB: String(X.value),
					quotaOutGiB: String(Z.value),
					maxStreams: String(Q.value)
				};
			} catch (e) {
				x.error(i(e, "Couldn’t load relay limits.", S?.locale)), q.value = null;
			} finally {
				In.value = !1;
			}
		}
		function Jn() {
			q.value = null, J.value = null;
		}
		async function Yn() {
			let e = q.value, t = J.value;
			if (!e || !t) return;
			let n = Wn(X.value), r = Wn(Z.value), ee = Gn(Q.value);
			if (Rn.value = n === null ? "Non-negative GiB, ≤ 1 PiB (0 = unlimited)." : null, zn.value = r === null ? "Non-negative GiB, ≤ 1 PiB (0 = unlimited)." : null, $.value = ee === null ? "A whole number 0–1000 (0 = unlimited)." : null, n === null || r === null || ee === null) {
				x.error("Fix the highlighted values before saving.");
				return;
			}
			let te = Bn.value, ne = Y.value !== t.throttle_bps, re = String(X.value) !== te.quotaInGiB || String(Z.value) !== te.quotaOutGiB || String(Q.value) !== te.maxStreams;
			if (!ne && !re) x.error("No changes to save.");
			else {
				Ln.value = !0;
				try {
					if (ne && await b.setThrottle(e.id, Y.value), re) {
						let t = {
							quota_bytes_in: n,
							quota_bytes_out: r,
							max_concurrent_streams: ee
						};
						await b.setQuota(e.id, t);
					}
					x.success("Relay limits saved."), Jn();
				} catch (e) {
					x.error(i(e, "Couldn’t save relay limits.", S?.locale));
				} finally {
					Ln.value = !1;
				}
			}
		}
		return he(w), (e, t) => (m(), u("section", xe, [
			d("header", Se, [t[22] ||= d("h1", {
				id: "users-heading",
				class: "admin-users__title"
			}, "Users", -1), p(a, {
				variant: "solid",
				size: "sm",
				"left-icon": "plus",
				onClick: rn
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
					d("strong", null, "Set admin", -1),
					f(" / ", -1),
					d("strong", null, "Demote", -1),
					f(" toggles admin rights, ", -1),
					d("strong", null, "Reset password", -1),
					f(" issues a new one, and ", -1),
					d("strong", null, "Profiles", -1),
					f(" manages a user’s watch profiles and their optional PINs. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			Ht.value ? (m(), u("div", Ce, [p(le, {
				variant: "text",
				lines: 6
			})])) : C.value ? (m(), c(ue, {
				key: 1,
				icon: "alert",
				title: At,
				description: C.value && C.value !== At ? C.value : void 0
			}, {
				actions: v(() => [p(a, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: w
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
					onClick: rn
				}, {
					default: v(() => [...t[25] ||= [f("Add user", -1)]]),
					_: 1
				})]),
				_: 1
			})) : (m(), u(fe, { key: 3 }, [Ut.value.length > 0 ? (m(), u("section", we, [d("h2", Te, [t[26] ||= f(" Pending approval ", -1), p(ie, { tone: "warning" }, {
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
					onClick: (t) => D.value = e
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
				d("td", null, [p(ie, { tone: e.is_admin ? "accent" : "neutral" }, {
					default: v(() => [f(g(e.is_admin ? "Admin" : "User"), 1)]),
					_: 2
				}, 1032, ["tone"])]),
				d("td", null, [p(ie, { tone: qt(e) }, {
					default: v(() => [f(g(Kt(e)), 1)]),
					_: 2
				}, 1032, ["tone"])]),
				d("td", Me, g(e.created_at.slice(0, 10)), 1),
				d("td", null, [d("div", Ne, [
					T(e) === "pending" ? (m(), c(a, {
						key: 0,
						variant: "solid",
						size: "sm",
						"aria-label": `Approve ${e.username}`,
						onClick: (t) => Jt(e)
					}, {
						default: v(() => [...t[30] ||= [f(" Approve ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"])) : T(e) === "disabled" ? (m(), c(a, {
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
						onClick: (t) => E.value = e
					}, {
						default: v(() => [...t[32] ||= [f(" Disable ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"])),
					T(e) === "pending" ? (m(), c(a, {
						key: 3,
						variant: "ghost",
						size: "sm",
						"aria-label": `Reject ${e.username}`,
						onClick: (t) => D.value = e
					}, {
						default: v(() => [...t[33] ||= [f(" Reject ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"])) : l("", !0),
					p(a, {
						variant: "ghost",
						size: "sm",
						"aria-label": `Edit ${e.username}`,
						onClick: (t) => an(e)
					}, {
						default: v(() => [...t[34] ||= [f(" Edit ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"]),
					p(a, {
						variant: "ghost",
						size: "sm",
						"aria-label": `${e.is_admin ? "Demote" : "Promote"} ${e.username}`,
						onClick: (t) => un(e, !e.is_admin)
					}, {
						default: v(() => [f(g(e.is_admin ? "Demote" : "Set admin"), 1)]),
						_: 2
					}, 1032, ["aria-label", "onClick"]),
					p(a, {
						variant: "ghost",
						size: "sm",
						"aria-label": `Reset password for ${e.username}`,
						onClick: (t) => dn(e)
					}, {
						default: v(() => [...t[35] ||= [f(" Reset password ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"]),
					p(a, {
						variant: "ghost",
						size: "sm",
						"aria-label": `Manage profiles for ${e.username}`,
						onClick: (t) => bn(e)
					}, {
						default: v(() => [...t[36] ||= [f(" Profiles ", -1)]]),
						_: 1
					}, 8, ["aria-label", "onClick"]),
					It.value ? (m(), c(a, {
						key: 4,
						variant: "ghost",
						size: "sm",
						"aria-label": `Relay limits for ${e.username}`,
						onClick: (t) => qn(e)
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
				modelValue: Zt.value,
				"onUpdate:modelValue": t[4] ||= (e) => Zt.value = e,
				title: nn.value,
				onClose: on
			}, {
				footer: v(() => [p(a, {
					variant: "ghost",
					size: "sm",
					onClick: on
				}, {
					default: v(() => [...t[42] ||= [f("Cancel", -1)]]),
					_: 1
				}), p(a, {
					type: "submit",
					form: "admin-user-form",
					variant: "solid",
					size: "sm",
					loading: Qt.value
				}, {
					default: v(() => [f(g(O.value ? "Save" : "Create"), 1)]),
					_: 1
				}, 8, ["loading"])]),
				default: v(() => [d("form", {
					id: "admin-user-form",
					class: "admin-users__form",
					onSubmit: ye(sn, ["prevent"])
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
					loading: cn.value,
					onClick: ln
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
				"model-value": E.value !== null,
				title: "Disable user",
				size: "sm",
				"onUpdate:modelValue": t[8] ||= (e) => E.value = null
			}, {
				footer: v(() => [p(a, {
					variant: "ghost",
					size: "sm",
					onClick: t[7] ||= (e) => E.value = null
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
					d("strong", null, g(E.value?.username), 1),
					t[48] ||= f("? They will be signed out and blocked from signing in until re-enabled. ", -1)
				])]),
				_: 1
			}, 8, ["model-value"]),
			p(o, {
				"model-value": D.value !== null,
				title: "Reject signup",
				size: "sm",
				"onUpdate:modelValue": t[10] ||= (e) => D.value = null
			}, {
				footer: v(() => [p(a, {
					variant: "ghost",
					size: "sm",
					onClick: t[9] ||= (e) => D.value = null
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
					d("strong", null, g(D.value?.username), 1),
					t[52] ||= f("'s signup request? This removes the pending account. ", -1)
				])]),
				_: 1
			}, 8, ["model-value"]),
			p(o, {
				"model-value": L.value !== null,
				title: L.value ? `Reset password — ${L.value.username}` : "Reset password",
				"onUpdate:modelValue": fn
			}, {
				footer: v(() => [p(a, {
					variant: "solid",
					size: "sm",
					onClick: fn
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
					onClick: pn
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
				modelValue: _n.value,
				"onUpdate:modelValue": t[15] ||= (e) => _n.value = e,
				title: gn.value,
				size: "lg"
			}, {
				default: v(() => [hn.value ? (m(), u("div", Ye, [p(le, {
					variant: "text",
					lines: 4
				})])) : (m(), u(fe, { key: 1 }, [
					d("div", Xe, [p(a, {
						variant: "outline",
						size: "sm",
						"left-icon": "plus",
						disabled: vn.value,
						"aria-label": "Add profile",
						onClick: wn
					}, {
						default: v(() => [f(" Add profile" + g(vn.value ? " (max 5)" : ""), 1)]),
						_: 1
					}, 8, ["disabled"])]),
					mn.value.length === 0 ? (m(), c(ue, {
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
					])], -1), d("tbody", null, [(m(!0), u(fe, null, ge(mn.value, (e) => (m(), u("tr", { key: e.id }, [
						d("td", null, g(e.name), 1),
						d("td", null, [p(ie, { tone: "info" }, {
							default: v(() => [f(g(_e(ee)(e)), 1)]),
							_: 2
						}, 1024)]),
						d("td", null, [p(ie, { tone: e.pin_hash === null ? "neutral" : "success" }, {
							default: v(() => [f(g(e.pin_hash === null ? "No PIN" : "Has PIN"), 1)]),
							_: 2
						}, 1032, ["tone"])]),
						d("td", null, [d("div", $e, [
							p(a, {
								variant: "ghost",
								size: "sm",
								"aria-label": `Edit profile ${e.name}`,
								onClick: (t) => Tn(e)
							}, {
								default: v(() => [...t[60] ||= [f(" Edit ", -1)]]),
								_: 1
							}, 8, ["aria-label", "onClick"]),
							p(a, {
								variant: "ghost",
								size: "sm",
								"aria-label": `Set PIN for ${e.name}`,
								onClick: (t) => jn(e)
							}, {
								default: v(() => [...t[61] ||= [f(" Set PIN ", -1)]]),
								_: 1
							}, 8, ["aria-label", "onClick"]),
							e.pin_hash === null ? l("", !0) : (m(), c(a, {
								key: 0,
								variant: "ghost",
								size: "sm",
								"aria-label": `Clear PIN for ${e.name}`,
								onClick: (t) => Pn(e)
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
								onClick: (t) => W.value = e
							}, {
								default: v(() => [...t[64] ||= [f(" Delete ", -1)]]),
								_: 1
							}, 8, ["aria-label", "onClick"])
						])])
					]))), 128))])])])),
					Sn.value ? (m(), u("div", et, [d("h3", tt, g(B.value ? "Edit profile" : "Add profile"), 1), d("form", {
						class: "admin-users__form",
						onSubmit: ye(Dn, ["prevent"])
					}, [
						d("label", nt, [
							t[66] ||= d("span", { class: "admin-users__label" }, "Name", -1),
							y(d("input", {
								"onUpdate:modelValue": t[11] ||= (e) => V.value = e,
								type: "text",
								class: "admin-users__input",
								autocomplete: "off",
								"aria-invalid": U.value ? "true" : void 0
							}, null, 8, rt), [[_, V.value]]),
							U.value ? (m(), u("span", it, g(U.value), 1)) : l("", !0)
						]),
						d("label", at, [t[67] ||= d("span", { class: "admin-users__label" }, "Rating", -1), p(se, {
							"model-value": H.value,
							options: Bt.value,
							label: "Rating",
							"onUpdate:modelValue": t[12] ||= (e) => H.value = String(e)
						}, null, 8, ["model-value", "options"])]),
						d("div", ot, [p(a, {
							variant: "ghost",
							size: "sm",
							onClick: En
						}, {
							default: v(() => [...t[68] ||= [f("Cancel", -1)]]),
							_: 1
						}), p(a, {
							type: "submit",
							variant: "solid",
							size: "sm",
							loading: Cn.value
						}, {
							default: v(() => [f(g(B.value ? "Save" : "Create"), 1)]),
							_: 1
						}, 8, ["loading"])])
					], 32)])) : l("", !0),
					W.value ? (m(), u("div", st, [d("p", null, [
						t[69] ||= f(" Delete profile ", -1),
						d("strong", null, g(W.value.name), 1),
						t[70] ||= f("? This cannot be undone. ", -1)
					]), d("div", ct, [p(a, {
						variant: "ghost",
						size: "sm",
						onClick: t[13] ||= (e) => W.value = null
					}, {
						default: v(() => [...t[71] ||= [f("Cancel", -1)]]),
						_: 1
					}), p(a, {
						variant: "danger",
						size: "sm",
						onClick: On
					}, {
						default: v(() => [...t[72] ||= [f("Delete", -1)]]),
						_: 1
					})])])) : l("", !0),
					kn.value ? (m(), u("div", lt, [d("h3", ut, "Set PIN — " + g(kn.value.name), 1), d("form", {
						class: "admin-users__form",
						onSubmit: ye(Nn, ["prevent"])
					}, [d("label", dt, [
						t[73] ||= d("span", { class: "admin-users__label" }, "PIN (4 or 6 digits)", -1),
						y(d("input", {
							"onUpdate:modelValue": t[14] ||= (e) => G.value = e,
							type: "password",
							class: "admin-users__input",
							inputmode: "numeric",
							autocomplete: "new-password",
							"data-lpignore": "true",
							"data-1p-ignore": "",
							"data-bwignore": "",
							"data-form-type": "other",
							placeholder: "1234 or 123456",
							"aria-invalid": K.value ? "true" : void 0
						}, null, 8, ft), [[_, G.value]]),
						K.value ? (m(), u("span", pt, g(K.value), 1)) : l("", !0)
					]), d("div", mt, [p(a, {
						variant: "ghost",
						size: "sm",
						onClick: Mn
					}, {
						default: v(() => [...t[74] ||= [f("Cancel", -1)]]),
						_: 1
					}), p(a, {
						type: "submit",
						variant: "solid",
						size: "sm",
						loading: An.value
					}, {
						default: v(() => [...t[75] ||= [f("Set PIN", -1)]]),
						_: 1
					}, 8, ["loading"])])], 32)])) : l("", !0)
				], 64))]),
				_: 1
			}, 8, ["modelValue", "title"]),
			p(o, {
				modelValue: Hn.value,
				"onUpdate:modelValue": t[20] ||= (e) => Hn.value = e,
				title: Vn.value
			}, {
				footer: v(() => [p(a, {
					variant: "ghost",
					size: "sm",
					onClick: Jn
				}, {
					default: v(() => [...t[88] ||= [f("Cancel", -1)]]),
					_: 1
				}), p(a, {
					type: "submit",
					form: "admin-relay-form",
					variant: "solid",
					size: "sm",
					loading: Ln.value,
					disabled: !J.value
				}, {
					default: v(() => [...t[89] ||= [f(" Save ", -1)]]),
					_: 1
				}, 8, ["loading", "disabled"])]),
				default: v(() => [In.value ? (m(), u("div", ht, [p(le, {
					variant: "text",
					lines: 4
				})])) : J.value ? (m(), u("form", {
					key: 1,
					id: "admin-relay-form",
					class: "admin-users__relay",
					onSubmit: ye(Yn, ["prevent"])
				}, [d("div", gt, [
					t[77] ||= d("h3", { class: "admin-users__subform-title" }, "Bandwidth throttle", -1),
					t[78] ||= d("p", { class: "admin-users__relay-note" }, [
						f(" A hard cap on the relay stream rate (not a monthly total). The default is 3 Mbps; "),
						d("strong", null, "Unlimited"),
						f(" turns the throttle off for this user. ")
					], -1),
					d("label", _t, [t[76] ||= d("span", { class: "admin-users__label" }, "Throttle", -1), p(se, {
						"model-value": Y.value,
						options: Fn.value,
						label: "Throttle",
						"onUpdate:modelValue": t[16] ||= (e) => Y.value = Number(e)
					}, null, 8, ["model-value", "options"])])
				]), d("div", vt, [
					t[87] ||= d("h3", { class: "admin-users__subform-title" }, "Monthly quota", -1),
					d("p", yt, [
						t[79] ||= f(" Per-calendar-month byte caps and a concurrent-stream cap. Enter ", -1),
						t[80] ||= d("strong", null, "0", -1),
						t[81] ||= f(" for unlimited. Used this period: ", -1),
						d("strong", null, g(Kn(J.value.bytes_in)), 1),
						t[82] ||= f(" down / ", -1),
						d("strong", null, g(Kn(J.value.bytes_out)), 1),
						t[83] ||= f(" up. ", -1)
					]),
					d("label", bt, [
						t[84] ||= d("span", { class: "admin-users__label" }, "Download cap (GiB, 0 = unlimited)", -1),
						y(d("input", {
							"onUpdate:modelValue": t[17] ||= (e) => X.value = e,
							type: "number",
							min: "0",
							step: "0.1",
							class: "admin-users__input",
							inputmode: "decimal",
							"aria-invalid": Rn.value ? "true" : void 0
						}, null, 8, xt), [[_, X.value]]),
						Rn.value ? (m(), u("span", St, g(Rn.value), 1)) : l("", !0)
					]),
					d("label", Ct, [
						t[85] ||= d("span", { class: "admin-users__label" }, "Upload cap (GiB, 0 = unlimited)", -1),
						y(d("input", {
							"onUpdate:modelValue": t[18] ||= (e) => Z.value = e,
							type: "number",
							min: "0",
							step: "0.1",
							class: "admin-users__input",
							inputmode: "decimal",
							"aria-invalid": zn.value ? "true" : void 0
						}, null, 8, wt), [[_, Z.value]]),
						zn.value ? (m(), u("span", Tt, g(zn.value), 1)) : l("", !0)
					]),
					d("label", Et, [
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
						}, null, 8, Dt), [[_, Q.value]]),
						$.value ? (m(), u("span", Ot, g($.value), 1)) : l("", !0)
					])
				])], 32)) : l("", !0)]),
				_: 1
			}, 8, ["modelValue", "title"])
		]));
	}
}), [["__scopeId", "data-v-31275356"]]);
export { Pt as default };

//# sourceMappingURL=UsersPage-B5Zbyg2r.js.map