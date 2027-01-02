import type { PlaylistSummary } from '../../api/client';
type BulkAction = 'add-to-playlist' | 'mark-watched' | 'remove-from-playlist';
type __VLS_Props = {
    /** Selected ids (drives the count text and the disabled floor). */
    count: number;
    /** Ids currently visible — “Select all” is a no-op when this is exhausted. */
    total: number;
    /** A fan-out is running: every control locks until it settles. */
    busy?: boolean;
    /** Which commands the owning page supports for this surface. */
    actions: readonly BulkAction[];
    /** Manageable playlists for the add disclosure; null = never fetched yet. */
    playlists?: readonly PlaylistSummary[] | null;
    /** The page is fetching `playlists` right now. */
    playlistsLoading?: boolean;
    /**
     * phlix-ui__pages::S-pages-034 (ui-pages-048): the fetch FAILED. A failed
     * list and an honest empty list are different states — `playlists: []`
     * means "this actor manages nothing", while this arm means "we could not
     * ask", and only the second owes a Retry. The page keeps `playlists` at
     * null here; the bar renders the line + retry click instead of the
     * no-playlists hint.
     */
    playlistsError?: boolean;
};
declare const __VLS_export: import("vue").DefineComponent<__VLS_Props, {}, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {} & {
    clear: () => any;
    "mark-watched": () => any;
    "add-to-playlist": (playlistId: string) => any;
    "remove-from-playlist": () => any;
    "select-all": () => any;
    "request-playlists": () => any;
}, string, import("vue").PublicProps, Readonly<__VLS_Props> & Readonly<{
    onClear?: (() => any) | undefined;
    "onMark-watched"?: (() => any) | undefined;
    "onAdd-to-playlist"?: ((playlistId: string) => any) | undefined;
    "onRemove-from-playlist"?: (() => any) | undefined;
    "onSelect-all"?: (() => any) | undefined;
    "onRequest-playlists"?: (() => any) | undefined;
}>, {
    playlists: readonly PlaylistSummary[] | null;
    busy: boolean;
    playlistsLoading: boolean;
    playlistsError: boolean;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, false, {}, any>;
declare const _default: typeof __VLS_export;
export default _default;
