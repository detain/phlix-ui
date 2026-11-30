# Dual-entry consumer-lock census (S-ui-once-43, finding phlix-ui-once-009)

Committed snapshots of every estate consumer's dependency manifests that
reference `@phlix/ui`, scanned for references to the `./player` subpath entry
(the `@phlix/ui/player` specifier). The law `src/test/dist-build-gate.test.ts`
enforces from these files: **no consumer manifest may reference
`@phlix/ui/player` while the dual-entry duplication stands** — a consumer
importing both entries gets two module identities for the same pinia store ids
(see the `DUPPLICATION REALITY` header of `src/player.ts`). The first real
reference must arrive in the same decision as the owner consolidate/retire
call, and this census reddens the build until it does.

One JSON per known consumer. Fields:

- `schema` — literal `phlix-ui/dual-entry-consumer-census/v1`.
- `consumer` — must equal the filename stem.
- `upstream_repo` — repo under `/home/sites/phlix/` the manifests were read from.
- `manifests_scanned` — the manifest files read (paths inside that repo).
- `repo_sha` — full 40-hex HEAD of the consumer repo at snapshot time.
- `snapshot_date` — ISO date of the snapshot.
- `phlix_ui_lines` — every line in those manifests containing `@phlix/ui`, verbatim.
- `player_entry_lines` — every line containing `@phlix/ui/player`. The law says: `[]`.

## Re-snapshot protocol (run when a consumer pin rotates, a consumer is added,
## or this arm goes red legitimately after the owner decision lands)

```sh
cd /home/sites/phlix
grep -n '@phlix/ui' phlix-server/web-ui/package.json phlix-server/web-ui/package-lock.json
grep -n '@phlix/ui' phlix-hub/web-ui/package.json phlix-hub/web-ui/package-lock.json
grep -n '@phlix/ui' phlix-tizen-client/package.json phlix-tizen-client/package-lock.json
grep -n '@phlix/ui' phlix-windows-client/package.json phlix-windows-client/package-lock.json
git -C <repo> rev-parse HEAD   # refresh repo_sha for every repo re-read
```

Copy the printed lines verbatim into the matching fixture, refresh
`snapshot_date`, and add the new consumer to `CONSUMER_CENSUS_FILES` in
`src/test/dist-build-gate.test.ts` in the same commit — the guard asserts the
file set equals that list, so silent additions and deletions are both red by
design. If any line contains `@phlix/ui/player`, do **not** re-baseline away
from it: that is the finding going live — route it to the owner
consolidate/retire decision for the `./player` entry first.
