import { F as e, t } from "./client-CUJH-9ca.js";
import { n } from "./useApiBase-DXTBY90j.js";
import { r } from "./useProfileStore-BiWjffhy.js";
import { i } from "./usePageTitle-j6j9gAmo.js";
import { t as a } from "./Button-Cw7aBDq5.js";
import { d as o, f as s } from "./messages-Ca6dwCDv.js";
import { t as c } from "./EmptyState-Cz57Fqfn.js";
import { t as l } from "./Spinner-Ddx9twB8.js";
import { Fragment as u, createBlock as d, createCommentVNode as f, createElementBlock as p, createElementVNode as m, createTextVNode as h, createVNode as g, defineComponent as _, onMounted as v, openBlock as y, ref as b, renderList as x, toDisplayString as S, watch as C, withCtx as w } from "vue";
import { useRouter as T } from "vue-router";
// src/pages/PlaylistsPage.vue?vue&type=script&setup=true&lang.ts
var E = { class: "playlists-page" }, D = {
	key: 3,
	class: "playlists-page__grid"
}, O = ["aria-label", "onClick"], k = { class: "playlist-tile__art" }, A = ["title"], j = {
	key: 0,
	class: "playlist-tile__meta"
}, M = /*#__PURE__*/ s(/* @__PURE__ */ _({
	__name: "PlaylistsPage",
	props: { client: {} },
	setup(s) {
		let _ = s, M = n(), N = r();
		function P() {
			return _.client ?? new t({ baseUrl: M.value });
		}
		let F = T();
		i(() => "Playlists");
		let I = b([]), L = b(!0), R = b(null), z = 0;
		async function B() {
			let t = ++z;
			L.value = !0, R.value = null;
			try {
				let e = await P().getPlaylists();
				if (t !== z) return;
				I.value = e.sort((e, t) => (t.updated_at ?? "").localeCompare(e.updated_at ?? ""));
			} catch (n) {
				t === z && (R.value = e(n, "Failed to load playlists."));
			} finally {
				t === z && (L.value = !1);
			}
		}
		function V(e) {
			F?.hasRoute("playlist") && F.push({
				name: "playlist",
				params: { id: e.id }
			});
		}
		function H() {
			F?.hasRoute("browse") && F.push({ name: "browse" });
		}
		return v(() => void B()), C(() => N.epoch, () => void B()), (e, t) => (y(), p("div", E, [t[2] ||= m("header", { class: "playlists-page__head" }, [m("h1", { class: "playlists-page__title" }, "Playlists"), m("p", { class: "playlists-page__hint" }, " Add any title to a playlist from its ⋯ menu; your playlists collect here. ")], -1), L.value ? (y(), d(l, {
			key: 0,
			label: "Loading playlists…"
		})) : R.value ? (y(), d(c, {
			key: 1,
			icon: "alert",
			title: "Couldn’t load playlists",
			description: R.value
		}, {
			actions: w(() => [g(a, {
				variant: "solid",
				size: "sm",
				"left-icon": "refresh",
				onClick: B
			}, {
				default: w(() => [...t[0] ||= [h("Retry", -1)]]),
				_: 1
			})]),
			_: 1
		}, 8, ["description"])) : I.value.length === 0 ? (y(), d(c, {
			key: 2,
			icon: "list",
			title: "No playlists yet",
			description: "Open any title’s menu and choose “Add to playlist” to create your first one."
		}, {
			actions: w(() => [g(a, {
				variant: "ghost",
				size: "sm",
				onClick: H
			}, {
				default: w(() => [...t[1] ||= [h("Browse titles", -1)]]),
				_: 1
			})]),
			_: 1
		})) : (y(), p("ul", D, [(y(!0), p(u, null, x(I.value, (e) => (y(), p("li", { key: e.id }, [m("button", {
			type: "button",
			class: "playlist-tile",
			"aria-label": `Open playlist ${e.name}`,
			onClick: (t) => V(e)
		}, [
			m("span", k, [g(o, { name: "list" })]),
			m("span", {
				class: "playlist-tile__name",
				title: e.name
			}, S(e.name), 9, A),
			e.updated_at ? (y(), p("span", j, " Updated " + S(e.updated_at.slice(0, 10)), 1)) : f("", !0)
		], 8, O)]))), 128))]))]));
	}
}), [["__scopeId", "data-v-46044471"]]);
export { M as default };

//# sourceMappingURL=PlaylistsPage-CiyNofmq.js.map