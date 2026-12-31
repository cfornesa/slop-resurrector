# Line 3 Remote S1 Proof

## Scope and gate

The owner ruled on Dec 30, 2026 that web and mobile process remote repos with permission. They do not accept local files or folders. Q1 selects a fine-grained personal access token with read-only Contents permission, held in memory only. Public repos also have a no-token path. Q8 names current desktop Chrome, Firefox and Safari, iOS Safari and Android Chrome. Q13 builds on Stage 3. Q7 remains open. The bounds of 2,000 files, 50 MiB and 50 files without a token are test parameters only.

R1 and R2 of `docs/LINE3-REMOTE-DESIGN.md` define the permission and fetch plan. The design is at `a9837cc8abd807084f338a951cb65e0114b11fa7`. The fresh clone of `cfornesa/slop-resurrector` had `origin/codex/line3-stage3-browser-engine` at `88c951c8966cf98defeb3838f71e932a6b0a1d9a`. Gate 0 matched. The proof branch starts at that pin. The base proof records 327 tests, 326 pass, 0 fail and 1 skip. This lane did not run the suite or change product code.

## Tooling and assumptions

The uncommitted `.s1-proof/` directory holds the throwaway page, loopback server, browser runner, sanitized results and proof writer. The server follows the Stage 3 loopback harness pattern. The page has a token field, repo field and proof buttons. The field clears on change. The token stays in page memory. Forget clears the copy. The page uses GET requests to the fixed GitHub API host. The server does not receive tokens. No browser storage is used. The automated run used desktop Chrome 159.0.8154.113 and no real token.

The server listened on loopback only. Automatic approval review rejected the requested LAN listener because it would expose the token-capable page and embedded files to other LAN devices. The phone test requires a LAN listener. The page embeds recorded public Git blobs for the memory fixture. The fixture repeats these blobs under synthetic paths. It does not represent a fetch of 2,000 distinct files. Network evidence comes from Chrome DevTools Protocol and page results. Headers can change. All API paths below use `https://api.github.com`. The core rate limit was 60 requests per hour. The reset header was `1798678009` in this run.

## Automated proofs

### A1 — Preflight

GET `/repos/cfornesa/slop-resurrector` with an intentionally invalid Authorization header triggered OPTIONS on the same path. OPTIONS returned 204. `Access-Control-Allow-Origin: *` and `Access-Control-Allow-Headers` included Authorization. Chrome sent the real GET. It returned 401 with a JSON Bad credentials message. This proves preflight permission, not valid token access.

### A2 — Public tree

GET `/repos/cfornesa/slop-resurrector/git/trees/a9837cc8abd807084f338a951cb65e0114b11fa7?recursive=1` returned 200. The tree had 211 blobs and `truncated: false`. Rate limit 60, remaining 57, resource core.

### A3 — Blob bytes

GET `/repos/cfornesa/slop-resurrector/git/blobs/{sha}` with `Accept: application/vnd.github.raw+json` returned 200 for every row. SHA-1 covers the Git blob header, a zero byte and the exact response bytes. The JPEG failed strict UTF-8 decoding. Rate limit was 60. Remaining fell from 56 to 51. Text responses were text/plain. The JPEG was application/octet-stream.

| File | Bytes | UTF-8 | Tree SHA-1 | Computed SHA-1 | Result |
| --- | ---: | --- | --- | --- | --- |
| .gitattributes | 66 | True | `dfe0770424b2a19faf507a501ebfc23be8f54e7b` | `dfe0770424b2a19faf507a501ebfc23be8f54e7b` | MATCH |
| .github/workflows/ci.yml | 433 | True | `6fea74a560114f51ff65fb7d3fac5f2a8f3e5dcf` | `6fea74a560114f51ff65fb7d3fac5f2a8f3e5dcf` | MATCH |
| .gitignore | 2181 | True | `f0a44ae13a6930336a19f6ee2f4c79d361e74cab` | `f0a44ae13a6930336a19f6ee2f4c79d361e74cab` | MATCH |
| AGENTS.md | 2429 | True | `56ea235e20581b63d3973341cc486e141e3d898e` | `56ea235e20581b63d3973341cc486e141e3d898e` | MATCH |
| CLAUDE.md | 129 | True | `522d21a51be096fe00f0670ba252b39407443609` | `522d21a51be096fe00f0670ba252b39407443609` | MATCH |
| assets/logo-slop-resurrector.jpg | 19083 | False | `1bb1763ff17db2a8e21fbd77a5b0b8d264b691c4` | `1bb1763ff17db2a8e21fbd77a5b0b8d264b691c4` | MATCH |

