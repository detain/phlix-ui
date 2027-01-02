import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as ee, normalizeStyle as te, onMounted as ne, openBlock as l, ref as u, renderList as d, toDisplayString as f, unref as p, watch as re, withCtx as m, withModifiers as h } from "vue";
import { useRouter as ie } from "vue-router";
import { n as ae } from "./useApiBase-BXD5Hbq6.js";
import { t as oe } from "./useImageSrc-CaP_4WBe.js";
import { n as se } from "./useMessages-jvpG1uPT.js";
import { t as ce } from "./client-zzAxaS7L.js";
import { t as g } from "./EmptyState-C0b6xKuh.js";
import { t as _ } from "./Spinner-D13j5S0J.js";
import { t as v } from "./Button-CvISsL1K.js";
import { t as y } from "./Icon-CW9FfPUX.js";
import { t as le } from "./useToastStore-C-q9iRWV.js";
import { r as ue } from "./useProfileStore-QfFgGYug.js";
import { r as b } from "./useResolvePlayable-ICjLcyyf.js";
import { r as x } from "./wireErrors-B2uk8Cbg.js";
import { t as S } from "./usePlaySupersedator-CNi4hqDf.js";
import { o as de } from "./usePlayerStore-Bru3P7y1.js";
import { t as et } from "./mediaTypeIcon-BQ9oPXR7.js";
import { t as C } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/pages/WatchHistoryPage.vue?vue&type=script&setup=true&lang.ts
var tt = { class: "history-page" }, nt = {
	key: 3,
	class: "history-groups"
}, rt = { class: "history-group__date" }, it = { class: "history-group__items" }, at = ["href", "aria-label"], ot = ["src", "alt"], st = {
	key: 1,
	class: "history-item__fallback"
}, ct = ["aria-valuenow"], lt = { class: "history-item__info" }, ut = { class: "history-item__title" }, dt = { class: "history-item__meta numeric" }, w = { class: "history-item__actions" }, T = ["aria-label", "onClick"], E = ["aria-label", "onClick"], D = { class: "history-pager" }, O = {
	key: 0,
	class: "history-pager__error"
}, k = {
	key: 2,
	class: "history-pager__done"
}, A = "Couldn’t load watch history", j = 100, M = /*#__PURE__*/ C(/* @__PURE__ */ c({
	__name: "WatchHistoryPage",
	props: { client: { default: null } },
	setup(c) {
		let C = c, M = ie(), N = ae(), { imgSrc: en } = oe(), P = le(), { t: F } = se(), I = de(), tn = S(), L = ee("phlixConfig", null), R = S(), nn = ue();
		function z() {
			return C.client ? C.client : new ce({ baseUrl: N.value });
		}
		let B = u([]), V = u(!1), H = u(null), U = 0, W = u(!1), G = u(null), K = u(!1), q = /* @__PURE__ */ new Set(), J = null, rn = t(() => {
			let e = /* @__PURE__ */ new Map();
			for (let t of B.value) {
				let n = new Date(t.updated_at).toISOString().split("T")[0];
				e.has(n) || e.set(n, []), e.get(n).push(t);
			}
			return Array.from(e.entries()).sort(([e], [t]) => t.localeCompare(e)).map(([e, t]) => ({
				date: e,
				items: t
			}));
		});
		function an(e) {
			let t = new Date(e), n = /* @__PURE__ */ new Date(), r = new Date(n);
			return r.setDate(r.getDate() - 1), e === n.toISOString().split("T")[0] ? "Today" : e === r.toISOString().split("T")[0] ? "Yesterday" : t.toLocaleDateString(void 0, {
				weekday: "long",
				month: "long",
				day: "numeric"
			});
		}
		async function Y(e, t) {
			let n = z(), r = {
				limit: String(j),
				offset: String(e)
			};
			return J === "progress" ? ((await n.get("/api/v1/me/progress", r, t)).items ?? []).filter((e) => e.progress > 0).map((e) => ({
				id: e.id,
				media: e.media,
				progress: e.progress,
				updated_at: e.updated_at
			})) : (await n.get("/api/v1/me/history", r, t)).items ?? [];
		}
		function X(e) {
			U += j;
			let t = e.filter((e) => !q.has(e.id));
			for (let e of t) q.add(e.id);
			t.length > 0 && (B.value = [...B.value, ...t]), t.length === 0 && (K.value = !0);
		}
		async function Z() {
			let e = R.begin();
			V.value = !0, H.value = null, G.value = null, B.value = [], q.clear(), K.value = !1, U = 0, J = null;
			try {
				let t;
				J = "history";
				try {
					t = await Y(0, e.signal);
				} catch (n) {
					if (e.stale() || $(n)) return;
					J = "progress", t = await Y(0, e.signal);
				}
				if (e.stale()) return;
				X(t);
			} catch (t) {
				if (e.stale() || $(t)) return;
				H.value = x(t, A, L?.locale);
			} finally {
				e.stale() || (V.value = !1);
			}
		}
		async function on() {
			if (V.value || W.value || K.value) return;
			let e = R.begin();
			W.value = !0, G.value = null;
			try {
				let t = await Y(U, e.signal);
				if (e.stale()) return;
				X(t);
			} catch (t) {
				if (e.stale() || $(t)) return;
				G.value = x(t, "Couldn’t load more history", L?.locale);
			} finally {
				e.stale() || (W.value = !1);
			}
		}
		function Q(e, t) {
			M?.push({
				name: e,
				params: { id: t }
			}).catch(() => {});
		}
		function $(e) {
			return typeof e == "object" && !!e && e.name === "AbortError";
		}
		async function sn(e) {
			let t = tn.begin();
			try {
				let n = z(), r = await b(n, N.value, e, I.resumeMap, t.signal);
				if (t.stale()) return;
				if (!r) {
					P.info(F("library.nothingToPlay"));
					return;
				}
				Q("player", r.id);
			} catch (e) {
				if (t.stale() || $(e)) return;
				P.error(x(e, F("library.unknownError"), L?.locale));
			}
		}
		function cn() {
			Z();
		}
		return ne(() => {
			Z();
		}), re(() => nn.epoch, () => {
			B.value = [], Z();
		}), (t, c) => (l(), i("div", tt, [c[2] ||= a("div", { class: "history-header" }, [a("h1", { class: "history-title" }, "Watch history")], -1), V.value && B.value.length === 0 ? (l(), n(_, {
			key: 0,
			label: "Loading watch history"
		})) : H.value ? (l(), n(g, {
			key: 1,
			icon: "alert",
			title: A,
			description: H.value && H.value !== A ? H.value : void 0,
			role: "alert"
		}, {
			actions: m(() => [s(v, {
				variant: "solid",
				size: "sm",
				"left-icon": "rewind",
				onClick: cn
			}, {
				default: m(() => [...c[0] ||= [o("Retry", -1)]]),
				_: 1
			})]),
			_: 1
		}, 8, ["description"])) : !V.value && B.value.length === 0 ? (l(), n(g, {
			key: 2,
			icon: "film",
			title: "No watch history yet",
			description: "Titles you watch will appear here so you can easily pick up where you left off."
		})) : (l(), i("div", nt, [(l(!0), i(e, null, d(rn.value, (t) => (l(), i("section", {
			key: t.date,
			class: "history-group"
		}, [a("h2", rt, f(an(t.date)), 1), a("div", it, [(l(!0), i(e, null, d(t.items, (t) => {
			var n;
			return l(), i("article", {
				key: t.id,
				class: "history-item"
			}, [a("a", {
				href: `/app/media/${t.media.id}`,
				class: "history-item__poster",
				"aria-label": t.media.name
			}, [t.media.poster_url ? (l(), i("img", {
				key: 0,
				src: p(en)(t.media.poster_url),
				alt: t.media.name,
				loading: "lazy",
				decoding: "async"
			}, null, 8, ot)) : (l(), i("div", st, [s(y, { name: p(et)(t.media.type) }, null, 8, ["name"])])), t.progress > 0 ? (l(), i("div", {
				key: 2,
				class: "history-item__progress",
				role: "progressbar",
				"aria-valuenow": Math.round(t.progress * 100),
				"aria-valuemin": "0",
				"aria-valuemax": "100"
			}, [a("i", { style: te({ width: `${t.progress * 100}%` }) }, null, 4)], 8, ct)) : r("", !0)], 8, at), a("div", lt, [
				a("h3", ut, f(t.media.name), 1),
				a("p", dt, [
					t.media.year ? (l(), i(e, { key: 0 }, [o(f(t.media.year), 1)], 64)) : r("", !0),
					t.media.year && t.media.runtime ? (l(), i(e, { key: 1 }, [o(" · ")], 64)) : r("", !0),
					t.media.runtime ? (l(), i(e, { key: 2 }, [o(f((n = t.media.runtime) == null ? "" : F("history.minutesWatched", {
						minutes: n,
						count: n
					})), 1)], 64)) : r("", !0)
				]),
				a("div", w, [a("button", {
					type: "button",
					class: "history-item__btn",
					"aria-label": `Play ${t.media.name}`,
					onClick: h((e) => sn(t.media), ["prevent"])
				}, [s(y, { name: "play" })], 8, T), a("button", {
					type: "button",
					class: "history-item__btn",
					"aria-label": `Info for ${t.media.name}`,
					onClick: h((e) => function(e) {
						M?.hasRoute("media") ? Q("media", e.id) : P.info(F("common.detailsUnavailable", { name: e.name }));
					}(t.media), ["prevent"])
				}, [s(y, { name: "info" })], 8, E)])
			])]);
		}), 128))])]))), 128)), a("div", D, [W.value ? (l(), n(_, {
			key: 0,
			label: "Loading more"
		})) : K.value ? (l(), i("p", k, "No more history to load.")) : (l(), i(e, { key: 1 }, [G.value ? (l(), i("p", O, f(G.value), 1)) : r("", !0), s(v, {
			variant: "outline",
			size: "sm",
			onClick: on
		}, {
			default: m(() => [...c[1] ||= [o("Load more", -1)]]),
			_: 1
		})], 64))])]))]));
	}
}), [["__scopeId", "data-v-30266bb7"]]);
export { M as default };

//# sourceMappingURL=WatchHistoryPage-CxMjFozl.js.map