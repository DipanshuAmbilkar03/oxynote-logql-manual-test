# Oxynote LogQL value completion — manual browser test

Manual verification for [oxynote/oxynote#500](https://github.com/oxynote/oxynote/pull/500)
on `fix/logql-regex-value-completions` at `dd1b018`.

The branch's Nuxt web app was run locally, and the real `QueryEditor` was
mounted in Chromium through a temporary page (`dev-query-test.vue`, included
here for reference only). Docker is not available in this environment, so
the Loki data source API was stubbed with three label values: `api`,
`api-gateway`, and `web`. The completion code under test is the branch code.

## Results

| Case | Input | Cursor | Result |
| --- | --- | --- | --- |
| 1 | `{app=~"api\|` | end | `api`, `api-gateway`, `web` suggested |
| 2 | `{app=~"a\|zz"}` | after `a`, before `\|` | all three still suggested (filters on `a`, not `azz`) |
| 3 | `{app=~"a\|zz"}` | after `a`, before `\|` | picking `api` yields `{app=~"a\|api"}` |

Case 1 is the original #495 reproduction. Case 2 is the "text after the
cursor must not filter the list" case from review. Case 3 confirms the
apply step replaces the whole alternative while keeping the other one.

- `case1.png` — completion after the pipe.
- `case2.png` — completion with the cursor in the middle of an alternative.
- `case3.png` — result after accepting `api`.
- `result.json` — raw labels and resulting query.
- `manual-test.js` — Playwright script.
- `mock-server.js` — stubbed Loki/auth API used by the harness.
- `dev-query-test.vue` — temporary page that mounts `QueryEditor`.