### A4 — Invalid token

GET `/repos/cfornesa/slop-resurrector` with the invalid Authorization header returned 401. The JSON body had `message: "Bad credentials"`, `documentation_url: "https://docs.github.com/rest"` and `status: "401"`. No rate headers were exposed to the page.

### A5 — Missing repo

GET `/repos/cfornesa/s1-proof-missing-7d2f63a8` returned 404. The JSON body had `message: "Not Found"`, `documentation_url: "https://docs.github.com/rest/repos/repos#get-a-repository"` and `status: "404"`. Rate limit 60, remaining 50.

### A6 — Moved repo

GET `/repos/httpie/httpie` returned 301 with Location `https://api.github.com/repositories/3544424` in the Chrome network record. Fetch followed it. The final GET returned 200, name `httpie/cli`, and `redirected: true`. Rate limit 60, remaining 48.

### A7 — Pace

A serial tree GET followed by ten raw blob GETs took 801.6 ms. All 11 page responses were 200. Request paths in order were /repos/cfornesa/slop-resurrector/git/trees/a9837cc8abd807084f338a951cb65e0114b11fa7?recursive=1, /repos/cfornesa/slop-resurrector/git/blobs/dfe0770424b2a19faf507a501ebfc23be8f54e7b, /repos/cfornesa/slop-resurrector/git/blobs/6fea74a560114f51ff65fb7d3fac5f2a8f3e5dcf, /repos/cfornesa/slop-resurrector/git/blobs/f0a44ae13a6930336a19f6ee2f4c79d361e74cab, /repos/cfornesa/slop-resurrector/git/blobs/56ea235e20581b63d3973341cc486e141e3d898e, /repos/cfornesa/slop-resurrector/git/blobs/522d21a51be096fe00f0670ba252b39407443609, /repos/cfornesa/slop-resurrector/git/blobs/666a29256a1085a500611e84976ea36a6f19cdaa, /repos/cfornesa/slop-resurrector/git/blobs/8d572c105a53691d685ccd85e43a9a32b5e3c197, /repos/cfornesa/slop-resurrector/git/blobs/237ef8077f69ee36d9a20daf143249ab9ce0cac9, /repos/cfornesa/slop-resurrector/git/blobs/1ef6ef44bac885eac9e7f3f39c54fafd115a1547, /repos/cfornesa/slop-resurrector/git/blobs/4600402a19af6a8e685e9177e5a05b691920699b. Browser caching can affect elapsed time and the observed rate headers. The remaining values below are the headers read by the page.

| Request | Status | Remaining |
| ---: | ---: | ---: |
| 1 | 200 | 57 |
| 2 | 200 | 56 |
| 3 | 200 | 55 |
| 4 | 200 | 54 |
| 5 | 200 | 53 |
| 6 | 200 | 52 |
| 7 | 200 | 47 |
| 8 | 200 | 46 |
| 9 | 200 | 45 |
| 10 | 200 | 44 |
| 11 | 200 | 43 |

This small run supports serial fetches on this connection. It does not prove 800 requests per minute or eight concurrent requests are safe. S2 must read rate headers and handle rate and secondary limits. At 800 requests per minute, 2,000 blob requests alone take at least 150 seconds.

### A8 — Memory

Desktop Chrome held 2000 synthetic file entries and 26123200 bytes of copied, repeated recorded Git blobs. This reached the file bound and about 24.9 MiB of content. It did not reach 50 MiB. The page yielded during the test. It recorded 28 timer ticks in 321.7 ms. The page remained responsive to timers. Chrome reported 32795178 bytes of JS heap. This is not total browser memory. No API calls occurred during the fixture test. This does not prove full fetch, engine memory or phone behavior.

## Owner session

| Item | Result | Evidence |
| --- | --- | --- |
| H1 | NOT RUN | No owner token or repo list was used. |
| H2 | NOT RUN | No private repo tree was fetched. |
| H3 | NOT RUN | No phone browser or token paste was tested. The LAN listener was rejected by automatic review. |
| H4 | NOT RUN | No owner token session took place. |

## S2 reliance and limits

S2 may rely on the observed public tree shape, raw byte hash matches, CORS preflight behavior, error bodies and followed redirect in this Chrome run. It may use the measured serial pace as one observation. It may use the 2,000-entry fixture result for this desktop memory test only.

S2 must not assume private token access, repo listing, phone paste, phone memory, or a successful phone fetch. It must not assume 50 MiB memory safety, engine memory safety, a safe concurrent pace, or that Q7 is ruled. Other named browsers remain untested here. The owner session remains open. This lane changes no product code, merges nothing and closes no issue.
