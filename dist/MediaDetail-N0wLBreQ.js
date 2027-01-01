import { t as e } from "./rolldown-runtime-BMBA7GOT.js";
import { Fragment as t, computed as n, createBlock as r, createCommentVNode as i, createElementBlock as a, createElementVNode as o, createTextVNode as s, createVNode as c, defineComponent as l, inject as u, nextTick as ee, normalizeClass as d, normalizeStyle as te, onBeforeUnmount as ne, onMounted as f, openBlock as p, ref as m, renderList as h, toDisplayString as g, unref as _, watch as v, withCtx as y, withModifiers as re } from "vue";
import { routerKey as ie } from "vue-router";
import { t as ae } from "./mediaTypeIcon-BQ9oPXR7.js";
import { n as oe, r as se } from "./useApiBase-BXD5Hbq6.js";
import { t as ce } from "./useImageSrc-CaP_4WBe.js";
import { t as le } from "./useUserItemDataStore-PDZe38Bx.js";
import { r as ue } from "./useAuthStore-Bu-ZXDK2.js";
import { t as de } from "./useToastStore-C-q9iRWV.js";
import { t as b } from "./Icon-CW9FfPUX.js";
import { t as et } from "./ThumbRating-BtK9b2nT.js";
import { t as x } from "./Button-CvISsL1K.js";
import { t as S } from "./IconButton-8aotsTxz.js";
import { t as tt } from "./Menu-DGs8uguJ.js";
import { t as nt } from "./Modal-Ck847P2J.js";
import { t as C } from "./Chip-DzvVPZ0j.js";
import { t as rt } from "./MediaRow-Dw-LbPbD.js";
import { a as it, i as at, n as ot } from "./MediaCard-CqR8t9dI.js";
import { t as st } from "./client-BX-_lJa2.js";
import { t as w } from "./safeHref-DBJvnC9v.js";
import { t as ct } from "./safeUrl-BwQkGg02.js";
import { n as lt } from "./useMessages-jvpG1uPT.js";
import { t as T } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/components/MediaDetail.vue?vue&type=script&setup=true&lang.ts
var ut = { class: "media-detail" }, dt = {
	key: 0,
	class: "media-detail__backdrop",
	"aria-hidden": "true"
}, en = ["src", "srcset"], tn = ["src"], nn = {
	key: 0,
	class: "media-detail__ambient-scrim",
	"aria-hidden": "true"
}, rn = { class: "media-detail__bar" }, an = { class: "media-detail__hero" }, on = { class: "media-detail__poster" }, sn = ["src", "alt"], cn = {
	key: 1,
	class: "media-detail__fallback",
	"aria-hidden": "true"
}, ln = { class: "media-detail__info" }, un = ["src", "alt"], dn = {
	key: 1,
	class: "media-detail__title"
}, er = { class: "media-detail__meta numeric" }, tr = {
	key: 0,
	class: "media-detail__meta-item"
}, nr = {
	key: 1,
	class: "media-detail__cert"
}, rr = {
	key: 2,
	class: "media-detail__meta-item"
}, ir = { class: "media-detail__type" }, ar = {
	key: 2,
	class: "media-detail__genres"
}, or = {
	key: 3,
	class: "media-detail__companies"
}, sr = { class: "media-detail__companies-label" }, cr = { class: "media-detail__company-list" }, lr = ["src", "alt"], ur = { class: "media-detail__overview" }, dr = { class: "media-detail__actions" }, ei = { class: "media-detail__resume-at numeric" }, ti = {
	key: 2,
	class: "media-detail__theme"
}, ni = {
	key: 4,
	class: "media-detail__links"
}, ri = { class: "media-detail__links-label" }, ii = { class: "media-detail__links-list" }, ai = ["href", "aria-label"], oi = {
	key: 5,
	class: "media-detail__credits"
}, si = {
	key: 0,
	class: "media-detail__credit-group"
}, ci = { class: "media-detail__credit-heading" }, li = { class: "media-detail__people" }, ui = [
	"disabled",
	"aria-label",
	"onClick"
], di = { class: "media-detail__avatar" }, ea = ["src", "alt"], ta = ["data-initials"], na = { class: "media-detail__person-name" }, ra = {
	key: 0,
	class: "media-detail__person-sub"
}, ia = {
	key: 1,
	class: "media-detail__credit-group"
}, aa = { class: "media-detail__credit-heading" }, oa = { class: "media-detail__people" }, sa = [
	"disabled",
	"aria-label",
	"onClick"
], ca = { class: "media-detail__avatar" }, la = ["src", "alt"], ua = ["data-initials"], da = { class: "media-detail__person-name" }, eo = {
	key: 0,
	class: "media-detail__person-sub"
}, to = {
	key: 3,
	class: "media-detail__files"
}, no = { class: "media-detail__files-heading" }, ro = { class: "media-detail__files-list" }, io = { class: "media-detail__file-path" }, ao = { class: "media-detail__file-meta" }, oo = {
	key: 0,
	class: "media-detail__file-container"
}, so = {
	key: 1,
	class: "media-detail__file-resolution"
}, co = { class: "media-detail__file-size" }, lo = { class: "media-detail__trailer-embed" }, uo = ["src", "title"], E = "phlix.theme.muted", es = .35, D = /*@__PURE__*/ l({
	__name: "MediaDetail",
	props: {
		item: {},
		resumeSeconds: { default: null },
		similar: { default: () => [] },
		similarLoading: {
			type: Boolean,
			default: !1
		},
		showBack: {
			type: Boolean,
			default: !0
		},
		canMatch: {
			type: Boolean,
			default: !1
		},
		chipsClickable: {
			type: Boolean,
			default: !0
		}
	},
	emits: [
		"play",
		"resume",
		"watchlist",
		"info",
		"match",
		"actor",
		"genre",
		"company",
		"back",
		"mark-watched",
		"refresh",
		"choose-poster",
		"remove",
		"edit-metadata",
		"explore-data"
	],
	setup(e, { emit: l }) {
		let { t: T } = lt(), D = e, O = l, k = le(), ts = u("phlixConfig", null), ns = ue(), A = n(() => k.isFavorite(D.item.id));
		function rs() {
			k.toggleFavorite(D.item.id, W.value), O("watchlist", D.item);
		}
		let is = n(() => k.likeLevel(D.item.id)), as = n(() => ns.isAdmin), j = n(() => k.isWatched(D.item.id));
		function os() {
			k.toggleWatched(D.item.id, W.value), O("mark-watched", D.item);
		}
		let ss = {
			movie: "movie",
			series: "tv",
			season: "tv",
			episode: "tv"
		}, cs = n(() => {
			let e = D.item.external_ids;
			if (!e) return [];
			let t = ss[D.item.type], n = {
				...t ? { tmdb: {
					label: "TMDB",
					url: (e) => `https://www.themoviedb.org/${t}/${encodeURIComponent(e)}`
				} } : {},
				imdb: {
					label: "IMDb",
					url: (e) => `https://www.imdb.com/title/${encodeURIComponent(e)}/`
				},
				tvdb: {
					label: "TheTVDB",
					url: (e) => `https://thetvdb.com/dereferrer/series/${encodeURIComponent(e)}`
				},
				anidb: {
					label: "AniDB",
					url: (e) => `https://anidb.net/anime/${encodeURIComponent(e)}`
				},
				tvmaze: {
					label: "TVmaze",
					url: (e) => `https://www.tvmaze.com/shows/${encodeURIComponent(e)}`
				},
				trakt: {
					label: "Trakt",
					url: (e) => `https://trakt.tv/search/trakt/${encodeURIComponent(e)}`
				}
			}, r = [];
			for (let [t, i] of Object.entries(e)) {
				let e = typeof i == "string" ? i.trim() : i == null ? "" : String(i).trim();
				if (!e) continue;
				let a = n[t.toLowerCase()];
				a && r.push({
					key: t,
					label: a.label,
					url: a.url(e)
				});
			}
			return r;
		}), M = m(!1), N = m(!1), ls = n(() => D.item.type === "series" || D.item.type === "season"), us = n(() => it(D.item, {
			isAdmin: as.value,
			isWatched: j.value,
			isSeriesOrSeason: ls.value,
			canChoosePoster: as.value
		}, T)), ds = u(ie, null);
		function ec(e) {
			let t = at, n = de();
			switch (e.key) {
				case t.markWatched:
				case t.markUnwatched:
					os();
					break;
				case t.addToPlaylist:
					N.value = !0;
					break;
				case t.download:
					n.info(T("itemActions.downloadPreparing")), K().getDownloadUrl(D.item.id).then(({ url: e }) => {
						let t = w(e);
						t ? (window.open(t, "_blank", "noopener"), n.success(T("itemActions.downloadStarted"))) : n.error(T("itemActions.downloadUnsafe"));
					}).catch((e) => {
						n.error(T("itemActions.downloadFailed"), { message: e instanceof Error ? e.message : String(e) });
					});
					break;
				case t.missingEpisodes:
					n.info(T("itemActions.missingLoading")), K().getMissingEpisodes(D.item.id).then((e) => {
						let t = e.missing_episodes.length;
						t === 0 ? n.success(T("itemActions.noMissingEpisodes")) : n.warning(T("itemActions.missingEpisodesCount", { count: t }));
					}).catch((e) => {
						n.error(T("itemActions.missingEpisodesFailed"), { message: e instanceof Error ? e.message : String(e) });
					});
					break;
				case t.shuffle:
					K().shufflePlay(D.item.id).then((e) => {
						let t = Array.isArray(e?.shuffled_ids) ? e.shuffled_ids[0] : void 0;
						t ? ds?.hasRoute("player") ? ds.push({
							name: "player",
							params: { id: t }
						}).catch(() => {}) : n.success(T("itemActions.shuffleQueued")) : n.info(T("itemActions.shuffleNothing"));
					}).catch((e) => {
						n.error(T("itemActions.shuffleFailed"), { message: e instanceof Error ? e.message : String(e) });
					});
					break;
				case t.editMetadata:
					O("edit-metadata", D.item);
					break;
				case t.exploreData:
					O("explore-data", D.item);
					break;
				case t.matchMetadata:
					O("refresh", D.item);
					break;
				case t.editImages:
					O("choose-poster", D.item);
					break;
				case t.remove:
					O("remove", D.item);
					break;
				default: n.info(T("detail.notYetAvailable", { action: e.label }));
			}
		}
		function tc(e) {
			k.setLike(D.item.id, e, W.value);
		}
		let nc = n(() => ae(D.item.type)), P = n(() => {
			let e = D.item.cast;
			return e?.length ? e.slice(0, 12).map((e) => ({
				name: e.name,
				sub: e.role ?? null,
				profileUrl: e.profile_url ?? null
			})) : (D.item.actors ?? []).slice(0, 12).map((e) => ({
				name: e,
				sub: null,
				profileUrl: null
			}));
		}), F = n(() => {
			let e = D.item.crew;
			return e?.length ? e.slice(0, 8).map((e) => ({
				name: e.name,
				sub: e.job ?? null,
				profileUrl: e.profile_url ?? null
			})) : D.item.director ? [{
				name: D.item.director,
				sub: T("detail.director"),
				profileUrl: null
			}] : [];
		}), rc = n(() => {
			let e = D.item.production_companies;
			return e?.length ? e.map((e) => ({
				name: e.name,
				logoUrl: e.logo_url ?? null
			})) : D.item.studio ? [{
				name: D.item.studio,
				logoUrl: null
			}] : [];
		});
		function ic(e) {
			let t = e.trim().split(/\s+/).filter(Boolean);
			return t.length === 0 ? "?" : t.length === 1 ? t[0].slice(0, 2).toUpperCase() : (t[0][0] + t[t.length - 1][0]).toUpperCase();
		}
		function ac(e) {
			if (!D.chipsClickable) return;
			let t = T("detail.showTitlesWith", { name: e.name });
			return e.sub ? `${t} — ${e.sub}` : t;
		}
		let oc = n(() => {
			let e = D.resumeSeconds;
			if (!e || e <= 0) return null;
			let t = Math.floor(e / 3600), n = Math.floor(e % 3600 / 60), r = Math.floor(e % 60), i = t > 0 ? String(n).padStart(2, "0") : String(n);
			return `${t > 0 ? `${t}:` : ""}${i}:${String(r).padStart(2, "0")}`;
		});
		function sc(e) {
			if (e <= 0) return "0 B";
			let t = [
				"B",
				"KB",
				"MB",
				"GB",
				"TB"
			], n = 0, r = e;
			for (; r >= 1024 && n < t.length - 1;) r /= 1024, n++;
			return n === 0 && e >= 960 && (n = 1, r = e / 1024), n > 0 && Math.round(r) === 1 ? `1 ${t[n]}` : `${r.toFixed(+(r < 100))} ${t[n]}`;
		}
		let I = m(!1), cc = m(null);
		function lc() {
			I.value = !0;
		}
		f(() => {
			cc.value?.complete && (I.value = !0);
		});
		let L = n(() => D.item.backdrop_url_large || D.item.backdrop_url || null), uc = n(() => D.item.backdrop_srcset || null), R = m(!1);
		function dc() {
			R.value = !0;
		}
		v(L, () => {
			R.value = !1;
		});
		let z = m([]), el = n(() => z.value.filter((e) => typeof e.url == "string" && w(e.url) !== void 0)), tl = n(() => !!D.item.trailer_url || el.value.length > 0), nl = /^[A-Za-z0-9_-]{1,20}$/, B = n(() => {
			let e = D.item.trailer_site, t = D.item.trailer_key;
			return e !== "YouTube" || !t || !nl.test(t) ? null : `https://www.youtube.com/embed/${t}`;
		}), V = m(!1), rl = u("apiBase", void 0) !== void 0;
		async function il() {
			if (D.item.trailer_url) {
				z.value = [];
				return;
			}
			let e = D.item.id;
			if (e && rl) try {
				let t = await K().getTrailers(e);
				if (D.item.id !== e || D.item.trailer_url) return;
				z.value = t.trailers;
			} catch {
				z.value = [];
			}
		}
		f(il), v(() => [D.item.id, D.item.trailer_url], il);
		function al() {
			if (B.value) {
				V.value = !0;
				return;
			}
			let e = D.item.trailer_url ? w(D.item.trailer_url) : void 0, t = el.value[0], n = t ? w(t.url) : void 0, r = e ?? n;
			r && typeof window < "u" && window.open(r, "_blank", "noopener,noreferrer");
		}
		let H = n(() => D.item.logo_url || null), U = m(!1);
		function ol() {
			U.value = !0;
		}
		let sl = n(() => !!H.value && !U.value);
		v(H, () => {
			U.value = !1;
		});
		let W = oe(), G = null;
		function K() {
			return G ? G.setBaseUrl(W.value) : G = new st({ baseUrl: W.value }), G;
		}
		let { imgSrc: q, imgSrcset: cl } = ce(), ll = se(), J = n(() => {
			let e = D.item.theme_audio_url;
			return e ? /^https?:\/\//.test(e) ? e : `${ll.value || W.value || (ts?.apiBase ?? "")}${e}` : null;
		}), Y = m(null), X = m(function() {
			if (typeof localStorage > "u") return !0;
			try {
				return localStorage.getItem(E) !== "false";
			} catch {
				return !0;
			}
		}()), Z = m(!1), ul = n(() => X.value ? "mute" : "volume"), dl = n(() => X.value ? T("player.themeUnmute") : T("player.themeMute"));
		function eu() {
			let e = Y.value;
			e && (e.muted = X.value, e.volume = X.value ? 0 : es);
		}
		function Q() {
			let e = Y.value;
			e && !Z.value && (eu(), e.play()?.catch(() => {}));
		}
		function $() {
			let e = Y.value;
			e && (e.pause(), e.src = "", e.load());
		}
		function tu() {
			X.value = !X.value, function(e) {
				if (typeof localStorage < "u") try {
					localStorage.setItem(E, e ? "true" : "false");
				} catch {}
			}(X.value), eu(), X.value || Q();
		}
		function nu() {
			Z.value = !0, $();
		}
		return f(() => {
			J.value && Q();
		}), v(J, (e, t) => {
			e !== t && ($(), Z.value = !1, e && ee(() => {
				J.value && Q();
			}));
		}), ne(() => {
			$();
		}), (n, l) => (p(), a("article", ut, [
			L.value ? (p(), a("div", dt, [o("img", {
				class: d(["media-detail__backdrop-img", { "is-loaded": R.value }]),
				src: _(q)(L.value),
				srcset: _(cl)(uc.value) || void 0,
				sizes: "100vw",
				alt: "",
				loading: "lazy",
				decoding: "async",
				fetchpriority: "high",
				onLoad: dc
			}, null, 42, en), l[10] ||= o("div", { class: "media-detail__backdrop-scrim" }, null, -1)])) : i("", !0),
			J.value ? (p(), a("audio", {
				key: 1,
				ref_key: "themeAudioEl",
				ref: Y,
				src: J.value,
				class: "media-detail__theme-audio",
				loop: "",
				preload: "auto",
				"aria-hidden": "true",
				tabindex: "-1"
			}, null, 8, tn)) : i("", !0),
			e.item.poster_url ? (p(), a(t, { key: 2 }, [o("div", {
				class: "media-detail__ambient",
				style: te({ backgroundImage: `url("${_(ct)(_(q)(e.item.poster_url))}")` }),
				"aria-hidden": "true"
			}, null, 4), L.value ? i("", !0) : (p(), a("div", nn))], 64)) : i("", !0),
			o("div", rn, [e.showBack ? (p(), r(x, {
				key: 0,
				variant: "ghost",
				size: "sm",
				"left-icon": "arrow-left",
				onClick: l[0] ||= (e) => O("back")
			}, {
				default: y(() => [s(g(_(T)("player.back")), 1)]),
				_: 1
			})) : i("", !0)]),
			o("div", an, [o("div", on, [e.item.poster_url ? (p(), a("img", {
				key: 0,
				ref_key: "imgEl",
				ref: cc,
				class: d(["media-detail__img", { "is-loaded": I.value }]),
				src: _(q)(e.item.poster_url),
				alt: e.item.name,
				decoding: "async",
				fetchpriority: "high",
				onLoad: lc
			}, null, 42, sn)) : (p(), a("div", cn, [c(b, { name: nc.value }, null, 8, ["name"])]))]), o("div", ln, [
				sl.value ? (p(), a("img", {
					key: 0,
					class: "media-detail__logo",
					src: _(q)(H.value),
					alt: e.item.name,
					decoding: "async",
					onError: ol
				}, null, 40, un)) : (p(), a("h1", dn, g(e.item.name), 1)),
				o("div", er, [
					e.item.year ? (p(), a("span", tr, [c(b, {
						name: "calendar",
						class: "media-detail__meta-icon"
					}), s(g(e.item.year), 1)])) : i("", !0),
					e.item.rating ? (p(), a("span", nr, g(e.item.rating), 1)) : i("", !0),
					e.item.runtime ? (p(), a("span", rr, g(_(T)("media.runtimeMinutes", { minutes: e.item.runtime })), 1)) : i("", !0),
					o("span", ir, g(e.item.type), 1)
				]),
				e.item.genres?.length ? (p(), a("div", ar, [(p(!0), a(t, null, h(e.item.genres, (t) => (p(), r(C, {
					key: t,
					size: "sm",
					class: "media-detail__genre",
					disabled: !e.chipsClickable,
					"aria-label": e.chipsClickable ? _(T)("detail.showNameTitles", { name: t }) : void 0,
					onClick: (e) => O("genre", t)
				}, {
					default: y(() => [s(g(t), 1)]),
					_: 2
				}, 1032, [
					"disabled",
					"aria-label",
					"onClick"
				]))), 128))])) : i("", !0),
				rc.value.length ? (p(), a("div", or, [o("span", sr, g(_(T)("detail.studios")), 1), o("div", cr, [(p(!0), a(t, null, h(rc.value, (t) => (p(), r(C, {
					key: t.name,
					size: "sm",
					class: "media-detail__company",
					disabled: !e.chipsClickable,
					"aria-label": e.chipsClickable ? _(T)("detail.showNameTitles", { name: t.name }) : void 0,
					onClick: (e) => O("company", t.name)
				}, {
					default: y(() => [t.logoUrl ? (p(), a("img", {
						key: 0,
						class: "media-detail__company-logo",
						src: _(q)(t.logoUrl),
						alt: t.name,
						loading: "lazy",
						decoding: "async"
					}, null, 8, lr)) : i("", !0), o("span", null, g(t.name), 1)]),
					_: 2
				}, 1032, [
					"disabled",
					"aria-label",
					"onClick"
				]))), 128))])])) : i("", !0),
				o("p", ur, g(e.item.overview || _(T)("detail.noOverview")), 1),
				o("div", dr, [
					c(x, {
						variant: "solid",
						"left-icon": "play",
						onClick: l[1] ||= (t) => O("play", e.item)
					}, {
						default: y(() => [s(g(_(T)("player.play")), 1)]),
						_: 1
					}),
					oc.value ? (p(), r(x, {
						key: 0,
						variant: "outline",
						"left-icon": "rewind",
						onClick: l[2] ||= (t) => O("resume", e.item)
					}, {
						default: y(() => [s(g(_(T)("player.resume")) + " ", 1), o("span", ei, g(oc.value), 1)]),
						_: 1
					})) : i("", !0),
					tl.value ? (p(), r(x, {
						key: 1,
						variant: "outline",
						"left-icon": "film",
						class: "media-detail__trailer-btn",
						onClick: al
					}, {
						default: y(() => [s(g(_(T)("detail.playTrailer")), 1)]),
						_: 1
					})) : i("", !0),
					c(x, {
						variant: "ghost",
						class: d(["media-detail__favorite", { "is-active": A.value }]),
						"left-icon": A.value ? "bookmark" : "bookmark-plus",
						"aria-label": A.value ? _(T)("itemActions.removeFavorite") : _(T)("itemActions.addFavorite"),
						"aria-pressed": A.value ? "true" : "false",
						onClick: rs
					}, {
						default: y(() => [s(g(A.value ? _(T)("itemActions.inFavorites") : _(T)("itemActions.watchlist")), 1)]),
						_: 1
					}, 8, [
						"class",
						"left-icon",
						"aria-label",
						"aria-pressed"
					]),
					c(x, {
						variant: "ghost",
						class: d(["media-detail__watched", { "is-active": j.value }]),
						"left-icon": j.value ? "eye" : "eye-off",
						"aria-pressed": j.value ? "true" : "false",
						onClick: os
					}, {
						default: y(() => [s(g(j.value ? _(T)("itemActions.watched") : _(T)("itemActions.markWatched")), 1)]),
						_: 1
					}, 8, [
						"class",
						"left-icon",
						"aria-pressed"
					]),
					c(et, {
						level: is.value,
						onCycle: tc
					}, null, 8, ["level"]),
					J.value && !Z.value ? (p(), a("div", ti, [c(S, {
						variant: "ghost",
						class: "media-detail__theme-btn",
						name: ul.value,
						label: dl.value,
						pressed: !X.value,
						onClick: tu
					}, null, 8, [
						"name",
						"label",
						"pressed"
					]), c(S, {
						variant: "ghost",
						class: "media-detail__theme-btn",
						name: "x",
						label: _(T)("player.themeStop"),
						onClick: nu
					}, null, 8, ["label"])])) : i("", !0),
					c(tt, {
						open: M.value,
						"onUpdate:open": l[3] ||= (e) => M.value = e,
						items: us.value,
						onSelect: ec
					}, {
						default: y(({ toggle: e }) => [c(S, {
							variant: "ghost",
							name: "more",
							label: _(T)("itemActions.moreActions"),
							"aria-expanded": M.value ? "true" : "false",
							"aria-haspopup": "menu",
							onClick: re(e, ["stop", "prevent"])
						}, null, 8, [
							"label",
							"aria-expanded",
							"onClick"
						])]),
						_: 1
					}, 8, ["open", "items"]),
					e.canMatch ? (p(), r(x, {
						key: 3,
						variant: "outline",
						"left-icon": "search",
						onClick: l[4] ||= (t) => O("match", e.item)
					}, {
						default: y(() => [s(g(_(T)("itemActions.matchMetadata")), 1)]),
						_: 1
					})) : i("", !0)
				]),
				cs.value.length ? (p(), a("div", ni, [o("span", ri, g(_(T)("detail.links")), 1), o("div", ii, [(p(!0), a(t, null, h(cs.value, (e) => (p(), a("a", {
					key: e.key,
					class: "media-detail__link",
					href: _(w)(e.url),
					target: "_blank",
					rel: "noopener noreferrer",
					"aria-label": _(T)("detail.openExternal", { provider: e.label })
				}, [o("span", null, g(e.label), 1), c(b, {
					name: "arrow-right",
					class: "media-detail__link-icon",
					"aria-hidden": "true"
				})], 8, ai))), 128))])])) : i("", !0),
				F.value.length || P.value.length ? (p(), a("div", oi, [F.value.length ? (p(), a("section", si, [o("h2", ci, g(_(T)("detail.crew")), 1), o("ul", li, [(p(!0), a(t, null, h(F.value, (t, n) => (p(), a("li", { key: `crew-${n}-${t.name}` }, [o("button", {
					type: "button",
					class: "media-detail__person",
					disabled: !e.chipsClickable,
					"aria-label": ac(t),
					onClick: (n) => e.chipsClickable && O("actor", t.name)
				}, [
					o("span", di, [t.profileUrl ? (p(), a("img", {
						key: 0,
						class: "media-detail__avatar-img",
						src: _(q)(t.profileUrl),
						alt: t.name,
						loading: "lazy",
						decoding: "async"
					}, null, 8, ea)) : (p(), a("span", {
						key: 1,
						class: "media-detail__avatar-initials",
						"data-initials": ic(t.name),
						"aria-hidden": "true"
					}, null, 8, ta))]),
					o("span", na, g(t.name), 1),
					t.sub ? (p(), a("span", ra, g(" ") + g(t.sub), 1)) : i("", !0)
				], 8, ui)]))), 128))])])) : i("", !0), P.value.length ? (p(), a("section", ia, [o("h2", aa, g(_(T)("detail.cast")), 1), o("ul", oa, [(p(!0), a(t, null, h(P.value, (t, n) => (p(), a("li", { key: `cast-${n}-${t.name}` }, [o("button", {
					type: "button",
					class: "media-detail__person",
					disabled: !e.chipsClickable,
					"aria-label": ac(t),
					onClick: (n) => e.chipsClickable && O("actor", t.name)
				}, [
					o("span", ca, [t.profileUrl ? (p(), a("img", {
						key: 0,
						class: "media-detail__avatar-img",
						src: _(q)(t.profileUrl),
						alt: t.name,
						loading: "lazy",
						decoding: "async"
					}, null, 8, la)) : (p(), a("span", {
						key: 1,
						class: "media-detail__avatar-initials",
						"data-initials": ic(t.name),
						"aria-hidden": "true"
					}, null, 8, ua))]),
					o("span", da, g(t.name), 1),
					t.sub ? (p(), a("span", eo, g(" ") + g(t.sub), 1)) : i("", !0)
				], 8, sa)]))), 128))])])) : i("", !0)])) : i("", !0)
			])]),
			e.item.files?.length ? (p(), a("section", to, [o("h2", no, g(_(T)("detail.files")), 1), o("ul", ro, [(p(!0), a(t, null, h(e.item.files, (e, t) => (p(), a("li", {
				key: t,
				class: "media-detail__file"
			}, [o("span", io, g(e.path), 1), o("span", ao, [
				e.container ? (p(), a("span", oo, g(e.container), 1)) : i("", !0),
				e.resolution ? (p(), a("span", so, g(e.resolution), 1)) : i("", !0),
				o("span", co, g(sc(e.size_bytes)), 1)
			])]))), 128))])])) : i("", !0),
			e.similarLoading || e.similar.length ? (p(), r(rt, {
				key: 4,
				class: "media-detail__similar",
				title: _(T)("detail.moreLikeThis"),
				items: e.similar,
				loading: e.similarLoading,
				"hide-when-empty": "",
				onPlay: l[5] ||= (e) => O("play", e),
				onWatchlist: l[6] ||= (e) => O("watchlist", e),
				onInfo: l[7] ||= (e) => O("info", e)
			}, null, 8, [
				"title",
				"items",
				"loading"
			])) : i("", !0),
			B.value ? (p(), r(nt, {
				key: 5,
				modelValue: V.value,
				"onUpdate:modelValue": l[8] ||= (e) => V.value = e,
				title: _(T)("detail.trailerModalTitle", { name: e.item.name }),
				size: "lg"
			}, {
				default: y(() => [o("div", lo, [o("iframe", {
					class: "media-detail__trailer-iframe",
					src: B.value,
					title: _(T)("detail.trailerFrameTitle", { name: e.item.name }),
					allow: "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture",
					allowfullscreen: "",
					referrerpolicy: "strict-origin-when-cross-origin",
					sandbox: "allow-scripts allow-same-origin allow-presentation allow-autoplay"
				}, null, 8, uo)])]),
				_: 1
			}, 8, ["modelValue", "title"])) : i("", !0),
			N.value ? (p(), r(ot, {
				key: 6,
				"model-value": !0,
				item: e.item,
				"onUpdate:modelValue": l[9] ||= (e) => N.value = !1
			}, null, 8, ["item"])) : i("", !0)
		]));
	}
}), O = /* @__PURE__ */ e({ default: () => k }), k = /*#__PURE__*/ T(D, [["__scopeId", "data-v-12302d31"]]);
export { O as n, k as t };

//# sourceMappingURL=MediaDetail-N0wLBreQ.js.map