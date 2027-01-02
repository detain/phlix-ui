import { Fragment as e, createBlock as t, createCommentVNode as n, createElementBlock as r, createElementVNode as i, createTextVNode as a, createVNode as o, defineComponent as s, inject as c, onMounted as l, openBlock as u, ref as d, renderList as f, toDisplayString as p, watch as m, withCtx as h } from "vue";
import { useRouter as g } from "vue-router";
import { t as _ } from "./client-zzAxaS7L.js";
import { r as v } from "./wireErrors-B2uk8Cbg.js";
import { n as y } from "./useApiBase-BXD5Hbq6.js";
import { r as b } from "./useProfileStore-QfFgGYug.js";
import { i as x } from "./usePageTitle-B0s_b3Ed.js";
import { t as S } from "./Button-CvISsL1K.js";
import { t as C } from "./Icon-CW9FfPUX.js";
import { t as w } from "./EmptyState-C0b6xKuh.js";
import { t as T } from "./Spinner-D13j5S0J.js";
import { t as E } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/pages/PlaylistsPage.vue?vue&type=script&setup=true&lang.ts
var D = { class: "playlists-page" }, O = {
	key: 3,
	class: "playlists-page__grid"
}, k = ["aria-label", "onClick"], A = { class: "playlist-tile__art" }, j = ["title"], M = {
	key: 0,
	class: "playlist-tile__meta"
}, N = "Couldn’t load playlists", P = /*#__PURE__*/ E(/* @__PURE__ */ s({
	__name: "PlaylistsPage",
	props: { client: {} },
	setup(s) {
		let E = c("phlixConfig", null), P = s, F = y(), I = b();
		function L() {
			return P.client ?? new _({ baseUrl: F.value });
		}
		let R = g();
		x(() => "Playlists");
		let z = d([]), B = d(!0), V = d(null), H = 0;
		async function U() {
			let e = ++H;
			B.value = !0, V.value = null;
			try {
				let t = await L().getPlaylists();
				if (e !== H) return;
				z.value = t.sort((e, t) => (t.updated_at ?? "").localeCompare(e.updated_at ?? ""));
			} catch (t) {
				e === H && (V.value = v(t, N, E?.locale));
			} finally {
				e === H && (B.value = !1);
			}
		}
		function W() {
			R?.hasRoute("browse") && R.push({ name: "browse" });
		}
		return l(() => void U()), m(() => I.epoch, () => void U()), (s, c) => (u(), r("div", D, [c[2] ||= i("header", { class: "playlists-page__head" }, [i("h1", { class: "playlists-page__title" }, "Playlists"), i("p", { class: "playlists-page__hint" }, " Add any title to a playlist from its ⋯ menu; your playlists collect here. ")], -1), B.value ? (u(), t(T, {
			key: 0,
			label: "Loading playlists…"
		})) : V.value ? (u(), t(w, {
			key: 1,
			icon: "alert",
			title: N,
			description: V.value && V.value !== N ? V.value : void 0,
			role: "alert"
		}, {
			actions: h(() => [o(S, {
				variant: "solid",
				size: "sm",
				"left-icon": "refresh",
				onClick: U
			}, {
				default: h(() => [...c[0] ||= [a("Retry", -1)]]),
				_: 1
			})]),
			_: 1
		}, 8, ["description"])) : z.value.length === 0 ? (u(), t(w, {
			key: 2,
			icon: "list",
			title: "No playlists yet",
			description: "Open any title’s menu and choose “Add to playlist” to create your first one."
		}, {
			actions: h(() => [o(S, {
				variant: "ghost",
				size: "sm",
				onClick: W
			}, {
				default: h(() => [...c[1] ||= [a("Browse titles", -1)]]),
				_: 1
			})]),
			_: 1
		})) : (u(), r("ul", O, [(u(!0), r(e, null, f(z.value, (e) => (u(), r("li", { key: e.id }, [i("button", {
			type: "button",
			class: "playlist-tile",
			"aria-label": `Open playlist ${e.name}`,
			onClick: (t) => function(e) {
				R?.hasRoute("playlist") && R.push({
					name: "playlist",
					params: { id: e.id }
				});
			}(e)
		}, [
			i("span", A, [o(C, { name: "list" })]),
			i("span", {
				class: "playlist-tile__name",
				title: e.name
			}, p(e.name), 9, j),
			e.updated_at ? (u(), r("span", M, " Updated " + p(e.updated_at.slice(0, 10)), 1)) : n("", !0)
		], 8, k)]))), 128))]))]));
	}
}), [["__scopeId", "data-v-fb5c1013"]]);
export { P as default };

//# sourceMappingURL=PlaylistsPage-KhwKQkv3.js.map