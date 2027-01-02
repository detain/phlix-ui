import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as ee, normalizeStyle as te, onMounted as ne, openBlock as l, ref as u, renderList as d, toDisplayString as f, unref as p, watch as re, withCtx as m, withModifiers as h } from "vue";
import { useRouter as ie } from "vue-router";
import { n as ae } from "./useApiBase-BXD5Hbq6.js";
import { t as oe } from "./useImageSrc-CaP_4WBe.js";
import { n as se } from "./useMessages-jvpG1uPT.js";
import { N as ce, t as le } from "./client-zzAxaS7L.js";
import { t as g } from "./EmptyState-C0b6xKuh.js";
import { t as _ } from "./Spinner-D13j5S0J.js";
import { t as v } from "./Button-CvISsL1K.js";
import { t as y } from "./Icon-CW9FfPUX.js";
import { t as ue } from "./useToastStore-C-q9iRWV.js";
import { r as de } from "./useProfileStore-QfFgGYug.js";
import { r as et } from "./useResolvePlayable-ICjLcyyf.js";
import { r as b } from "./wireErrors-B2uk8Cbg.js";
import { t as x } from "./usePlaySupersedator-CNi4hqDf.js";
import { o as tt } from "./usePlayerStore-Bru3P7y1.js";
import { t as nt } from "./mediaTypeIcon-BQ9oPXR7.js";
import { t as S } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/pages/WatchHistoryPage.vue?vue&type=script&setup=true&lang.ts
var rt = { class: "history-page" }, it = {
	key: 3,
	class: "history-groups"
}, at = { class: "history-group__date" }, ot = { class: "history-group__items" }, st = ["href", "aria-label"], ct = ["src", "alt"], lt = {
	key: 1,
	class: "history-item__fallback"
}, ut = ["aria-valuenow"], dt = { class: "history-item__info" }, en = { class: "history-item__title" }, C = { class: "history-item__meta numeric" }, w = { class: "history-item__actions" }, T = ["aria-label", "onClick"], E = ["aria-label", "onClick"], D = { class: "history-pager" }, O = {
	key: 0,
	class: "history-pager__error"
}, k = {
	key: 2,
	class: "history-pager__done"
}, A = "Couldn’t load watch history", j = 100, M = /*#__PURE__*/ S(/* @__PURE__ */ c({
	__name: "WatchHistoryPage",
	props: { client: { default: null } },
	setup(c) {
		let S = c, M = ie(), N = ae(), { imgSrc: tn } = oe(), P = ue(), { t: F } = se(), nn = tt(), rn = x(), I = ee("phlixConfig", null), L = x(), an = de();
		function R() {
			return S.client ? S.client : new le({ baseUrl: N.value });
		}
		let z = u([]), B = u(!1), V = u(null), H = 0, U = u(!1), W = u(null), G = u(!1), K = /* @__PURE__ */ new Set(), q = null, on = t(() => {
			let e = /* @__PURE__ */ new Map();
			for (let t of z.value) {
				let n = new Date(t.updated_at).toISOString().split("T")[0];
				e.has(n) || e.set(n, []), e.get(n).push(t);
			}
			return Array.from(e.entries()).sort(([e], [t]) => t.localeCompare(e)).map(([e, t]) => ({
				date: e,
				items: t
			}));
		});
		function sn(e) {
			let t = new Date(e), n = /* @__PURE__ */ new Date(), r = new Date(n);
			return r.setDate(r.getDate() - 1), e === n.toISOString().split("T")[0] ? "Today" : e === r.toISOString().split("T")[0] ? "Yesterday" : t.toLocaleDateString(void 0, {
				weekday: "long",
				month: "long",
				day: "numeric"
			});
		}
		async function J(e, t) {
			let n = R(), r = {
				limit: String(j),
				offset: String(e)
			};
			return q === "history-canonical" ? (await n.get("/api/v1/users/me/history", r, t)).items ?? [] : (await n.get("/api/v1/me/history", r, t)).items ?? [];
		}
		function Y(e) {
			H += j;
			let t = e.filter((e) => !K.has(e.id));
			for (let e of t) K.add(e.id);
			t.length > 0 && (z.value = [...z.value, ...t]), t.length === 0 && (G.value = !0);
		}
		async function X() {
			let e = L.begin();
			B.value = !0, V.value = null, W.value = null, z.value = [], K.clear(), G.value = !1, H = 0, q = null;
			try {
				let t;
				q = "history";
				let n = null;
				try {
					t = await J(0, e.signal);
				} catch (r) {
					if (e.stale() || $(r)) return;
					if (!cn(r)) throw r;
					n = r, q = "history-canonical";
					try {
						t = await J(0, e.signal);
					} catch (e) {
						throw n ?? e;
					}
				}
				if (e.stale()) return;
				Y(t);
			} catch (t) {
				if (e.stale() || $(t)) return;
				V.value = b(t, A, I?.locale);
			} finally {
				e.stale() || (B.value = !1);
			}
		}
		async function Z() {
			if (B.value || U.value || G.value) return;
			let e = L.begin();
			U.value = !0, W.value = null;
			try {
				let t = await J(H, e.signal);
				if (e.stale()) return;
				Y(t);
			} catch (t) {
				if (e.stale() || $(t)) return;
				W.value = b(t, "Couldn’t load more history", I?.locale);
			} finally {
				e.stale() || (U.value = !1);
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
		function cn(e) {
			return e instanceof ce ? e.status === 404 : e instanceof TypeError && e.message.includes("404");
		}
		async function ln(e) {
			let t = rn.begin();
			try {
				let n = R(), r = await et(n, N.value, e, nn.resumeMap, t.signal);
				if (t.stale()) return;
				if (!r) {
					P.info(F("library.nothingToPlay"));
					return;
				}
				Q("player", r.id);
			} catch (e) {
				if (t.stale() || $(e)) return;
				P.error(b(e, F("library.unknownError"), I?.locale));
			}
		}
		function un() {
			X();
		}
		return ne(() => {
			X();
		}), re(() => an.epoch, () => {
			z.value = [], X();
		}), (t, c) => (l(), i("div", rt, [c[2] ||= a("div", { class: "history-header" }, [a("h1", { class: "history-title" }, "Watch history")], -1), B.value && z.value.length === 0 ? (l(), n(_, {
			key: 0,
			label: "Loading watch history"
		})) : V.value ? (l(), n(g, {
			key: 1,
			icon: "alert",
			title: A,
			description: V.value && V.value !== A ? V.value : void 0,
			role: "alert"
		}, {
			actions: m(() => [s(v, {
				variant: "solid",
				size: "sm",
				"left-icon": "rewind",
				onClick: un
			}, {
				default: m(() => [...c[0] ||= [o("Retry", -1)]]),
				_: 1
			})]),
			_: 1
		}, 8, ["description"])) : !B.value && z.value.length === 0 ? (l(), n(g, {
			key: 2,
			icon: "film",
			title: "No watch history yet",
			description: "Titles you watch will appear here so you can easily pick up where you left off."
		})) : (l(), i("div", it, [(l(!0), i(e, null, d(on.value, (t) => (l(), i("section", {
			key: t.date,
			class: "history-group"
		}, [a("h2", at, f(sn(t.date)), 1), a("div", ot, [(l(!0), i(e, null, d(t.items, (t) => {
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
				src: p(tn)(t.media.poster_url),
				alt: t.media.name,
				loading: "lazy",
				decoding: "async"
			}, null, 8, ct)) : (l(), i("div", lt, [s(y, { name: p(nt)(t.media.type) }, null, 8, ["name"])])), t.progress > 0 ? (l(), i("div", {
				key: 2,
				class: "history-item__progress",
				role: "progressbar",
				"aria-valuenow": Math.round(t.progress * 100),
				"aria-valuemin": "0",
				"aria-valuemax": "100"
			}, [a("i", { style: te({ width: `${t.progress * 100}%` }) }, null, 4)], 8, ut)) : r("", !0)], 8, st), a("div", dt, [
				a("h3", en, f(t.media.name), 1),
				a("p", C, [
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
					onClick: h((e) => ln(t.media), ["prevent"])
				}, [s(y, { name: "play" })], 8, T), a("button", {
					type: "button",
					class: "history-item__btn",
					"aria-label": `Info for ${t.media.name}`,
					onClick: h((e) => function(e) {
						M?.hasRoute("media") ? Q("media", e.id) : P.info(F("common.detailsUnavailable", { name: e.name }));
					}(t.media), ["prevent"])
				}, [s(y, { name: "info" })], 8, E)])
			])]);
		}), 128))])]))), 128)), a("div", D, [U.value ? (l(), n(_, {
			key: 0,
			label: "Loading more"
		})) : G.value ? (l(), i("p", k, "No more history to load.")) : (l(), i(e, { key: 1 }, [W.value ? (l(), i("p", O, f(W.value), 1)) : r("", !0), s(v, {
			variant: "outline",
			size: "sm",
			onClick: Z
		}, {
			default: m(() => [...c[1] ||= [o("Load more", -1)]]),
			_: 1
		})], 64))])]))]));
	}
}), [["__scopeId", "data-v-46ab509d"]]);
export { M as default };

//# sourceMappingURL=WatchHistoryPage-D8Oibk_i.js.map