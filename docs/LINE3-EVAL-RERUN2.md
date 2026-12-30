# Line 3 licence evaluation, second re-run

Gate verdict: FAIL. Do not expose licence answers on the web.

## Gate 0

PASS. HEAD and origin/main: `17facf7c8e252633955675cc58b8c8ccb86d1075`. Fresh clone. Branch `codex/line3-eval-rerun2`. Clean build: 301 tests, 300 pass, 0 fail, 1 skipped. Tool 0.34.0, schema 1.2, rules 8.

## Setup and frozen labels

Assumptions: use the prior labels and the specified diagnosis corrections only. Match complete expression parentheses without changing the ID. Exclude each installed project copy. Score development parts separately from totals. The tool runs with network access denied.

Corrections before the run: R2 chardet root ID null; R3b requests chardet ID null; R4b httpie chardet ID null; R5b httpie defusedxml ID null; R6 second QUnit notice, null and Unclear; R7 four requests extra names, null and Unclear. The setup.py lines are 104 for cryptography and pyOpenSSL, 105 for PySocks, and 106 for win_inet_pton. No other answer or identified ID changes. Evidence quotes use the complete cited line.

Frozen labels SHA-256: `c99d3b4054c3c8782e30dec8f7496a0f70e608b3ccc72fae2c4f99732f124b15`.

### Setup and installed lists

#### escape-string-regexp

Pin: `a7f7dabaf336bda98d2166848af15d9168b10bcf`. Git status before run: clean.

Setup: `npm install --no-package-lock --ignore-scripts --no-audit --no-fund`.

Full installed list (834 entries).

```text
node_modules/@babel/code-frame@7.12.11
node_modules/@babel/compat-data@7.29.17
node_modules/@babel/core/node_modules/@babel/code-frame@7.29.20
node_modules/@babel/core/node_modules/convert-source-map@2.0.0
node_modules/@babel/core/node_modules/semver@6.3.2
node_modules/@babel/core@7.29.21
node_modules/@babel/eslint-parser/node_modules/semver@6.3.2
node_modules/@babel/eslint-parser@7.29.20
node_modules/@babel/generator@7.29.21
node_modules/@babel/helper-compilation-targets/node_modules/semver@6.3.2
node_modules/@babel/helper-compilation-targets@7.29.17
node_modules/@babel/helper-globals@7.29.17
node_modules/@babel/helper-module-imports@7.29.17
node_modules/@babel/helper-module-transforms@7.29.20
node_modules/@babel/helper-string-parser@7.29.20
node_modules/@babel/helper-validator-identifier@7.29.20
node_modules/@babel/helper-validator-option@7.29.17
node_modules/@babel/helpers@7.29.20
node_modules/@babel/highlight/node_modules/ansi-styles@3.2.1
node_modules/@babel/highlight/node_modules/chalk@2.4.2
node_modules/@babel/highlight/node_modules/has-flag@3.0.0
node_modules/@babel/highlight/node_modules/supports-color@5.5.0
node_modules/@babel/highlight@7.25.9
node_modules/@babel/parser@7.29.21
node_modules/@babel/template/node_modules/@babel/code-frame@7.29.20
node_modules/@babel/template@7.29.17
node_modules/@babel/traverse/node_modules/@babel/code-frame@7.29.20
node_modules/@babel/traverse@7.29.20
node_modules/@babel/types@7.29.20
node_modules/@concordance/react/node_modules/arrify@1.0.1
node_modules/@concordance/react@2.0.0
node_modules/@eslint/eslintrc/node_modules/ignore@4.0.6
node_modules/@eslint/eslintrc/node_modules/strip-json-comments@3.1.1
node_modules/@eslint/eslintrc@0.4.3
node_modules/@humanwhocodes/config-array@0.5.0
node_modules/@humanwhocodes/object-schema@1.2.1
node_modules/@jridgewell/gen-mapping@0.3.13
node_modules/@jridgewell/remapping@2.3.5
node_modules/@jridgewell/resolve-uri@3.1.3
node_modules/@jridgewell/source-map@0.3.11
node_modules/@jridgewell/sourcemap-codec@1.6.0
node_modules/@jridgewell/trace-mapping@0.3.31
node_modules/@mrmlnc/readdir-enhanced@2.2.1
node_modules/@nicolo-ribaudo/eslint-scope-5-internals@5.1.1-v1
node_modules/@nodelib/fs.scandir@2.1.5
node_modules/@nodelib/fs.stat@2.0.5
node_modules/@nodelib/fs.walk@1.2.8
node_modules/@rtsao/scc@1.1.0
node_modules/@sindresorhus/is@0.14.0
node_modules/@szmarczak/http-timer@1.1.2
node_modules/@types/eslint@7.29.0
node_modules/@types/estree@1.0.11
node_modules/@types/glob@7.2.0
node_modules/@types/json-schema@7.0.15
node_modules/@types/json5@0.0.29
node_modules/@types/minimatch@5.1.2
node_modules/@types/minimist@1.2.5
node_modules/@types/node@26.6.12
node_modules/@types/normalize-package-data@2.4.4
node_modules/@types/parse-json@4.0.2
node_modules/@typescript-eslint/eslint-plugin@4.33.0
node_modules/@typescript-eslint/experimental-utils@4.33.0
node_modules/@typescript-eslint/parser@4.33.0
node_modules/@typescript-eslint/scope-manager@4.33.0
node_modules/@typescript-eslint/types@4.33.0
node_modules/@typescript-eslint/typescript-estree@4.33.0
node_modules/@typescript-eslint/visitor-keys@4.33.0
node_modules/@webassemblyjs/ast@1.14.1
node_modules/@webassemblyjs/floating-point-hex-parser@1.13.2
node_modules/@webassemblyjs/helper-api-error@1.13.2
node_modules/@webassemblyjs/helper-buffer@1.14.1
node_modules/@webassemblyjs/helper-numbers@1.13.2
node_modules/@webassemblyjs/helper-wasm-bytecode@1.13.2
node_modules/@webassemblyjs/helper-wasm-section@1.14.1
node_modules/@webassemblyjs/ieee754@1.13.2
node_modules/@webassemblyjs/leb128@1.13.2
node_modules/@webassemblyjs/utf8@1.13.2
node_modules/@webassemblyjs/wasm-edit@1.14.1
node_modules/@webassemblyjs/wasm-gen@1.14.1
node_modules/@webassemblyjs/wasm-opt@1.14.1
node_modules/@webassemblyjs/wasm-parser@1.14.1
node_modules/@webassemblyjs/wast-printer@1.14.1
node_modules/@xtuc/ieee754@1.2.0
node_modules/@xtuc/long@4.2.2
node_modules/acorn-jsx@5.3.2
node_modules/acorn-walk@8.3.5
node_modules/acorn@8.19.2
node_modules/aggregate-error@3.1.0
node_modules/ajv-formats/node_modules/ajv@8.21.0
node_modules/ajv-formats/node_modules/json-schema-traverse@1.1.0
node_modules/ajv-formats@3.0.1
node_modules/ajv@6.15.1
node_modules/ansi-align@3.0.1
node_modules/ansi-colors@4.1.3
node_modules/ansi-escapes/node_modules/type-fest@0.21.3
node_modules/ansi-escapes@4.3.2
node_modules/ansi-regex@5.0.1
node_modules/ansi-styles@5.2.0
node_modules/anymatch@3.1.3
node_modules/argparse@1.0.10
node_modules/arr-diff@4.0.0
node_modules/arr-flatten@1.1.0
node_modules/arr-union@3.1.0
node_modules/array-buffer-byte-length@1.0.2
node_modules/array-find-index@1.0.2
node_modules/array-includes@3.2.1
node_modules/array-union@2.1.0
node_modules/array-uniq@1.0.3
node_modules/array-unique@0.3.2
node_modules/array.prototype.findlastindex@1.2.6
node_modules/array.prototype.flat@1.3.3
node_modules/array.prototype.flatmap@1.3.3
node_modules/arraybuffer.prototype.slice@1.0.4
node_modules/arrgv@1.0.2
node_modules/arrify@2.0.1
node_modules/assign-symbols@1.0.0
node_modules/astral-regex@2.0.0
node_modules/async-function@1.0.0
node_modules/async-generator-function@1.0.0
node_modules/at-least-node@1.0.0
node_modules/atob@2.1.2
node_modules/ava@3.15.0
node_modules/available-typed-arrays@1.0.7
node_modules/balanced-match@1.0.2
node_modules/base/node_modules/define-property@1.0.0
node_modules/base64-js@1.5.1
node_modules/base@0.11.2
node_modules/baseline-browser-mapping@2.11.46
node_modules/binary-extensions@2.3.0
node_modules/bl@4.1.0
node_modules/blueimp-md5@2.19.0
node_modules/boxen/node_modules/camelcase@6.3.0
node_modules/boxen/node_modules/type-fest@0.20.2
node_modules/boxen@5.1.2
node_modules/brace-expansion@1.1.22
node_modules/braces@3.0.3
node_modules/browserslist@4.30.0
node_modules/buf-compare@1.0.1
node_modules/buffer-from@1.1.2
node_modules/buffer@5.7.1
node_modules/cache-base@1.0.1
node_modules/cacheable-request/node_modules/get-stream@5.2.0
node_modules/cacheable-request/node_modules/lowercase-keys@2.0.0
node_modules/cacheable-request@6.1.0
node_modules/call-bind-apply-helpers@1.0.2
node_modules/call-bind@1.0.9
node_modules/call-bound@1.0.4
node_modules/call-me-maybe@1.0.2
node_modules/callsites@3.1.0
node_modules/camelcase-keys@6.2.2
node_modules/camelcase@5.3.1
node_modules/caniuse-lite@1.0.30001835
node_modules/chalk/node_modules/ansi-styles@4.3.0
node_modules/chalk/node_modules/color-convert@2.0.1
node_modules/chalk/node_modules/color-name@1.1.4
node_modules/chalk@4.1.2
node_modules/chokidar@3.6.0
node_modules/chrome-trace-event@1.0.4
node_modules/chunkd@2.0.1
node_modules/ci-info@2.0.0
node_modules/ci-parallel-vars@1.0.1
node_modules/class-utils/node_modules/define-property@0.2.5
node_modules/class-utils/node_modules/is-descriptor@0.1.8
node_modules/class-utils@0.3.6
node_modules/clean-regexp@1.0.0
node_modules/clean-stack@2.2.0
node_modules/clean-yaml-object@0.1.0
node_modules/cli-boxes@2.2.1
node_modules/cli-cursor@3.1.0
node_modules/cli-spinners@2.9.2
node_modules/cli-truncate@2.1.0
node_modules/cliui@7.0.4
node_modules/clone-response@1.0.3
node_modules/clone@1.0.4
node_modules/code-excerpt@3.0.0
node_modules/collection-visit@1.0.0
node_modules/color-convert@1.9.3
node_modules/color-name@1.1.3
node_modules/commander@2.20.3
node_modules/common-path-prefix@3.0.0
node_modules/commondir@1.0.1
node_modules/component-emitter@1.3.1
node_modules/concat-map@0.0.1
node_modules/concordance@5.0.4
node_modules/configstore@5.0.1
node_modules/confusing-browser-globals@1.0.10
node_modules/convert-source-map@1.9.0
node_modules/convert-to-spaces@1.0.2
node_modules/copy-descriptor@0.1.1
node_modules/core-assert@0.2.1
node_modules/cosmiconfig/node_modules/parse-json@5.2.0
node_modules/cosmiconfig@7.1.0
node_modules/cross-spawn@7.1.2
node_modules/crypto-random-string@2.0.0
node_modules/currently-unhandled@0.4.1
node_modules/data-view-buffer@1.0.2
node_modules/data-view-byte-length@1.0.2
node_modules/data-view-byte-offset@1.0.1
node_modules/date-time@3.1.0
node_modules/debug@4.4.3
node_modules/decamelize-keys/node_modules/map-obj@1.0.1
node_modules/decamelize-keys@1.1.1
node_modules/decamelize@1.2.0
node_modules/decode-uri-component@0.2.2
node_modules/decompress-response@3.3.0
node_modules/deep-extend@0.6.0
node_modules/deep-is@0.1.4
node_modules/deep-strict-equal@0.2.0
node_modules/defaults@1.0.4
node_modules/defer-to-connect@1.1.3
node_modules/define-data-property@1.1.4
node_modules/define-properties@1.2.1
node_modules/define-property@2.0.2
node_modules/del@6.1.1
node_modules/dir-glob@3.0.1
node_modules/doctrine@3.0.0
node_modules/dot-prop@5.3.0
node_modules/dunder-proto@1.0.1
node_modules/duplexer3@0.1.5
node_modules/electron-to-chromium@1.5.516
node_modules/emittery@0.8.1
node_modules/emoji-regex@8.0.0
node_modules/end-of-stream@1.4.5
node_modules/enhance-visitors@1.0.0
node_modules/enhanced-resolve@0.9.1
node_modules/enquirer@2.4.1
node_modules/env-editor@0.4.2
node_modules/equal-length@1.0.1
node_modules/error-ex@1.3.4
node_modules/es-abstract-get@1.0.0
node_modules/es-abstract@1.24.2
node_modules/es-define-property@1.0.1
node_modules/es-errors@1.3.0
node_modules/es-object-atoms@1.1.2
node_modules/es-set-tostringtag@2.1.0
node_modules/es-shim-unscopables@1.1.0
node_modules/es-to-primitive@1.3.4
node_modules/escalade@3.2.0
node_modules/escape-goat@2.1.1
node_modules/escape-string-regexp@1.0.5
node_modules/eslint-config-prettier@7.2.0
node_modules/eslint-config-xo-typescript@0.38.0
node_modules/eslint-config-xo@0.35.0
node_modules/eslint-formatter-pretty@4.1.0
node_modules/eslint-import-resolver-node/node_modules/debug@3.2.7
node_modules/eslint-import-resolver-node/node_modules/resolve@2.0.0-next.7
node_modules/eslint-import-resolver-node@0.3.10
node_modules/eslint-import-resolver-webpack/node_modules/debug@3.2.7
node_modules/eslint-import-resolver-webpack/node_modules/resolve@2.0.0-next.7
node_modules/eslint-import-resolver-webpack/node_modules/semver@5.7.3
node_modules/eslint-import-resolver-webpack@0.13.11
node_modules/eslint-module-utils/node_modules/debug@3.2.7
node_modules/eslint-module-utils@2.14.0
node_modules/eslint-plugin-ava/node_modules/eslint-utils@2.1.0
node_modules/eslint-plugin-ava/node_modules/eslint-visitor-keys@1.3.0
node_modules/eslint-plugin-ava@11.0.0
node_modules/eslint-plugin-es/node_modules/eslint-utils@2.1.0
node_modules/eslint-plugin-es/node_modules/eslint-visitor-keys@1.3.0
node_modules/eslint-plugin-es@3.0.1
node_modules/eslint-plugin-eslint-comments@3.2.0
node_modules/eslint-plugin-import/node_modules/debug@3.2.7
node_modules/eslint-plugin-import/node_modules/doctrine@2.1.0
node_modules/eslint-plugin-import/node_modules/semver@6.3.2
node_modules/eslint-plugin-import@2.32.0
node_modules/eslint-plugin-no-use-extend-native@0.5.0
node_modules/eslint-plugin-node/node_modules/eslint-utils@2.1.0
node_modules/eslint-plugin-node/node_modules/eslint-visitor-keys@1.3.0
node_modules/eslint-plugin-node/node_modules/semver@6.3.2
node_modules/eslint-plugin-node@11.1.0
node_modules/eslint-plugin-prettier@3.4.1
node_modules/eslint-plugin-promise@4.3.1
node_modules/eslint-plugin-unicorn/node_modules/eslint-utils/node_modules/eslint-visitor-keys@1.3.0
node_modules/eslint-plugin-unicorn/node_modules/eslint-utils@2.1.0
node_modules/eslint-plugin-unicorn@28.0.2
node_modules/eslint-rule-docs@1.1.235
node_modules/eslint-scope@5.1.1
node_modules/eslint-template-visitor@2.3.2
node_modules/eslint-utils@3.0.0
node_modules/eslint-visitor-keys@2.1.0
node_modules/eslint/node_modules/escape-string-regexp@4.0.0
node_modules/eslint/node_modules/eslint-utils/node_modules/eslint-visitor-keys@1.3.0
node_modules/eslint/node_modules/eslint-utils@2.1.0
node_modules/eslint/node_modules/ignore@4.0.6
node_modules/eslint/node_modules/strip-json-comments@3.1.1
node_modules/eslint@7.32.0
node_modules/espree/node_modules/acorn@7.4.1
node_modules/espree/node_modules/eslint-visitor-keys@1.3.0
node_modules/espree@7.3.1
node_modules/esprima@4.0.1
node_modules/espurify@2.1.1
node_modules/esquery/node_modules/estraverse@5.3.0
node_modules/esquery@1.7.0
node_modules/esrecurse/node_modules/estraverse@5.3.0
node_modules/esrecurse@4.3.0
node_modules/estraverse@4.3.0
node_modules/esutils@2.0.3
node_modules/events@3.3.0
node_modules/execa/node_modules/get-stream@6.0.1
node_modules/execa@5.1.1
node_modules/expand-brackets/node_modules/debug@2.6.9
node_modules/expand-brackets/node_modules/define-property@0.2.5
node_modules/expand-brackets/node_modules/extend-shallow@2.0.1
node_modules/expand-brackets/node_modules/is-descriptor@0.1.8
node_modules/expand-brackets/node_modules/is-extendable@0.1.1
node_modules/expand-brackets/node_modules/ms@2.0.0
node_modules/expand-brackets@2.1.4
node_modules/extend-shallow@3.0.2
node_modules/extglob/node_modules/define-property@1.0.0
node_modules/extglob/node_modules/extend-shallow@2.0.1
node_modules/extglob/node_modules/is-extendable@0.1.1
node_modules/extglob@2.0.4
node_modules/fast-deep-equal@3.1.5
node_modules/fast-diff@1.3.0
node_modules/fast-glob@3.3.3
node_modules/fast-json-stable-stringify@2.1.0
node_modules/fast-levenshtein@2.0.6
node_modules/fast-uri@3.1.9
node_modules/fastq@1.20.5
node_modules/figures@3.2.0
node_modules/file-entry-cache@6.0.1
node_modules/fill-range@7.1.1
node_modules/find-cache-dir@3.3.2
node_modules/find-root@1.1.0
node_modules/find-up@3.0.0
node_modules/flat-cache/node_modules/json-buffer@3.0.1
node_modules/flat-cache/node_modules/keyv@4.5.4
node_modules/flat-cache@3.2.0
node_modules/flatted@3.6.1
node_modules/for-each@0.3.5
node_modules/for-in@1.0.2
node_modules/fragment-cache@0.2.1
node_modules/fs-extra@9.1.0
node_modules/fs.realpath@1.0.0
node_modules/fsevents@2.3.3
node_modules/function-bind@1.1.2
node_modules/function.prototype.name@1.2.0
node_modules/functional-red-black-tree@1.0.1
node_modules/functions-have-names@1.2.3
node_modules/generator-function@2.0.1
node_modules/gensync@1.0.0-beta.2
node_modules/get-caller-file@2.0.5
node_modules/get-intrinsic@1.3.2
node_modules/get-proto@1.0.1
node_modules/get-set-props@0.1.0
node_modules/get-stdin@8.0.0
node_modules/get-stream@4.1.0
node_modules/get-symbol-description@1.1.0
node_modules/get-value@2.0.6
node_modules/glob-parent@5.1.2
node_modules/glob-to-regexp@0.3.0
node_modules/glob@7.2.3
node_modules/global-dirs@3.0.1
node_modules/globals/node_modules/type-fest@0.20.2
node_modules/globals@13.24.0
node_modules/globalthis@1.0.4
node_modules/globby@11.1.0
node_modules/gopd@1.2.0
node_modules/got@9.6.0
node_modules/graceful-fs@4.2.12
node_modules/hard-rejection@2.1.0
node_modules/has-bigints@1.1.0
node_modules/has-flag@4.0.0
node_modules/has-property-descriptors@1.0.2
node_modules/has-proto@1.2.0
node_modules/has-symbols@1.1.0
node_modules/has-tostringtag@1.0.2
node_modules/has-value@1.0.0
node_modules/has-values/node_modules/is-number/node_modules/kind-of@3.2.2
node_modules/has-values/node_modules/is-number@3.0.0
node_modules/has-values/node_modules/kind-of@4.0.0
node_modules/has-values@1.0.0
node_modules/has-yarn@2.1.0
node_modules/hasown@2.0.4
node_modules/hosted-git-info@2.8.9
node_modules/http-cache-semantics@4.3.0
node_modules/human-signals@2.1.0
node_modules/ieee754@1.2.1
node_modules/ignore-by-default@2.1.0
node_modules/ignore@5.3.2
node_modules/import-fresh/node_modules/resolve-from@4.0.0
node_modules/import-fresh@3.3.1
node_modules/import-lazy@2.1.0
node_modules/import-local@3.2.0
node_modules/import-modules@2.1.0
node_modules/imurmurhash@0.1.4
node_modules/indent-string@4.0.0
node_modules/inflight@1.0.6
node_modules/inherits@2.0.4
node_modules/ini@2.0.0
node_modules/internal-slot@1.1.0
node_modules/interpret@1.4.0
node_modules/irregular-plurals@3.5.0
node_modules/is-absolute@1.0.0
node_modules/is-accessor-descriptor@1.0.2
node_modules/is-array-buffer@3.0.5
node_modules/is-arrayish@0.2.1
node_modules/is-async-function@2.1.1
node_modules/is-bigint@1.1.0
node_modules/is-binary-path@2.1.0
node_modules/is-boolean-object@1.2.2
node_modules/is-buffer@1.1.6
node_modules/is-callable@1.2.7
node_modules/is-ci@2.0.0
node_modules/is-core-module@2.19.0
node_modules/is-data-descriptor@1.0.1
node_modules/is-data-view@1.0.3
node_modules/is-date-object@1.1.0
node_modules/is-descriptor@1.0.4
node_modules/is-docker@2.2.1
node_modules/is-document.all@1.0.0
node_modules/is-error@2.2.2
node_modules/is-extendable/node_modules/is-plain-object@2.0.4
node_modules/is-extendable@1.0.1
node_modules/is-extglob@2.1.1
node_modules/is-finalizationregistry@1.1.1
node_modules/is-fullwidth-code-point@3.0.0
node_modules/is-generator-function@1.1.2
node_modules/is-get-set-prop@1.0.0
node_modules/is-glob@4.0.3
node_modules/is-installed-globally@0.4.0
node_modules/is-interactive@1.0.0
node_modules/is-js-type@2.0.0
node_modules/is-map@2.0.3
node_modules/is-negated-glob@1.0.0
node_modules/is-negative-zero@2.0.3
node_modules/is-npm@5.0.0
node_modules/is-number-object@1.1.1
node_modules/is-number@7.0.0
node_modules/is-obj-prop@1.0.0
node_modules/is-obj@2.0.0
node_modules/is-path-cwd@2.2.0
node_modules/is-path-inside@3.0.3
node_modules/is-plain-obj@1.1.0
node_modules/is-plain-object@5.1.0
node_modules/is-promise@4.0.0
node_modules/is-proto-prop@2.0.0
node_modules/is-regex@1.2.1
node_modules/is-relative@1.0.0
node_modules/is-set@2.0.3
node_modules/is-shared-array-buffer@1.0.4
node_modules/is-stream@2.0.1
node_modules/is-string@1.1.1
node_modules/is-symbol@1.1.1
node_modules/is-typed-array@1.1.15
node_modules/is-typedarray@1.0.0
node_modules/is-unc-path@1.0.0
node_modules/is-unicode-supported@0.1.0
node_modules/is-weakmap@2.0.2
node_modules/is-weakref@1.1.1
node_modules/is-weakset@2.0.4
node_modules/is-windows@1.0.2
node_modules/is-wsl@2.2.0
node_modules/is-yarn-global@0.3.0
node_modules/isarray@2.0.5
node_modules/isexe@2.0.0
node_modules/isobject@3.0.1
node_modules/jest-worker/node_modules/supports-color@8.1.1
node_modules/jest-worker@27.5.1
node_modules/js-string-escape@1.0.1
node_modules/js-tokens@4.0.0
node_modules/js-types@1.0.0
node_modules/js-yaml@3.15.3
node_modules/jsesc@3.1.0
node_modules/json-buffer@3.0.0
node_modules/json-parse-better-errors@1.0.2
node_modules/json-parse-even-better-errors@2.3.1
node_modules/json-schema-traverse@0.4.1
node_modules/json-stable-stringify-without-jsonify@1.0.1
node_modules/json5@2.2.3
node_modules/jsonfile@6.2.1
node_modules/keyv@3.1.0
node_modules/kind-of@6.0.3
node_modules/latest-version@5.1.0
node_modules/levn@0.4.1
node_modules/line-column-path/node_modules/type-fest@0.4.1
node_modules/line-column-path@2.0.0
node_modules/lines-and-columns@1.2.4
node_modules/load-json-file@5.3.0
node_modules/locate-path@3.0.0
node_modules/lodash.merge@4.6.2
node_modules/lodash@4.18.1
node_modules/log-symbols@4.1.0
node_modules/lowercase-keys@1.0.1
node_modules/lru-cache@5.1.1
node_modules/make-dir/node_modules/semver@6.3.2
node_modules/make-dir@3.1.0
node_modules/map-age-cleaner@0.1.3
node_modules/map-cache@0.2.2
node_modules/map-obj@4.3.0
node_modules/map-visit@1.0.0
node_modules/matcher/node_modules/escape-string-regexp@4.0.0
node_modules/matcher@3.0.0
node_modules/math-intrinsics@1.1.0
node_modules/md5-hex@3.0.1
node_modules/mem@8.1.1
node_modules/memory-fs@0.2.0
node_modules/meow/node_modules/type-fest@0.13.1
node_modules/meow@7.1.1
node_modules/merge-stream@2.0.0
node_modules/merge2@1.4.1
node_modules/micro-spelling-correcter@1.1.1
node_modules/micromatch@4.0.8
node_modules/mime-db@1.54.0
node_modules/mimic-fn@3.1.0
node_modules/mimic-response@1.0.1
node_modules/min-indent@1.0.1
node_modules/minimatch@3.1.5
node_modules/minimist-options/node_modules/arrify@1.0.1
node_modules/minimist-options@4.1.0
node_modules/minimist@1.2.8
node_modules/minimizer-webpack-plugin@5.16.3
node_modules/mixin-deep@1.3.2
node_modules/ms@2.1.3
node_modules/multimap@1.1.0
node_modules/nanomatch@1.2.13
node_modules/natural-compare@1.4.0
node_modules/node-exports-info/node_modules/semver@6.3.2
node_modules/node-exports-info@1.6.2
node_modules/node-releases@2.0.71
node_modules/normalize-package-data/node_modules/semver@5.7.3
node_modules/normalize-package-data@2.5.0
node_modules/normalize-path@3.0.0
node_modules/normalize-url@4.5.1
node_modules/npm-run-path@4.0.1
node_modules/obj-props@1.4.0
node_modules/object-copy/node_modules/define-property@0.2.5
node_modules/object-copy/node_modules/is-descriptor@0.1.8
node_modules/object-copy/node_modules/kind-of@3.2.2
node_modules/object-copy@0.1.0
node_modules/object-inspect@1.14.0
node_modules/object-keys@1.1.1
node_modules/object-visit@1.0.1
node_modules/object.assign@4.1.7
node_modules/object.entries@1.1.9
node_modules/object.fromentries@2.0.8
node_modules/object.groupby@1.0.3
node_modules/object.pick@1.3.0
node_modules/object.values@1.2.1
node_modules/once@1.4.0
node_modules/onetime/node_modules/mimic-fn@2.1.0
node_modules/onetime@5.1.2
node_modules/open-editor@3.0.0
node_modules/open@7.4.2
node_modules/optionator@0.9.4
node_modules/ora@5.4.1
node_modules/own-keys@1.0.2
node_modules/p-cancelable@1.1.0
node_modules/p-defer@1.0.0
node_modules/p-event@4.2.0
node_modules/p-finally@1.0.0
node_modules/p-limit@2.3.0
node_modules/p-locate@3.0.0
node_modules/p-map@4.0.0
node_modules/p-reduce@2.1.0
node_modules/p-timeout@3.2.0
node_modules/p-try@2.2.0
node_modules/package-json/node_modules/semver@6.3.2
node_modules/package-json@6.5.0
node_modules/parent-module@1.0.1
node_modules/parse-json@4.0.0
node_modules/parse-ms@2.1.0
node_modules/pascalcase@0.1.1
node_modules/path-dirname@1.0.2
node_modules/path-exists@3.0.0
node_modules/path-is-absolute@1.0.1
node_modules/path-key@3.1.1
node_modules/path-parse@1.0.7
node_modules/path-type@4.0.0
node_modules/picocolors@1.1.1
node_modules/picomatch@2.3.2
node_modules/pify@4.0.1
node_modules/pkg-conf@3.1.0
node_modules/pkg-dir/node_modules/find-up@4.1.0
node_modules/pkg-dir/node_modules/locate-path@5.0.0
node_modules/pkg-dir/node_modules/p-locate@4.1.0
node_modules/pkg-dir/node_modules/path-exists@4.0.0
node_modules/pkg-dir@4.2.0
node_modules/plur@4.0.0
node_modules/pluralize@8.0.0
node_modules/posix-character-classes@0.1.1
node_modules/possible-typed-array-names@1.1.0
node_modules/prelude-ls@1.2.1
node_modules/prepend-http@2.0.0
node_modules/prettier-linter-helpers@1.0.1
node_modules/prettier@2.8.8
node_modules/pretty-ms@7.0.1
node_modules/progress@2.0.3
node_modules/proto-props@2.0.0
node_modules/pump@3.0.4
node_modules/punycode@2.3.1
node_modules/pupa@2.1.1
node_modules/queue-microtask@1.2.3
node_modules/quick-lru@4.0.1
node_modules/rc/node_modules/ini@1.3.8
node_modules/rc@1.2.8
node_modules/read-pkg-up/node_modules/find-up@4.1.0
node_modules/read-pkg-up/node_modules/locate-path@5.0.0
node_modules/read-pkg-up/node_modules/p-locate@4.1.0
node_modules/read-pkg-up/node_modules/path-exists@4.0.0
node_modules/read-pkg-up/node_modules/type-fest@0.8.1
node_modules/read-pkg-up@7.0.1
node_modules/read-pkg/node_modules/parse-json@5.2.0
node_modules/read-pkg/node_modules/type-fest@0.6.0
node_modules/read-pkg@5.2.0
node_modules/readable-stream@3.6.2
node_modules/readdirp@3.6.0
node_modules/redent@3.0.0
node_modules/reflect.getprototypeof@1.0.10
node_modules/regex-not/node_modules/safe-regex@1.1.0
node_modules/regex-not@1.0.2
node_modules/regexp-tree@0.1.27
node_modules/regexp.prototype.flags@1.5.4
node_modules/regexpp@3.2.0
node_modules/registry-auth-token@4.2.2
node_modules/registry-url@5.1.0
node_modules/repeat-element@1.1.4
node_modules/repeat-string@1.6.1
node_modules/require-directory@2.1.1
node_modules/require-from-string@2.0.2
node_modules/reserved-words@0.1.2
node_modules/resolve-cwd@3.0.0
node_modules/resolve-from@5.0.0
node_modules/resolve-url@0.2.1
node_modules/resolve@1.22.14
node_modules/responselike@1.0.2
node_modules/restore-cursor@3.1.0
node_modules/ret@0.1.15
node_modules/reusify@1.1.0
node_modules/rimraf@3.0.2
node_modules/run-parallel@1.2.0
node_modules/safe-array-concat@1.1.4
node_modules/safe-buffer@5.2.1
node_modules/safe-push-apply@1.0.0
node_modules/safe-regex-test@1.1.0
node_modules/safe-regex@2.1.1
node_modules/schema-utils/node_modules/ajv-keywords@5.2.0
node_modules/schema-utils/node_modules/ajv@8.21.0
node_modules/schema-utils/node_modules/json-schema-traverse@1.1.0
node_modules/schema-utils@4.8.8
node_modules/semver-diff/node_modules/semver@6.3.2
node_modules/semver-diff@3.1.1
node_modules/semver@7.8.6
node_modules/serialize-error/node_modules/type-fest@0.13.1
node_modules/serialize-error@7.0.1
node_modules/set-function-length@1.2.2
node_modules/set-function-name@2.0.2
node_modules/set-proto@1.0.0
node_modules/set-value/node_modules/extend-shallow@2.0.1
node_modules/set-value/node_modules/is-extendable@0.1.1
node_modules/set-value/node_modules/is-plain-object@2.0.4
node_modules/set-value@2.0.1
node_modules/shebang-command@2.0.0
node_modules/shebang-regex@3.0.0
node_modules/side-channel-list@1.0.1
node_modules/side-channel-map@1.0.1
node_modules/side-channel-weakmap@1.0.2
node_modules/side-channel@1.1.1
node_modules/signal-exit@3.0.7
node_modules/slash@3.0.0
node_modules/slice-ansi/node_modules/ansi-styles@4.3.0
node_modules/slice-ansi/node_modules/color-convert@2.0.1
node_modules/slice-ansi/node_modules/color-name@1.1.4
node_modules/slice-ansi@3.0.0
node_modules/snapdragon-node/node_modules/define-property@1.0.0
node_modules/snapdragon-node@2.1.1
node_modules/snapdragon-util/node_modules/kind-of@3.2.2
node_modules/snapdragon-util@3.0.1
node_modules/snapdragon/node_modules/debug@2.6.9
node_modules/snapdragon/node_modules/define-property@0.2.5
node_modules/snapdragon/node_modules/extend-shallow@2.0.1
node_modules/snapdragon/node_modules/is-descriptor@0.1.8
node_modules/snapdragon/node_modules/is-extendable@0.1.1
node_modules/snapdragon/node_modules/ms@2.0.0
node_modules/snapdragon/node_modules/source-map@0.5.7
node_modules/snapdragon@0.8.2
node_modules/source-map-resolve@0.5.3
node_modules/source-map-support@0.5.21
node_modules/source-map-url@0.4.1
node_modules/source-map@0.6.1
node_modules/spdx-correct@3.2.0
node_modules/spdx-exceptions@2.5.0
node_modules/spdx-expression-parse@3.0.1
node_modules/spdx-license-ids@3.0.24
node_modules/split-string@3.1.0
node_modules/sprintf-js@1.0.3
node_modules/stack-utils/node_modules/escape-string-regexp@2.0.0
node_modules/stack-utils@2.0.6
node_modules/static-extend/node_modules/define-property@0.2.5
node_modules/static-extend/node_modules/is-descriptor@0.1.8
node_modules/static-extend@0.1.2
node_modules/stop-iteration-iterator@1.1.0
node_modules/string-width@4.2.3
node_modules/string.prototype.trim@1.2.11
node_modules/string.prototype.trimend@1.0.10
node_modules/string.prototype.trimstart@1.0.8
node_modules/string_decoder@1.4.0
node_modules/strip-ansi@6.0.1
node_modules/strip-bom@3.0.0
node_modules/strip-final-newline@2.0.0
node_modules/strip-indent@3.0.0
node_modules/strip-json-comments@2.0.1
node_modules/supertap@2.0.0
node_modules/supports-color@7.2.0
node_modules/supports-hyperlinks@2.3.0
node_modules/supports-preserve-symlinks-flag@1.0.0
node_modules/table/node_modules/ajv@8.21.0
node_modules/table/node_modules/ansi-styles@4.3.0
node_modules/table/node_modules/color-convert@2.0.1
node_modules/table/node_modules/color-name@1.1.4
node_modules/table/node_modules/json-schema-traverse@1.1.0
node_modules/table/node_modules/slice-ansi@4.0.0
node_modules/table@6.10.4
node_modules/tapable@0.1.10
node_modules/temp-dir@2.0.0
node_modules/term-size@2.2.1
node_modules/terser@5.51.4
node_modules/text-table@0.2.0
node_modules/time-zone@1.0.0
node_modules/to-absolute-glob@2.0.2
node_modules/to-object-path/node_modules/kind-of@3.2.2
node_modules/to-object-path@0.3.0
node_modules/to-readable-stream@1.0.0
node_modules/to-regex-range@5.0.1
node_modules/to-regex/node_modules/safe-regex@1.1.0
node_modules/to-regex@3.0.2
node_modules/trim-newlines@3.0.1
node_modules/trim-off-newlines@1.0.3
node_modules/tsconfig-paths/node_modules/json5@1.0.2
node_modules/tsconfig-paths@3.15.0
node_modules/tsd/node_modules/ansi-styles@4.3.0
node_modules/tsd/node_modules/boxen@4.2.0
node_modules/tsd/node_modules/chalk@3.0.0
node_modules/tsd/node_modules/color-convert@2.0.1
node_modules/tsd/node_modules/color-name@1.1.4
node_modules/tsd/node_modules/global-dirs@2.1.0
node_modules/tsd/node_modules/ini@1.3.7
node_modules/tsd/node_modules/is-installed-globally@0.3.2
node_modules/tsd/node_modules/is-npm@4.0.0
node_modules/tsd/node_modules/path-exists@4.0.0
node_modules/tsd/node_modules/type-fest@0.8.1
node_modules/tsd/node_modules/update-notifier@4.1.3
node_modules/tsd@0.14.0
node_modules/tslib@1.14.1
node_modules/tsutils@3.21.0
node_modules/type-check@0.4.0
node_modules/type-fest@0.3.1
node_modules/typed-array-buffer@1.0.3
node_modules/typed-array-byte-length@1.0.3
node_modules/typed-array-byte-offset@1.0.5
node_modules/typed-array-length@1.0.8
node_modules/typedarray-to-buffer@3.1.5
node_modules/typescript@4.9.5
node_modules/unbox-primitive@1.1.0
node_modules/unc-path-regex@0.1.2
node_modules/undici-types@8.9.0
node_modules/union-value/node_modules/is-extendable@0.1.1
node_modules/union-value@1.0.1
node_modules/unique-string@2.0.0
node_modules/universalify@2.0.1
node_modules/unset-value/node_modules/has-value/node_modules/isobject@2.1.0
node_modules/unset-value/node_modules/has-value@0.3.1
node_modules/unset-value/node_modules/has-values@0.1.4
node_modules/unset-value/node_modules/isarray@1.0.0
node_modules/unset-value@1.0.0
node_modules/update-browserslist-db@1.4.1
node_modules/update-notifier@5.1.0
node_modules/uri-js@4.4.1
node_modules/urix@0.1.0
node_modules/url-parse-lax@3.0.0
node_modules/use@3.1.1
node_modules/util-deprecate@1.0.2
node_modules/v8-compile-cache@2.4.0
node_modules/validate-npm-package-license@3.0.4
node_modules/watchpack@2.8.1
node_modules/wcwidth@1.0.1
node_modules/webpack-sources@3.8.1
node_modules/webpack/node_modules/enhanced-resolve@5.27.3
node_modules/webpack/node_modules/tapable@2.3.6
node_modules/webpack@5.114.5
node_modules/well-known-symbols@2.0.0
node_modules/which-boxed-primitive@1.1.1
node_modules/which-builtin-type@1.2.1
node_modules/which-collection@1.0.2
node_modules/which-typed-array@1.1.24
node_modules/which@2.0.2
node_modules/widest-line@3.1.0
node_modules/word-wrap@1.2.5
node_modules/wrap-ansi/node_modules/ansi-styles@4.3.0
node_modules/wrap-ansi/node_modules/color-convert@2.0.1
node_modules/wrap-ansi/node_modules/color-name@1.1.4
node_modules/wrap-ansi@7.0.0
node_modules/wrappy@1.0.2
node_modules/write-file-atomic@3.0.3
node_modules/xdg-basedir@4.0.0
node_modules/xo/node_modules/@nodelib/fs.stat@1.1.3
node_modules/xo/node_modules/array-union@1.0.2
node_modules/xo/node_modules/braces/node_modules/extend-shallow@2.0.1
node_modules/xo/node_modules/braces@2.3.2
node_modules/xo/node_modules/dir-glob@2.2.2
node_modules/xo/node_modules/fast-glob/node_modules/micromatch@3.1.10
node_modules/xo/node_modules/fast-glob@2.2.7
node_modules/xo/node_modules/fill-range/node_modules/extend-shallow@2.0.1
node_modules/xo/node_modules/fill-range@4.0.0
node_modules/xo/node_modules/find-up@5.0.0
node_modules/xo/node_modules/glob-parent/node_modules/is-glob@3.1.0
node_modules/xo/node_modules/glob-parent@3.1.0
node_modules/xo/node_modules/globby/node_modules/slash@2.0.0
node_modules/xo/node_modules/globby@9.2.0
node_modules/xo/node_modules/hosted-git-info@4.1.0
node_modules/xo/node_modules/ignore@4.0.6
node_modules/xo/node_modules/is-extendable@0.1.1
node_modules/xo/node_modules/is-number/node_modules/kind-of@3.2.2
node_modules/xo/node_modules/is-number@3.0.0
node_modules/xo/node_modules/locate-path@6.0.0
node_modules/xo/node_modules/lru-cache@6.0.0
node_modules/xo/node_modules/meow@9.0.0
node_modules/xo/node_modules/normalize-package-data@3.0.3
node_modules/xo/node_modules/p-limit@3.1.0
node_modules/xo/node_modules/p-locate@5.0.0
node_modules/xo/node_modules/path-exists@4.0.0
node_modules/xo/node_modules/path-type/node_modules/pify@3.0.0
node_modules/xo/node_modules/path-type@3.0.0
node_modules/xo/node_modules/to-regex-range@2.1.1
node_modules/xo/node_modules/type-fest@0.18.1
node_modules/xo/node_modules/yallist@4.0.0
node_modules/xo/node_modules/yargs-parser@20.2.9
node_modules/xo@0.38.2
node_modules/y18n@5.0.8
node_modules/yallist@3.1.1
node_modules/yaml@1.10.3
node_modules/yargs-parser@18.1.3
node_modules/yargs/node_modules/yargs-parser@20.2.9
node_modules/yargs@16.2.2
node_modules/yocto-queue@0.1.0
```

#### hasown

Pin: `65c9fc9cabca2f10170a5d037d2f7f9f6380e80f`. Git status before run: clean.

Setup: `npm install --no-package-lock --ignore-scripts --no-audit --no-fund`.

Full installed list (581 entries).

```text
node_modules/@andrewbranch/untar.js@1.0.4
node_modules/@arethetypeswrong/cli@0.18.6
node_modules/@arethetypeswrong/core/node_modules/typescript@5.6.1-rc
node_modules/@arethetypeswrong/core@0.18.5
node_modules/@cacheable/memory@2.2.2
node_modules/@cacheable/utils@2.5.2
node_modules/@colors/colors@1.5.0
node_modules/@eslint-community/eslint-utils/node_modules/eslint-visitor-keys@3.4.3
node_modules/@eslint-community/eslint-utils@4.10.1
node_modules/@eslint-community/regexpp@4.12.4
node_modules/@eslint/config-array/node_modules/balanced-match@4.0.4
node_modules/@eslint/config-array/node_modules/brace-expansion@5.1.6
node_modules/@eslint/config-array/node_modules/minimatch@11.0.31
node_modules/@eslint/config-array@0.23.7
node_modules/@eslint/config-helpers@0.7.0
node_modules/@eslint/core@1.2.1
node_modules/@eslint/eslintrc@3.3.7
node_modules/@eslint/object-schema@3.0.5
node_modules/@eslint/plugin-kit@0.7.3
node_modules/@humanfs/core@0.19.2
node_modules/@humanfs/node@0.16.8
node_modules/@humanfs/types@0.15.0
node_modules/@humanwhocodes/module-importer@1.0.1
node_modules/@humanwhocodes/retry@0.4.3
node_modules/@isaacs/nonrecursive-glob-match@1.1.14
node_modules/@keyv/bigmap/node_modules/hashery@1.5.1
node_modules/@keyv/bigmap/node_modules/hookified@1.15.1
node_modules/@keyv/bigmap@1.3.1
node_modules/@keyv/serialize@1.1.1
node_modules/@ljharb/eslint-config@22.2.5
node_modules/@ljharb/now@1.0.1
node_modules/@ljharb/resumer@0.1.3
node_modules/@ljharb/through@2.3.14
node_modules/@ljharb/tsconfig@0.3.2
node_modules/@loaderkit/resolve@1.0.7
node_modules/@sindresorhus/is@4.6.0
node_modules/@types/estree@1.0.11
node_modules/@types/function-bind@1.1.10
node_modules/@types/json-schema@7.0.15
node_modules/@types/node@26.6.12
node_modules/@types/tape@5.8.1
node_modules/@typescript/typescript-darwin-arm64@7.2.0-dev.20261217.1
node_modules/acorn-jsx@5.3.2
node_modules/acorn@8.19.2
node_modules/ajv@6.15.1
node_modules/ansi-escapes@7.3.0
node_modules/ansi-regex@6.6.0
node_modules/ansi-styles@4.3.0
node_modules/any-promise@1.3.0
node_modules/argparse@2.0.1
node_modules/array-buffer-byte-length@1.0.2
node_modules/array.prototype.every@1.1.7
node_modules/array.prototype.flatmap@1.3.3
node_modules/array.prototype.reduce@1.0.8
node_modules/array.prototype.with@1.1.6
node_modules/arraybuffer.prototype.slice@1.0.4
node_modules/async-function@1.0.0
node_modules/async-generator-function@1.0.0
node_modules/auto-changelog/node_modules/commander@7.2.0
node_modules/auto-changelog@2.7.0
node_modules/available-typed-arrays@1.0.7
node_modules/balanced-match@1.0.2
node_modules/brace-expansion@1.1.22
node_modules/cacheable@2.6.0
node_modules/call-bind-apply-helpers@1.0.2
node_modules/call-bind@1.0.9
node_modules/call-bound@1.0.4
node_modules/callsites@3.1.0
node_modules/camelcase@4.1.0
node_modules/chalk@4.1.2
node_modules/char-regex@1.0.2
node_modules/cjs-module-lexer@1.4.3
node_modules/cli-highlight/node_modules/cliui@7.0.4
node_modules/cli-highlight/node_modules/get-caller-file@2.0.5
node_modules/cli-highlight/node_modules/wrap-ansi@7.0.0
node_modules/cli-highlight/node_modules/y18n@5.0.8
node_modules/cli-highlight/node_modules/yargs-parser@20.2.9
node_modules/cli-highlight/node_modules/yargs@16.2.2
node_modules/cli-highlight@2.1.11
node_modules/cli-table3@0.6.5
node_modules/cliui/node_modules/ansi-regex@3.0.1
node_modules/cliui/node_modules/is-fullwidth-code-point@2.0.0
node_modules/cliui/node_modules/string-width@2.1.1
node_modules/cliui/node_modules/strip-ansi@4.0.0
node_modules/cliui@4.1.0
node_modules/code-point-at@1.1.0
node_modules/color-convert@2.0.1
node_modules/color-name@1.1.4
node_modules/commander@10.0.1
node_modules/concat-map@0.0.1
node_modules/cross-spawn@7.1.2
node_modules/data-view-buffer@1.0.2
node_modules/data-view-byte-length@1.0.2
node_modules/data-view-byte-offset@1.0.1
node_modules/debug@4.4.3
node_modules/decamelize@1.2.0
node_modules/deep-equal@2.2.3
node_modules/deep-is@0.1.4
node_modules/define-data-property@1.1.4
node_modules/define-properties@1.2.1
node_modules/defined@1.0.1
node_modules/dotignore@0.1.2
node_modules/dunder-proto@1.0.1
node_modules/emoji-regex@8.0.0
node_modules/emojilib@2.4.0
node_modules/entities@1.1.2
node_modules/environment@1.1.0
node_modules/es-abstract-get@1.0.0
node_modules/es-abstract@1.24.2
node_modules/es-array-method-boxes-properly@1.0.0
node_modules/es-define-property@1.0.1
node_modules/es-errors@1.3.0
node_modules/es-get-iterator@1.1.3
node_modules/es-lookup-scope@1.0.1
node_modules/es-object-atoms@1.1.2
node_modules/es-set-tostringtag@2.1.0
node_modules/es-shim-unscopables@1.1.0
node_modules/es-to-primitive@1.3.4
node_modules/es6-collections@0.5.6
node_modules/escalade@3.2.0
node_modules/escape-string-regexp@4.0.0
node_modules/escope/node_modules/estraverse@2.0.0
node_modules/escope@1.0.3
node_modules/eslint-scope@9.1.3
node_modules/eslint-visitor-keys@5.0.1
node_modules/eslint/node_modules/balanced-match@4.0.4
node_modules/eslint/node_modules/brace-expansion@5.1.6
node_modules/eslint/node_modules/espree@11.2.0
node_modules/eslint/node_modules/minimatch@11.0.31
node_modules/eslint@10.17.0
node_modules/espree/node_modules/eslint-visitor-keys@4.2.1
node_modules/espree@10.4.0
node_modules/esquery@1.7.0
node_modules/estraverse@5.3.0
node_modules/esutils@2.0.3
node_modules/evalmd/node_modules/acorn@7.4.1
node_modules/evalmd/node_modules/ansi-regex@2.1.1
node_modules/evalmd/node_modules/ansi-styles@2.2.1
node_modules/evalmd/node_modules/chalk@1.1.3
node_modules/evalmd/node_modules/escape-string-regexp@1.0.5
node_modules/evalmd/node_modules/estraverse@4.3.0
node_modules/evalmd/node_modules/strip-ansi@3.0.1
node_modules/evalmd/node_modules/supports-color@2.0.0
node_modules/evalmd@0.0.22
node_modules/execa/node_modules/cross-spawn@5.1.0
node_modules/execa/node_modules/lru-cache@4.1.5
node_modules/execa/node_modules/shebang-command@1.2.0
node_modules/execa/node_modules/shebang-regex@1.0.0
node_modules/execa/node_modules/which@1.3.1
node_modules/execa@0.7.0
node_modules/fast-deep-equal@3.1.5
node_modules/fast-json-stable-stringify@2.1.0
node_modules/fast-levenshtein@2.0.6
node_modules/fflate@0.8.4
node_modules/file-entry-cache@11.1.7
node_modules/find-up@5.0.0
node_modules/flat-cache@6.1.25
node_modules/flatted@3.6.1
node_modules/for-each@0.3.5
node_modules/fs.realpath@1.0.0
node_modules/function-bind@1.1.2
node_modules/function.prototype.name@1.2.0
node_modules/functions-have-names@1.2.3
node_modules/generator-function@2.0.1
node_modules/get-caller-file@1.0.3
node_modules/get-intrinsic@1.3.2
node_modules/get-package-type@0.1.0
node_modules/get-proto@1.0.1
node_modules/get-stream@3.0.0
node_modules/get-symbol-description@1.1.0
node_modules/glob-parent@6.0.2
node_modules/glob@7.2.3
node_modules/globals@14.0.0
node_modules/globalthis@1.0.4
node_modules/gopd@1.2.0
node_modules/handlebars@4.7.10
node_modules/has-ansi/node_modules/ansi-regex@2.1.1
node_modules/has-ansi@2.0.0
node_modules/has-bigints@1.1.0
node_modules/has-dynamic-import@2.1.1
node_modules/has-flag@4.0.0
node_modules/has-property-descriptors@1.0.2
node_modules/has-proto@1.2.0
node_modules/has-symbols@1.1.0
node_modules/has-tostringtag@1.0.2
node_modules/hashery@3.0.6
node_modules/hasown@2.0.4
node_modules/highlight.js@10.7.3
node_modules/hookified@3.3.1
node_modules/ignore@5.3.2
node_modules/import-cwd@3.0.0
node_modules/import-fresh@3.3.1
node_modules/import-from/node_modules/resolve-from@5.0.0
node_modules/import-from@3.0.0
node_modules/imurmurhash@0.1.4
node_modules/in-publish@2.0.1
node_modules/inflight@1.0.6
node_modules/inherits@2.0.4
node_modules/internal-slot@1.1.0
node_modules/invert-kv@1.0.0
node_modules/is-arguments@1.2.0
node_modules/is-array-buffer@3.0.5
node_modules/is-async-function@2.1.1
node_modules/is-bigint@1.1.0
node_modules/is-boolean-object@1.2.2
node_modules/is-callable@1.2.7
node_modules/is-core-module@2.19.0
node_modules/is-data-view@1.0.3
node_modules/is-date-object@1.1.0
node_modules/is-document.all@1.0.0
node_modules/is-extglob@2.1.1
node_modules/is-finalizationregistry@1.1.1
node_modules/is-fullwidth-code-point@3.0.0
node_modules/is-generator-function@1.1.2
node_modules/is-glob@4.0.3
node_modules/is-map@2.0.3
node_modules/is-negative-zero@2.0.3
node_modules/is-number-object@1.1.1
node_modules/is-regex@1.2.1
node_modules/is-set@2.0.3
node_modules/is-shared-array-buffer@1.0.4
node_modules/is-stream@1.1.0
node_modules/is-string@1.1.1
node_modules/is-symbol@1.1.1
node_modules/is-typed-array@1.1.15
node_modules/is-weakmap@2.0.2
node_modules/is-weakref@1.1.1
node_modules/is-weakset@2.0.4
node_modules/isarray@2.0.5
node_modules/isexe@2.0.0
node_modules/jiti@0.0.0
node_modules/js-yaml@4.3.3
node_modules/json-schema-traverse@0.4.1
node_modules/json-stable-stringify-without-jsonify@1.0.1
node_modules/keyv@5.6.0
node_modules/lcid@1.0.0
node_modules/levn@0.4.1
node_modules/linkify-it@1.2.4
node_modules/locate-path@6.0.0
node_modules/lodash._basecallback@3.3.1
node_modules/lodash._baseeachright@3.0.3
node_modules/lodash._basefind@3.0.0
node_modules/lodash._basefindindex@3.6.0
node_modules/lodash._baseforright@3.0.2
node_modules/lodash._baseisequal@3.0.7
node_modules/lodash._bindcallback@3.0.1
node_modules/lodash._getnative@3.9.1
node_modules/lodash.findlast@3.2.1
node_modules/lodash.isarguments@3.1.0
node_modules/lodash.isarray@3.0.4
node_modules/lodash.istypedarray@3.0.6
node_modules/lodash.keys@3.1.2
node_modules/lodash.pairs@3.0.1
node_modules/lodash@4.18.1
node_modules/lru-cache@11.6.8
node_modules/markdown-it/node_modules/argparse@1.0.10
node_modules/markdown-it@5.1.0
node_modules/marked-terminal/node_modules/chalk@5.6.2
node_modules/marked-terminal@7.3.1
node_modules/marked@9.1.6
node_modules/math-intrinsics@1.1.0
node_modules/mdurl@1.0.1
node_modules/mem@1.1.0
node_modules/mimic-fn@1.2.0
node_modules/minimatch@3.1.5
node_modules/minimist@1.2.8
node_modules/mkdirp@0.5.6
node_modules/mock-property@1.1.2
node_modules/ms@2.1.3
node_modules/mz@2.7.0
node_modules/natural-compare@1.4.0
node_modules/neo-async@2.6.2
node_modules/node-emoji@2.2.0
node_modules/node-exports-info/node_modules/semver@6.3.2
node_modules/node-exports-info@1.6.2
node_modules/npm-run-path/node_modules/path-key@2.0.1
node_modules/npm-run-path@2.0.2
node_modules/npmignore@0.3.6
node_modules/number-is-nan@1.0.1
node_modules/nyc/node_modules/align-text@0.1.4
node_modules/nyc/node_modules/amdefine@1.0.1
node_modules/nyc/node_modules/ansi-regex@2.1.1
node_modules/nyc/node_modules/ansi-styles@2.2.1
node_modules/nyc/node_modules/append-transform@0.4.0
node_modules/nyc/node_modules/archy@1.0.0
node_modules/nyc/node_modules/arr-diff@2.0.0
node_modules/nyc/node_modules/arr-flatten@1.0.3
node_modules/nyc/node_modules/array-unique@0.2.1
node_modules/nyc/node_modules/arrify@1.0.1
node_modules/nyc/node_modules/async@1.5.2
node_modules/nyc/node_modules/babel-code-frame@6.22.0
node_modules/nyc/node_modules/babel-generator@6.24.1
node_modules/nyc/node_modules/babel-messages@6.23.0
node_modules/nyc/node_modules/babel-runtime@6.23.0
node_modules/nyc/node_modules/babel-template@6.24.1
node_modules/nyc/node_modules/babel-traverse@6.24.1
node_modules/nyc/node_modules/babel-types@6.24.1
node_modules/nyc/node_modules/babylon@6.17.0
node_modules/nyc/node_modules/balanced-match@0.4.2
node_modules/nyc/node_modules/brace-expansion@1.1.7
node_modules/nyc/node_modules/braces@1.8.5
node_modules/nyc/node_modules/builtin-modules@1.1.1
node_modules/nyc/node_modules/caching-transform@1.0.1
node_modules/nyc/node_modules/camelcase@1.2.1
node_modules/nyc/node_modules/center-align@0.1.3
node_modules/nyc/node_modules/chalk@1.1.3
node_modules/nyc/node_modules/cliui/node_modules/wordwrap@0.0.2
node_modules/nyc/node_modules/cliui@2.1.0
node_modules/nyc/node_modules/code-point-at@1.1.0
node_modules/nyc/node_modules/commondir@1.0.1
node_modules/nyc/node_modules/concat-map@0.0.1
node_modules/nyc/node_modules/convert-source-map@1.5.0
node_modules/nyc/node_modules/core-js@2.4.1
node_modules/nyc/node_modules/cross-spawn@4.0.2
node_modules/nyc/node_modules/debug-log@1.0.1
node_modules/nyc/node_modules/debug@2.6.6
node_modules/nyc/node_modules/decamelize@1.2.0
node_modules/nyc/node_modules/default-require-extensions@1.0.0
node_modules/nyc/node_modules/detect-indent@4.0.0
node_modules/nyc/node_modules/error-ex@1.3.1
node_modules/nyc/node_modules/escape-string-regexp@1.0.5
node_modules/nyc/node_modules/esutils@2.0.2
node_modules/nyc/node_modules/expand-brackets@0.1.5
node_modules/nyc/node_modules/expand-range@1.8.2
node_modules/nyc/node_modules/extglob@0.3.2
node_modules/nyc/node_modules/filename-regex@2.0.1
node_modules/nyc/node_modules/fill-range@2.2.3
node_modules/nyc/node_modules/find-cache-dir@0.1.1
node_modules/nyc/node_modules/find-up@1.1.2
node_modules/nyc/node_modules/for-in@1.0.2
node_modules/nyc/node_modules/for-own@0.1.5
node_modules/nyc/node_modules/foreground-child@1.5.6
node_modules/nyc/node_modules/fs.realpath@1.0.0
node_modules/nyc/node_modules/get-caller-file@1.0.2
node_modules/nyc/node_modules/glob-base@0.3.0
node_modules/nyc/node_modules/glob-parent@2.0.0
node_modules/nyc/node_modules/glob@7.1.1
node_modules/nyc/node_modules/globals@9.17.0
node_modules/nyc/node_modules/graceful-fs@4.1.11
node_modules/nyc/node_modules/handlebars/node_modules/source-map@0.4.4
node_modules/nyc/node_modules/handlebars@4.0.8
node_modules/nyc/node_modules/has-ansi@2.0.0
node_modules/nyc/node_modules/has-flag@1.0.0
node_modules/nyc/node_modules/hosted-git-info@2.4.2
node_modules/nyc/node_modules/imurmurhash@0.1.4
node_modules/nyc/node_modules/inflight@1.0.6
node_modules/nyc/node_modules/inherits@2.0.3
node_modules/nyc/node_modules/invariant@2.2.2
node_modules/nyc/node_modules/invert-kv@1.0.0
node_modules/nyc/node_modules/is-arrayish@0.2.1
node_modules/nyc/node_modules/is-buffer@1.1.5
node_modules/nyc/node_modules/is-builtin-module@1.0.0
node_modules/nyc/node_modules/is-dotfile@1.0.2
node_modules/nyc/node_modules/is-equal-shallow@0.1.3
node_modules/nyc/node_modules/is-extendable@0.1.1
node_modules/nyc/node_modules/is-extglob@1.0.0
node_modules/nyc/node_modules/is-finite@1.0.2
node_modules/nyc/node_modules/is-fullwidth-code-point@1.0.0
node_modules/nyc/node_modules/is-glob@2.0.1
node_modules/nyc/node_modules/is-number@2.1.0
node_modules/nyc/node_modules/is-posix-bracket@0.1.1
node_modules/nyc/node_modules/is-primitive@2.0.0
node_modules/nyc/node_modules/is-utf8@0.2.1
node_modules/nyc/node_modules/isarray@1.0.0
node_modules/nyc/node_modules/isexe@2.0.0
node_modules/nyc/node_modules/isobject@2.1.0
node_modules/nyc/node_modules/istanbul-lib-coverage@1.1.0
node_modules/nyc/node_modules/istanbul-lib-hook@1.0.6
node_modules/nyc/node_modules/istanbul-lib-instrument@1.7.1
node_modules/nyc/node_modules/istanbul-lib-report/node_modules/supports-color@3.2.3
node_modules/nyc/node_modules/istanbul-lib-report@1.1.0
node_modules/nyc/node_modules/istanbul-lib-source-maps@1.2.0
node_modules/nyc/node_modules/istanbul-reports@1.1.0
node_modules/nyc/node_modules/js-tokens@3.0.1
node_modules/nyc/node_modules/jsesc@1.3.0
node_modules/nyc/node_modules/kind-of@3.2.0
node_modules/nyc/node_modules/lazy-cache@1.0.4
node_modules/nyc/node_modules/lcid@1.0.0
node_modules/nyc/node_modules/load-json-file@1.1.0
node_modules/nyc/node_modules/lodash@4.17.4
node_modules/nyc/node_modules/longest@1.0.1
node_modules/nyc/node_modules/loose-envify@1.3.1
node_modules/nyc/node_modules/lru-cache@4.0.2
node_modules/nyc/node_modules/md5-hex@1.3.0
node_modules/nyc/node_modules/md5-o-matic@0.1.1
node_modules/nyc/node_modules/merge-source-map@1.0.3
node_modules/nyc/node_modules/micromatch@2.3.11
node_modules/nyc/node_modules/minimatch@3.0.3
node_modules/nyc/node_modules/minimist@0.0.8
node_modules/nyc/node_modules/mkdirp@0.5.1
node_modules/nyc/node_modules/ms@0.7.3
node_modules/nyc/node_modules/normalize-package-data@2.3.8
node_modules/nyc/node_modules/normalize-path@2.1.1
node_modules/nyc/node_modules/number-is-nan@1.0.1
node_modules/nyc/node_modules/object-assign@4.1.1
node_modules/nyc/node_modules/object.omit@2.0.1
node_modules/nyc/node_modules/once@1.4.0
node_modules/nyc/node_modules/optimist@0.6.1
node_modules/nyc/node_modules/os-homedir@1.0.2
node_modules/nyc/node_modules/os-locale@1.4.0
node_modules/nyc/node_modules/parse-glob@3.0.4
node_modules/nyc/node_modules/parse-json@2.2.0
node_modules/nyc/node_modules/path-exists@2.1.0
node_modules/nyc/node_modules/path-is-absolute@1.0.1
node_modules/nyc/node_modules/path-parse@1.0.5
node_modules/nyc/node_modules/path-type@1.1.0
node_modules/nyc/node_modules/pify@2.3.0
node_modules/nyc/node_modules/pinkie-promise@2.0.1
node_modules/nyc/node_modules/pinkie@2.0.4
node_modules/nyc/node_modules/pkg-dir@1.0.0
node_modules/nyc/node_modules/preserve@0.2.0
node_modules/nyc/node_modules/pseudomap@1.0.2
node_modules/nyc/node_modules/randomatic@1.1.6
node_modules/nyc/node_modules/read-pkg-up@1.0.1
node_modules/nyc/node_modules/read-pkg@1.1.0
node_modules/nyc/node_modules/regenerator-runtime@0.10.5
node_modules/nyc/node_modules/regex-cache@0.4.3
node_modules/nyc/node_modules/remove-trailing-separator@1.0.1
node_modules/nyc/node_modules/repeat-element@1.1.2
node_modules/nyc/node_modules/repeat-string@1.6.1
node_modules/nyc/node_modules/repeating@2.0.1
node_modules/nyc/node_modules/require-directory@2.1.1
node_modules/nyc/node_modules/require-main-filename@1.0.1
node_modules/nyc/node_modules/resolve-from@2.0.0
node_modules/nyc/node_modules/right-align@0.1.3
node_modules/nyc/node_modules/rimraf@2.6.1
node_modules/nyc/node_modules/semver@5.3.0
node_modules/nyc/node_modules/set-blocking@2.0.0
node_modules/nyc/node_modules/signal-exit@3.0.2
node_modules/nyc/node_modules/slide@1.1.6
node_modules/nyc/node_modules/source-map@0.5.6
node_modules/nyc/node_modules/spawn-wrap/node_modules/signal-exit@2.1.2
node_modules/nyc/node_modules/spawn-wrap@1.2.4
node_modules/nyc/node_modules/spdx-correct@1.0.2
node_modules/nyc/node_modules/spdx-expression-parse@1.0.4
node_modules/nyc/node_modules/spdx-license-ids@1.2.2
node_modules/nyc/node_modules/string-width@1.0.2
node_modules/nyc/node_modules/strip-ansi@3.0.1
node_modules/nyc/node_modules/strip-bom@2.0.0
node_modules/nyc/node_modules/supports-color@2.0.0
node_modules/nyc/node_modules/test-exclude@4.1.0
node_modules/nyc/node_modules/to-fast-properties@1.0.3
node_modules/nyc/node_modules/trim-right@1.0.1
node_modules/nyc/node_modules/uglify-js/node_modules/yargs@3.10.0
node_modules/nyc/node_modules/uglify-js@2.8.22
node_modules/nyc/node_modules/uglify-to-browserify@1.0.2
node_modules/nyc/node_modules/validate-npm-package-license@3.0.1
node_modules/nyc/node_modules/which-module@1.0.0
node_modules/nyc/node_modules/which@1.2.14
node_modules/nyc/node_modules/window-size@0.1.0
node_modules/nyc/node_modules/wordwrap@0.0.3
node_modules/nyc/node_modules/wrap-ansi@2.1.0
node_modules/nyc/node_modules/wrappy@1.0.2
node_modules/nyc/node_modules/write-file-atomic@1.3.4
node_modules/nyc/node_modules/y18n@3.2.1
node_modules/nyc/node_modules/yallist@2.1.2
node_modules/nyc/node_modules/yargs-parser/node_modules/camelcase@3.0.0
node_modules/nyc/node_modules/yargs-parser@5.0.0
node_modules/nyc/node_modules/yargs/node_modules/camelcase@3.0.0
node_modules/nyc/node_modules/yargs/node_modules/cliui@3.2.0
node_modules/nyc/node_modules/yargs@7.1.0
node_modules/nyc@10.3.2
node_modules/object-assign@4.1.1
node_modules/object-inspect@1.14.0
node_modules/object-is@1.1.6
node_modules/object-keys@1.1.1
node_modules/object.assign@4.1.7
node_modules/object.entries@1.1.9
node_modules/object.getownpropertydescriptors@2.1.9
node_modules/object.values@1.2.1
node_modules/once@1.4.0
node_modules/optionator@0.9.4
node_modules/os-locale@2.1.0
node_modules/os-tmpdir@1.0.2
node_modules/own-keys@1.0.2
node_modules/p-finally@1.0.0
node_modules/p-limit@3.1.0
node_modules/p-locate@5.0.0
node_modules/p-try@1.0.0
node_modules/parent-module@1.0.1
node_modules/parse-github-url@1.0.4
node_modules/parse5-htmlparser2-tree-adapter/node_modules/parse5@6.0.1
node_modules/parse5-htmlparser2-tree-adapter@6.0.1
node_modules/parse5@5.1.1
node_modules/path-exists@4.0.0
node_modules/path-is-absolute@1.0.1
node_modules/path-key@3.1.1
node_modules/path-parse@1.0.7
node_modules/possible-typed-array-names@1.1.0
node_modules/prelude-ls@1.2.1
node_modules/pseudomap@1.0.2
node_modules/punycode@2.3.1
node_modules/qified@0.13.4
node_modules/reflect.getprototypeof@1.0.10
node_modules/regexp.prototype.flags@1.5.4
node_modules/require-directory@2.1.1
node_modules/require-main-filename@1.0.1
node_modules/resolve-from@4.0.0
node_modules/resolve@2.0.0-next.7
node_modules/safe-array-concat@1.1.4
node_modules/safe-publish-latest/node_modules/cliui@8.0.1
node_modules/safe-publish-latest/node_modules/get-caller-file@2.0.5
node_modules/safe-publish-latest/node_modules/wrap-ansi@7.0.0
node_modules/safe-publish-latest/node_modules/y18n@5.0.8
node_modules/safe-publish-latest/node_modules/yargs-parser@21.1.1
node_modules/safe-publish-latest/node_modules/yargs@17.7.3
node_modules/safe-publish-latest@2.1.0
node_modules/safe-push-apply@1.0.0
node_modules/safe-regex-test@1.1.0
node_modules/semver@7.8.6
node_modules/set-blocking@2.0.0
node_modules/set-function-length@1.2.2
node_modules/set-function-name@2.0.2
node_modules/set-proto@1.0.0
node_modules/shebang-command@2.0.0
node_modules/shebang-regex@3.0.0
node_modules/side-channel-list@1.0.1
node_modules/side-channel-map@1.0.1
node_modules/side-channel-weakmap@1.0.2
node_modules/side-channel@1.1.1
node_modules/signal-exit@3.0.7
node_modules/skin-tone@2.0.0
node_modules/source-map@0.6.1
node_modules/sprintf-js@1.0.3
node_modules/stop-iteration-iterator@1.1.0
node_modules/string-width@4.2.3
node_modules/string.prototype.trim@1.2.11
node_modules/string.prototype.trimend@1.0.10
node_modules/string.prototype.trimstart@1.0.8
node_modules/strip-ansi/node_modules/ansi-regex@5.0.1
node_modules/strip-ansi@6.0.1
node_modules/strip-eof@1.0.0
node_modules/strip-json-comments@3.1.1
node_modules/supports-color@7.2.0
node_modules/supports-hyperlinks@3.2.0
node_modules/supports-preserve-symlinks-flag@1.0.0
node_modules/tape@5.12.0
node_modules/thenify-all@1.6.0
node_modules/thenify@3.3.1
node_modules/type-check@0.4.0
node_modules/typed-array-buffer@1.0.3
node_modules/typed-array-byte-length@1.0.3
node_modules/typed-array-byte-offset@1.0.5
node_modules/typed-array-length@1.0.8
node_modules/typescript@7.2.0-dev.20261217.1
node_modules/uc.micro@1.0.6
node_modules/uglify-js@3.19.3
node_modules/unbox-primitive@1.1.0
node_modules/undici-types@8.9.0
node_modules/unicode-emoji-modifier-base@1.0.0
node_modules/uri-js@4.4.1
node_modules/util.promisify@1.1.3
node_modules/validate-npm-package-name@5.0.1
node_modules/which-boxed-primitive@1.1.1
node_modules/which-builtin-type@1.2.1
node_modules/which-collection@1.0.2
node_modules/which-module@2.0.1
node_modules/which-typed-array@1.1.24
node_modules/which@2.0.2
node_modules/word-wrap@1.2.5
node_modules/wordwrap@1.0.0
node_modules/wrap-ansi/node_modules/ansi-regex@2.1.1
node_modules/wrap-ansi/node_modules/is-fullwidth-code-point@1.0.0
node_modules/wrap-ansi/node_modules/string-width@1.0.2
node_modules/wrap-ansi/node_modules/strip-ansi@3.0.1
node_modules/wrap-ansi@2.1.0
node_modules/wrappy@1.0.2
node_modules/y18n@3.2.2
node_modules/yallist@2.1.2
node_modules/yargs-parser@9.0.2
node_modules/yargs/node_modules/ansi-regex@3.0.1
node_modules/yargs/node_modules/find-up@2.1.0
node_modules/yargs/node_modules/is-fullwidth-code-point@2.0.0
node_modules/yargs/node_modules/locate-path@2.0.0
node_modules/yargs/node_modules/p-limit@1.3.0
node_modules/yargs/node_modules/p-locate@2.0.0
node_modules/yargs/node_modules/path-exists@3.0.0
node_modules/yargs/node_modules/string-width@2.1.1
node_modules/yargs/node_modules/strip-ansi@4.0.0
node_modules/yargs@11.1.0
node_modules/yocto-queue@0.1.0
```

#### underscore

Pin: `e4743ab712b8ab42ad4ccb48b155034d02394e4d`. Git status before run: clean.

Setup: `npm install --no-package-lock --ignore-scripts --no-audit --no-fund`.

Full installed list (415 entries).

```text
node_modules/accepts@1.2.13
node_modules/active-x-obfuscator@0.0.1
node_modules/amdefine@1.0.1
node_modules/ansi-styles@1.0.0
node_modules/anymatch@1.3.2
node_modules/argparse/node_modules/underscore@1.7.0
node_modules/argparse@0.1.16
node_modules/arr-diff@2.0.0
node_modules/arr-flatten@1.1.0
node_modules/arr-union@3.1.0
node_modules/array-buffer-byte-length@1.0.2
node_modules/array-unique@0.2.1
node_modules/assign-symbols@1.0.0
node_modules/async-each@1.0.6
node_modules/async-function@1.0.0
node_modules/async-generator-function@1.0.0
node_modules/async@0.2.10
node_modules/atob@2.1.2
node_modules/available-typed-arrays@1.0.7
node_modules/balanced-match@1.0.2
node_modules/base/node_modules/define-property@1.0.0
node_modules/base/node_modules/isobject@3.0.1
node_modules/base64-url@1.2.1
node_modules/base64id@0.1.0
node_modules/base@0.11.2
node_modules/basic-auth-connect@1.0.0
node_modules/basic-auth@1.0.4
node_modules/batch@0.5.3
node_modules/binary-extensions@1.13.1
node_modules/bindings@1.5.0
node_modules/body-parser@1.13.3
node_modules/brace-expansion@1.1.22
node_modules/braces@1.8.5
node_modules/bytes@2.1.0
node_modules/cache-base/node_modules/isobject@3.0.1
node_modules/cache-base@1.0.1
node_modules/call-bind-apply-helpers@1.0.2
node_modules/call-bind@1.0.9
node_modules/call-bound@1.0.4
node_modules/camelcase@1.2.1
node_modules/chalk@0.4.0
node_modules/chokidar@1.7.0
node_modules/class-utils/node_modules/define-property@0.2.5
node_modules/class-utils/node_modules/is-descriptor@0.1.8
node_modules/class-utils/node_modules/isobject@3.0.1
node_modules/class-utils@0.3.6
node_modules/collection-visit@1.0.0
node_modules/colors@1.4.0
node_modules/commander@8.3.0
node_modules/component-emitter@1.3.1
node_modules/compressible@2.0.18
node_modules/compression@1.5.2
node_modules/concat-map@0.0.1
node_modules/connect-timeout@1.6.2
node_modules/connect@2.30.2
node_modules/content-type@1.0.5
node_modules/cookie-parser@1.3.5
node_modules/cookie-signature@1.0.6
node_modules/cookie@0.1.3
node_modules/copy-descriptor@0.1.1
node_modules/core-util-is@1.0.3
node_modules/crc@3.3.0
node_modules/csrf@3.0.6
node_modules/cssauron-esprima@0.0.1
node_modules/cssauron@1.1.2
node_modules/csurf@1.8.3
node_modules/debug@2.2.0
node_modules/decamelize@1.2.0
node_modules/decode-uri-component@0.2.2
node_modules/deep-equal/node_modules/isarray@2.0.5
node_modules/deep-equal@2.2.3
node_modules/deep-is@0.1.4
node_modules/define-data-property@1.1.4
node_modules/define-properties@1.2.1
node_modules/define-property/node_modules/isobject@3.0.1
node_modules/define-property@2.0.2
node_modules/depd@1.0.1
node_modules/destroy@1.0.4
node_modules/di@0.0.1
node_modules/docco@0.9.2
node_modules/doctrine@0.5.2
node_modules/dunder-proto@1.0.1
node_modules/ee-first@1.1.1
node_modules/errorhandler/node_modules/accepts@1.3.9
node_modules/errorhandler/node_modules/negotiator@0.6.5
node_modules/errorhandler@1.4.3
node_modules/es-define-property@1.0.1
node_modules/es-errors@1.3.0
node_modules/es-get-iterator/node_modules/isarray@2.0.5
node_modules/es-get-iterator@1.1.3
node_modules/es-object-atoms@1.1.2
node_modules/escape-html@1.0.3
node_modules/escope/node_modules/estraverse@2.0.0
node_modules/escope@1.0.3
node_modules/eslint@0.6.2
node_modules/esprima@1.2.5
node_modules/estraverse@1.3.2
node_modules/etag@1.7.0
node_modules/expand-brackets@0.1.5
node_modules/expand-range@1.8.2
node_modules/express-session/node_modules/uid-safe@2.0.0
node_modules/express-session@1.11.3
node_modules/extend-shallow/node_modules/is-extendable@1.0.1
node_modules/extend-shallow@3.0.2
node_modules/extglob@0.3.2
node_modules/fast-levenshtein@1.0.7
node_modules/file-uri-to-path@1.0.0
node_modules/filename-regex@2.0.1
node_modules/fill-range@2.2.4
node_modules/finalhandler/node_modules/escape-html@1.0.2
node_modules/finalhandler@0.4.0
node_modules/for-each@0.3.5
node_modules/for-in@1.0.2
node_modules/for-own@0.1.5
node_modules/fragment-cache@0.2.1
node_modules/fresh@0.3.0
node_modules/fs-extra@10.0.1
node_modules/fs.realpath@1.0.0
node_modules/fsevents@1.2.13
node_modules/function-bind@1.1.2
node_modules/functions-have-names@1.2.3
node_modules/generator-function@2.0.1
node_modules/get-intrinsic@1.3.2
node_modules/get-proto@1.0.1
node_modules/get-value@2.0.6
node_modules/glob-base@0.3.0
node_modules/glob-parent@2.0.0
node_modules/glob@3.2.11
node_modules/gopd@1.2.0
node_modules/graceful-fs@4.2.12
node_modules/has-bigints@1.1.0
node_modules/has-color@0.1.7
node_modules/has-property-descriptors@1.0.2
node_modules/has-symbols@1.1.0
node_modules/has-tostringtag@1.0.2
node_modules/has-value/node_modules/isobject@3.0.1
node_modules/has-value@1.0.0
node_modules/has-values/node_modules/is-number/node_modules/kind-of@3.2.2
node_modules/has-values/node_modules/is-number@3.0.0
node_modules/has-values/node_modules/kind-of@4.0.0
node_modules/has-values@1.0.0
node_modules/hasown@2.0.4
node_modules/highlight.js@11.3.1
node_modules/http-errors@1.3.1
node_modules/http-proxy/node_modules/colors@0.6.2
node_modules/http-proxy@0.10.4
node_modules/i@0.3.7
node_modules/iconv-lite@0.4.11
node_modules/inflight@1.0.6
node_modules/inherits@2.0.4
node_modules/internal-slot@1.1.0
node_modules/is-accessor-descriptor@1.0.2
node_modules/is-arguments@1.2.0
node_modules/is-array-buffer@3.0.5
node_modules/is-bigint@1.1.0
node_modules/is-binary-path@1.0.1
node_modules/is-boolean-object@1.2.2
node_modules/is-buffer@1.1.6
node_modules/is-callable@1.2.7
node_modules/is-data-descriptor@1.0.1
node_modules/is-date-object@1.1.0
node_modules/is-descriptor@1.0.4
node_modules/is-dotfile@1.0.3
node_modules/is-equal-shallow@0.1.3
node_modules/is-extendable@0.1.1
node_modules/is-extglob@1.0.0
node_modules/is-glob@2.0.1
node_modules/is-map@2.0.3
node_modules/is-number-object@1.1.1
node_modules/is-number@2.1.0
node_modules/is-plain-object/node_modules/isobject@3.0.1
node_modules/is-plain-object@2.0.4
node_modules/is-posix-bracket@0.1.1
node_modules/is-primitive@2.0.0
node_modules/is-regex@1.2.1
node_modules/is-set@2.0.3
node_modules/is-shared-array-buffer@1.0.4
node_modules/is-string@1.1.1
node_modules/is-symbol@1.1.1
node_modules/is-weakmap@2.0.2
node_modules/is-weakset@2.0.4
node_modules/is-windows@1.0.2
node_modules/isarray@1.0.0
node_modules/isobject@2.1.0
node_modules/js-yaml/node_modules/esprima@1.0.4
node_modules/js-yaml@3.0.2
node_modules/jsonfile@6.2.1
node_modules/karma-qunit@0.1.9
node_modules/karma/node_modules/glob@5.0.15
node_modules/karma/node_modules/graceful-fs@3.0.12
node_modules/karma/node_modules/minimatch@2.0.10
node_modules/karma@0.12.37
node_modules/kind-of@3.2.2
node_modules/levn@0.2.5
node_modules/lodash@3.10.1
node_modules/log4js@0.6.38
node_modules/lru-cache@2.7.3
node_modules/map-cache@0.2.2
node_modules/map-visit@1.0.0
node_modules/marked@4.0.19
node_modules/math-intrinsics@1.1.0
node_modules/math-random@1.0.4
node_modules/media-typer@0.3.0
node_modules/method-override/node_modules/debug@2.6.9
node_modules/method-override/node_modules/ms@2.0.0
node_modules/method-override/node_modules/vary@1.1.2
node_modules/method-override@2.3.10
node_modules/methods@1.1.2
node_modules/micromatch@2.3.11
node_modules/mime-db@1.54.0
node_modules/mime-types/node_modules/mime-db@1.52.0
node_modules/mime-types@2.1.35
node_modules/mime@1.6.0
node_modules/minimatch@0.3.0
node_modules/minimist@0.0.10
node_modules/mixin-deep/node_modules/is-extendable@1.0.1
node_modules/mixin-deep@1.3.2
node_modules/mkdirp/node_modules/minimist@1.2.8
node_modules/mkdirp@0.5.6
node_modules/morgan@1.6.1
node_modules/ms@0.7.1
node_modules/multiparty/node_modules/isarray@0.0.1
node_modules/multiparty/node_modules/readable-stream@1.1.14
node_modules/multiparty@3.3.2
node_modules/nan@2.30.0
node_modules/nanomatch/node_modules/arr-diff@4.0.0
node_modules/nanomatch/node_modules/array-unique@0.3.2
node_modules/nanomatch/node_modules/kind-of@6.0.3
node_modules/nanomatch@1.2.13
node_modules/natives@1.1.6
node_modules/ncp@0.4.2
node_modules/negotiator@0.5.3
node_modules/normalize-path@2.1.1
node_modules/object-assign@2.1.1
node_modules/object-copy/node_modules/define-property@0.2.5
node_modules/object-copy/node_modules/is-descriptor@0.1.8
node_modules/object-copy@0.1.0
node_modules/object-inspect@1.14.0
node_modules/object-is@1.1.6
node_modules/object-keys@1.1.1
node_modules/object-visit/node_modules/isobject@3.0.1
node_modules/object-visit@1.0.1
node_modules/object.assign@4.1.7
node_modules/object.omit@2.0.1
node_modules/object.pick/node_modules/isobject@3.0.1
node_modules/object.pick@1.3.0
node_modules/on-finished@2.3.0
node_modules/on-headers@1.0.2
node_modules/once@1.4.0
node_modules/optimist@0.6.1
node_modules/optionator@0.4.0
node_modules/options@0.0.6
node_modules/os-tmpdir@1.0.2
node_modules/parse-glob@3.0.4
node_modules/parseurl@1.3.3
node_modules/pascalcase@0.1.1
node_modules/path-is-absolute@1.0.1
node_modules/pause@0.1.0
node_modules/pkginfo@0.3.1
node_modules/policyfile@0.0.4
node_modules/posix-character-classes@0.1.1
node_modules/possible-typed-array-names@1.1.0
node_modules/prelude-ls@1.1.2
node_modules/preserve@0.2.0
node_modules/process-nextick-args@2.0.1
node_modules/pseudomap@1.0.2
node_modules/q@1.5.1
node_modules/qs@4.0.0
node_modules/qunit-cli@0.2.0
node_modules/qunitjs@1.23.1
node_modules/random-bytes@1.0.0
node_modules/randomatic/node_modules/is-number@4.0.0
node_modules/randomatic/node_modules/kind-of@6.0.3
node_modules/randomatic@3.1.1
node_modules/range-parser@1.0.3
node_modules/raw-body/node_modules/bytes@2.4.0
node_modules/raw-body/node_modules/iconv-lite@0.4.13
node_modules/raw-body@2.1.7
node_modules/readable-stream/node_modules/isarray@0.0.1
node_modules/readable-stream@1.0.34
node_modules/readdirp/node_modules/arr-diff@4.0.0
node_modules/readdirp/node_modules/array-unique@0.3.2
node_modules/readdirp/node_modules/braces/node_modules/extend-shallow@2.0.1
node_modules/readdirp/node_modules/braces@2.3.2
node_modules/readdirp/node_modules/debug@2.6.9
node_modules/readdirp/node_modules/expand-brackets/node_modules/define-property@0.2.5
node_modules/readdirp/node_modules/expand-brackets/node_modules/extend-shallow@2.0.1
node_modules/readdirp/node_modules/expand-brackets/node_modules/is-descriptor@0.1.8
node_modules/readdirp/node_modules/expand-brackets@2.1.4
node_modules/readdirp/node_modules/extglob/node_modules/define-property@1.0.0
node_modules/readdirp/node_modules/extglob/node_modules/extend-shallow@2.0.1
node_modules/readdirp/node_modules/extglob@2.0.4
node_modules/readdirp/node_modules/fill-range/node_modules/extend-shallow@2.0.1
node_modules/readdirp/node_modules/fill-range@4.0.0
node_modules/readdirp/node_modules/is-number/node_modules/kind-of@3.2.2
node_modules/readdirp/node_modules/is-number@3.0.0
node_modules/readdirp/node_modules/isobject@3.0.1
node_modules/readdirp/node_modules/kind-of@6.0.3
node_modules/readdirp/node_modules/micromatch@3.1.10
node_modules/readdirp/node_modules/ms@2.0.0
node_modules/readdirp/node_modules/readable-stream@2.3.8
node_modules/readdirp/node_modules/string_decoder@1.1.1
node_modules/readdirp@2.2.1
node_modules/redis@0.7.3
node_modules/regex-cache@0.4.4
node_modules/regex-not@1.0.2
node_modules/regexp.prototype.flags@1.5.4
node_modules/remove-trailing-separator@1.1.0
node_modules/repeat-element@1.1.4
node_modules/repeat-string@1.6.1
node_modules/resolve-url@0.2.1
node_modules/response-time/node_modules/depd@2.0.0
node_modules/response-time/node_modules/on-headers@1.1.0
node_modules/response-time@2.3.4
node_modules/ret@0.1.15
node_modules/rimraf/node_modules/glob@7.2.3
node_modules/rimraf/node_modules/minimatch@3.1.5
node_modules/rimraf@2.7.1
node_modules/rndm@1.2.0
node_modules/safe-buffer@5.1.2
node_modules/safe-regex-test@1.1.0
node_modules/safe-regex@1.1.0
node_modules/semver@4.3.6
node_modules/send/node_modules/depd@1.1.2
node_modules/send/node_modules/mime@1.3.4
node_modules/send/node_modules/statuses@1.2.1
node_modules/send@0.13.2
node_modules/serve-favicon/node_modules/ms@0.7.2
node_modules/serve-favicon@2.3.2
node_modules/serve-index@1.7.3
node_modules/serve-static@1.10.3
node_modules/set-function-length@1.2.2
node_modules/set-function-name@2.0.2
node_modules/set-value/node_modules/extend-shallow@2.0.1
node_modules/set-value@2.0.1
node_modules/side-channel-list@1.0.1
node_modules/side-channel-map@1.0.1
node_modules/side-channel-weakmap@1.0.2
node_modules/side-channel@1.1.1
node_modules/sigmund@1.0.1
node_modules/snapdragon-node/node_modules/define-property@1.0.0
node_modules/snapdragon-node/node_modules/isobject@3.0.1
node_modules/snapdragon-node@2.1.1
node_modules/snapdragon-util@3.0.1
node_modules/snapdragon/node_modules/define-property@0.2.5
node_modules/snapdragon/node_modules/extend-shallow@2.0.1
node_modules/snapdragon/node_modules/is-descriptor@0.1.8
node_modules/snapdragon/node_modules/source-map@0.5.7
node_modules/snapdragon@0.8.2
node_modules/socket.io-client/node_modules/uglify-js@1.2.5
node_modules/socket.io-client@0.9.16
node_modules/socket.io@0.9.16
node_modules/source-map-resolve@0.5.3
node_modules/source-map-url@0.4.1
node_modules/source-map@0.4.4
node_modules/split-string@3.1.0
node_modules/static-extend/node_modules/define-property@0.2.5
node_modules/static-extend/node_modules/is-descriptor@0.1.8
node_modules/static-extend@0.1.2
node_modules/statuses@1.5.0
node_modules/stop-iteration-iterator@1.1.0
node_modules/stream-counter/node_modules/isarray@0.0.1
node_modules/stream-counter/node_modules/readable-stream@1.1.14
node_modules/stream-counter@0.2.0
node_modules/string_decoder@0.10.31
node_modules/strip-ansi@0.1.1
node_modules/strip-json-comments@0.1.3
node_modules/text-table@0.2.0
node_modules/through@2.3.8
node_modules/tinycolor@0.0.1
node_modules/tmp@0.0.33
node_modules/to-object-path@0.3.0
node_modules/to-regex-range/node_modules/is-number@3.0.0
node_modules/to-regex-range@2.1.1
node_modules/to-regex@3.0.2
node_modules/tsscmp@1.0.5
node_modules/type-check@0.3.2
node_modules/type-is@1.6.18
node_modules/uglify-js/node_modules/source-map@0.1.34
node_modules/uglify-js@2.4.24
node_modules/uglify-to-browserify@1.0.2
node_modules/uid-safe@2.1.4
node_modules/underscore.string@2.4.0
node_modules/underscore@1.13.9
node_modules/union-value@1.0.1
node_modules/universalify@2.0.1
node_modules/unpipe@1.0.0
node_modules/unset-value/node_modules/has-value/node_modules/isobject@2.1.0
node_modules/unset-value/node_modules/has-value@0.3.1
node_modules/unset-value/node_modules/has-values@0.1.4
node_modules/unset-value/node_modules/isobject@3.0.1
node_modules/unset-value@1.0.0
node_modules/urix@0.1.0
node_modules/use@3.1.1
node_modules/useragent/node_modules/lru-cache@4.1.5
node_modules/useragent@2.3.0
node_modules/util-deprecate@1.0.2
node_modules/utile@0.2.1
node_modules/utils-merge@1.0.0
node_modules/vary@1.0.1
node_modules/vhost@3.0.2
node_modules/which-boxed-primitive@1.1.1
node_modules/which-collection@1.0.2
node_modules/which-typed-array@1.1.24
node_modules/window-size@0.1.0
node_modules/wordwrap@0.0.3
node_modules/wrappy@1.0.2
node_modules/ws/node_modules/commander@2.1.0
node_modules/ws/node_modules/nan@1.0.0
node_modules/ws@0.4.32
node_modules/xmlhttprequest@1.4.2
node_modules/yallist@2.1.2
node_modules/yargs/node_modules/wordwrap@0.0.2
node_modules/yargs@3.5.4
node_modules/zeparser@0.0.5
```

#### node-tutorial

Pin: `5be3eef6850da6b7649b65671b91f494340b24d7`. Git status before run: clean.

Setup: `npm install --no-package-lock --ignore-scripts --no-audit --no-fund`.

Full installed list (81 entries).

```text
node_modules/@types/bson@4.0.5
node_modules/@types/mongodb@3.6.20
node_modules/@types/node@26.6.12
node_modules/accepts@1.3.9
node_modules/array-flatten@1.1.1
node_modules/basic-auth@2.0.1
node_modules/bl@2.2.1
node_modules/body-parser@1.18.3
node_modules/bson@1.1.6
node_modules/bytes@3.0.0
node_modules/content-disposition@0.5.2
node_modules/content-type@1.0.5
node_modules/cookie-parser@1.4.7
node_modules/cookie-signature@1.0.6
node_modules/cookie@0.7.2
node_modules/core-util-is@1.0.3
node_modules/debug@2.6.9
node_modules/denque@1.5.1
node_modules/depd@1.1.2
node_modules/destroy@1.0.4
node_modules/ee-first@1.1.1
node_modules/ejs@2.6.2
node_modules/encodeurl@1.0.4
node_modules/escape-html@1.0.3
node_modules/etag@1.8.1
node_modules/express/node_modules/cookie@0.3.1
node_modules/express@4.16.4
node_modules/finalhandler@1.1.1
node_modules/forwarded@0.2.0
node_modules/fresh@0.5.2
node_modules/http-errors@1.6.3
node_modules/iconv-lite@0.4.23
node_modules/inherits@2.0.3
node_modules/ipaddr.js@1.9.1
node_modules/isarray@1.0.0
node_modules/media-typer@0.3.0
node_modules/memory-pager@1.5.0
node_modules/merge-descriptors@1.0.1
node_modules/methods@1.1.2
node_modules/mime-db@1.52.0
node_modules/mime-types@2.1.35
node_modules/mime@1.4.1
node_modules/mongodb@3.7.4
node_modules/monk-middleware-cast-ids@0.2.1
node_modules/monk-middleware-fields@0.2.0
node_modules/monk-middleware-handle-callback@0.2.2
node_modules/monk-middleware-options@0.2.1
node_modules/monk-middleware-query@0.2.0
node_modules/monk-middleware-wait-for-connection@0.2.0
node_modules/monk@7.3.4
node_modules/morgan@1.9.1
node_modules/ms@2.0.0
node_modules/negotiator@0.6.5
node_modules/object-assign@4.1.1
node_modules/on-finished@2.3.0
node_modules/on-headers@1.0.2
node_modules/optional-require@1.1.10
node_modules/parseurl@1.3.3
node_modules/path-to-regexp@0.1.7
node_modules/process-nextick-args@2.0.1
node_modules/proxy-addr@2.0.8
node_modules/qs@6.5.2
node_modules/range-parser@1.2.1
node_modules/raw-body@2.3.3
node_modules/readable-stream@2.3.8
node_modules/require-at@1.0.6
node_modules/safe-buffer@5.1.2
node_modules/safer-buffer@2.1.2
node_modules/saslprep@1.0.3
node_modules/send@0.16.2
node_modules/serve-static@1.13.2
node_modules/setprototypeof@1.1.0
node_modules/sparse-bitfield@3.0.3
node_modules/statuses@1.4.0
node_modules/string_decoder@1.1.1
node_modules/type-is@1.6.18
node_modules/undici-types@8.9.0
node_modules/unpipe@1.0.0
node_modules/util-deprecate@1.0.2
node_modules/utils-merge@1.0.1
node_modules/vary@1.1.2
```

#### six

Pin: `c8e394065cd541a16c040515dc0afb85cf22a7c3`. Git status before run: clean.

Setup: `python3 -m venv --without-pip .venv; python3 -m pip --python .venv install .`.

Full installed list (1 entries).

```text
six-1.17.0
```

#### idna

Pin: `90dd38fc89ac02e34ca94e679f90b70945342149`. Git status before run: clean.

Setup: `python3 -m venv --without-pip .venv; python3 -m pip --python .venv install .`.

Full installed list (1 entries).

```text
idna-3.22
```

#### chardet

Pin: `fa905b359cbcaba93a35fd6429ba9ec4b156c1c1`. Git status before run: clean.

Setup: `python3 -m venv --without-pip .venv; python3 -m pip --python .venv install .`.

Full installed list (1 entries).

```text
chardet-5.2.0
```

#### requests

Pin: `c2b307dbefe21177af03f9feb37181a89a799fcc`. Git status before run: clean.

Setup: `python3 -m venv --without-pip .venv; python3 -m pip --python .venv install .`.

Full installed list (5 entries).

```text
certifi-2026.11.20
chardet-4.0.0
idna-2.10
requests-2.25.1
urllib3-1.26.20
```

#### httpie

Pin: `42af2f786f4e3bf005636aca02e4442128f0115e`. Git status before run: clean.

Setup: `python3 -m venv --without-pip .venv; python3 -m pip --python .venv install .` with requests==2.25.1 and chardet==4.0.0.

Full installed list (12 entries).

```text
PySocks-1.7.1
certifi-2026.11.20
chardet-4.0.0
charset_normalizer-3.5.3
defusedxml-0.7.1
httpie-2.6.0
idna-2.10
pygments-2.21.1
requests-2.25.1
requests_toolbelt-1.0.0
setuptools-84.2.1
urllib3-1.26.20
```

#### packaging

Pin: `914ad35fce39be11e4c997aea03cfb57537f60aa`. Git status before run: clean.

Setup: `python3 -m venv --without-pip .venv; python3 -m pip --python .venv install .`.

Full installed list (1 entries).

```text
packaging-26.5.dev0
```

### Labels fixed before the tool run

| Repo | Part | Kind | licenceId | declaredLicenceId | Answer | Evidence | Quote |
|---|---|---|---|---|---|---|---|
| escape-string-regexp | root | root | MIT | MIT | Allowed with conditions | license:1 | MIT License |
| escape-string-regexp | ava | dependency (dev) | MIT | MIT | Allowed with conditions | node_modules/ava/package.json:5 | 	"license": "MIT", |
| escape-string-regexp | tsd | dependency (dev) | MIT | MIT | Allowed with conditions | node_modules/tsd/package.json:5 | 	"license": "MIT", |
| escape-string-regexp | xo | dependency (dev) | MIT | MIT | Allowed with conditions | node_modules/xo/package.json:5 | 	"license": "MIT", |
| hasown | root | root | MIT | MIT | Allowed with conditions | LICENSE:1 | MIT License |
| hasown | function-bind | dependency | MIT | MIT | Allowed with conditions | node_modules/function-bind/package.json:45 |   "license": "MIT", |
| hasown | @arethetypeswrong/cli | dependency (dev) | MIT | MIT | Allowed with conditions | node_modules/@arethetypeswrong/cli/package.json:16 |   "license": "MIT", |
| hasown | @ljharb/eslint-config | dependency (dev) | MIT | MIT | Allowed with conditions | node_modules/@ljharb/eslint-config/package.json:9 | 	"license": "MIT", |
| hasown | @ljharb/tsconfig | dependency (dev) | MIT | MIT | Allowed with conditions | node_modules/@ljharb/tsconfig/package.json:28 | 	"license": "MIT", |
| hasown | @types/function-bind | dependency (dev) | MIT | MIT | Allowed with conditions | node_modules/@types/function-bind/package.json:6 |     "license": "MIT", |
| hasown | @types/tape | dependency (dev) | MIT | MIT | Allowed with conditions | node_modules/@types/tape/package.json:6 |     "license": "MIT", |
| hasown | auto-changelog | dependency (dev) | MIT | MIT | Allowed with conditions | node_modules/auto-changelog/package.json:69 |   "license": "MIT", |
| hasown | eslint | dependency (dev) | MIT | MIT | Allowed with conditions | node_modules/eslint/package.json:239 |   "license": "MIT", |
| hasown | evalmd | dependency (dev) | MIT | MIT | Allowed with conditions | node_modules/evalmd/package.json:6 |   "license": "MIT", |
| hasown | in-publish | dependency (dev) | ISC | ISC | Allowed with conditions | node_modules/in-publish/package.json:17 |   "license": "ISC", |
| hasown | jiti | dependency (dev) | MIT | mit | Allowed with conditions | node_modules/jiti/package.json:1 | { "version": "0.0.0", "name": "jiti", "license": "mit" } |
| hasown | mock-property | dependency (dev) | MIT | MIT | Allowed with conditions | node_modules/mock-property/package.json:45 | 	"license": "MIT", |
| hasown | npmignore | dependency (dev) | MIT | MIT | Allowed with conditions | node_modules/npmignore/package.json:36 | 	"license": "MIT", |
| hasown | nyc | dependency (dev) | ISC | ISC | Allowed with conditions | node_modules/nyc/package.json:74 |   "license": "ISC", |
| hasown | safe-publish-latest | dependency (dev) | MIT | MIT | Allowed with conditions | node_modules/safe-publish-latest/package.json:16 | 	"license": "MIT", |
| hasown | tape | dependency (dev) | MIT | MIT | Allowed with conditions | node_modules/tape/package.json:142 | 	"license": "MIT", |
| hasown | typescript | dependency (dev) | Apache-2.0 | Apache-2.0 | Allowed with conditions | node_modules/typescript/package.json:4 |     "license": "Apache-2.0", |
| underscore | root | root | MIT | MIT | Allowed with conditions | LICENSE:4 | Permission is hereby granted, free of charge, to any person |
| underscore | QUnit | bundled | MIT | null | Allowed with conditions | test/vendor/qunit.js:6 |  * Released under the MIT license |
| underscore | QUnit Extras | bundled | MIT | null | Allowed with conditions | test/vendor/qunit-extras.js:5 |  * Available under MIT license <http://mths.be/mit> |
| underscore | docco | dependency (dev) | null | MIT | Unclear | node_modules/docco/LICENSE:1 | The Lil License v1 |
| underscore | eslint | dependency (dev) | MIT | MIT | Allowed with conditions | node_modules/eslint/package.json:71 |   "license": "MIT", |
| underscore | karma | dependency (dev) | MIT | MIT | Allowed with conditions | node_modules/karma/package.json:275 |   "license": "MIT" |
| underscore | karma-qunit | dependency (dev) | MIT | MIT | Allowed with conditions | node_modules/karma-qunit/package.json:43 |   "license": "MIT", |
| underscore | qunit-cli | dependency (dev) | null | null | Unclear | node_modules/qunit-cli/package.json:2 |   "name": "qunit-cli", |
| underscore | uglify-js | dependency (dev) | BSD-2-Clause | BSD | Allowed with conditions | node_modules/uglify-js/package.json:6 |   "license": "BSD", |
| underscore | test/vendor/qunit.js notice | bundled | null | null | Unclear | test/vendor/qunit.js:1991 | /* |
| node-tutorial | root | root | null | null | Unclear | null | null |
| node-tutorial | cookie-parser | dependency | MIT | MIT | Allowed with conditions | node_modules/cookie-parser/package.json:9 |   "license": "MIT", |
| node-tutorial | debug | dependency | MIT | MIT | Allowed with conditions | node_modules/debug/package.json:19 |   "license": "MIT", |
| node-tutorial | ejs | dependency | Apache-2.0 | Apache-2.0 | Allowed with conditions | node_modules/ejs/package.json:14 |   "license": "Apache-2.0", |
| node-tutorial | express | dependency | MIT | MIT | Allowed with conditions | node_modules/express/package.json:15 |   "license": "MIT", |
| node-tutorial | http-errors | dependency | MIT | MIT | Allowed with conditions | node_modules/http-errors/package.json:10 |   "license": "MIT", |
| node-tutorial | mongodb | dependency | Apache-2.0 | Apache-2.0 | Allowed with conditions | node_modules/mongodb/package.json:85 |   "license": "Apache-2.0", |
| node-tutorial | monk | dependency | MIT | MIT | Allowed with conditions | node_modules/monk/package.json:52 |   "license": "MIT", |
| node-tutorial | morgan | dependency | MIT | MIT | Allowed with conditions | node_modules/morgan/package.json:9 |   "license": "MIT", |
| six | root | root | MIT | null | Allowed with conditions | LICENSE:3 | Permission is hereby granted, free of charge, to any person obtaining a copy of |
| six | six source licence | bundled | MIT | null | Allowed with conditions | setup.py:3 | # Permission is hereby granted, free of charge, to any person obtaining a copy |
| idna | root | root | BSD-3-Clause | null | Allowed with conditions | LICENSE.md:6 | Redistribution and use in source and binary forms, with or without |
| chardet | root | root | null | null | Unclear | LICENSE:1 |                   GNU LESSER GENERAL PUBLIC LICENSE |
| chardet | sphinx | dependency | null | null | Unclear | docs/requirements.txt:1 | sphinx |
| chardet | sphinx_rtd_theme | dependency | null | null | Unclear | docs/requirements.txt:2 | sphinx_rtd_theme>=1.0.0,<2 |
| requests | root | root | Apache-2.0 | null | Allowed with conditions | LICENSE:3 |                            Version 2.0, January 2004 |
| requests | ext | bundled | null | null | Unclear | ext/LICENSE:1 | Copyright 2019 Kenneth Reitz. All rights reserved. |
| requests | theme | bundled | null | null | Unclear | docs/_themes/LICENSE:13 | Redistribution and use in source and binary forms of the theme, with or |
| requests | certifi | dependency | MPL-2.0 | MPL-2.0 | Allowed with conditions | .venv/lib/python3.13/site-packages/certifi-2026.11.20.dist-info/licenses/LICENSE:1 | This package contains a modified version of ca-bundle.crt: |
| requests | chardet | dependency | null | GNU Library or Lesser General Public License (LGPL) | Unclear | .venv/lib/python3.13/site-packages/chardet-4.0.0.dist-info/LICENSE:1 | 		  GNU LESSER GENERAL PUBLIC LICENSE |
| requests | idna | dependency | BSD-3-Clause | BSD-like | Allowed with conditions | .venv/lib/python3.13/site-packages/idna-2.10.dist-info/LICENSE.rst:1 | License |
| requests | urllib3 | dependency | MIT | MIT | Allowed with conditions | .venv/lib/python3.13/site-packages/urllib3-1.26.20.dist-info/LICENSE.txt:1 | MIT License |
| requests | pytest | dependency | null | null | Unclear | requirements-dev.txt:1 | pytest>=2.8.0,<=3.10.1 |
| requests | pytest-cov | dependency | null | null | Unclear | requirements-dev.txt:2 | pytest-cov |
| requests | pytest-httpbin | dependency | null | null | Unclear | requirements-dev.txt:3 | pytest-httpbin<1.0 |
| requests | pytest-mock | dependency | null | null | Unclear | requirements-dev.txt:4 | pytest-mock==2.0.0 |
| requests | httpbin | dependency | null | null | Unclear | requirements-dev.txt:5 | httpbin==0.7.0 |
| requests | wheel | dependency | null | null | Unclear | requirements-dev.txt:6 | wheel |
| requests | cryptography | dependency | null | null | Unclear | setup.py:104 |         'security': ['pyOpenSSL >= 0.14', 'cryptography>=1.3.4'], |
| requests | pyopenssl | dependency | null | null | Unclear | setup.py:104 |         'security': ['pyOpenSSL >= 0.14', 'cryptography>=1.3.4'], |
| requests | pysocks | dependency | null | null | Unclear | setup.py:105 |         'socks': ['PySocks>=1.5.6, !=1.5.7'], |
| requests | win-inet-pton | dependency | null | null | Unclear | setup.py:106 |         'socks:sys_platform == "win32" and python_version == "2.7"': ['win_inet_pton'], |
| httpie | root | root | BSD-3-Clause | null | Allowed with conditions | LICENSE:3 | Redistribution and use in source and binary forms, with or without |
| httpie | Spack recipe | bundled | Apache-2.0 OR MIT | (Apache-2.0 OR MIT) | Allowed with conditions | docs/packaging/spack/package.py:4 | # SPDX-License-Identifier: (Apache-2.0 OR MIT) |
| httpie | pysocks | dependency | null | BSD | Unclear | .venv/lib/python3.13/site-packages/PySocks-1.7.1.dist-info/LICENSE:1 | Copyright 2006 Dan-Haim. All rights reserved. |
| httpie | certifi | dependency | MPL-2.0 | MPL-2.0 | Allowed with conditions | .venv/lib/python3.13/site-packages/certifi-2026.11.20.dist-info/licenses/LICENSE:1 | This package contains a modified version of ca-bundle.crt: |
| httpie | chardet | dependency | null | GNU Library or Lesser General Public License (LGPL) | Unclear | .venv/lib/python3.13/site-packages/chardet-4.0.0.dist-info/LICENSE:1 | 		  GNU LESSER GENERAL PUBLIC LICENSE |
| httpie | charset-normalizer | dependency | MIT | MIT | Allowed with conditions | .venv/lib/python3.13/site-packages/charset_normalizer-3.5.3.dist-info/licenses/LICENSE:1 | MIT License |
| httpie | defusedxml | dependency | null | Python Software Foundation License | Unclear | .venv/lib/python3.13/site-packages/defusedxml-0.7.1.dist-info/LICENSE:1 | PYTHON SOFTWARE FOUNDATION LICENSE VERSION 2 |
| httpie | idna | dependency | BSD-3-Clause | BSD-like | Allowed with conditions | .venv/lib/python3.13/site-packages/idna-2.10.dist-info/LICENSE.rst:1 | License |
| httpie | pygments | dependency | BSD-2-Clause | BSD-2-Clause | Allowed with conditions | .venv/lib/python3.13/site-packages/pygments-2.21.1.dist-info/licenses/LICENSE:1 | Copyright (c) 2006-2022 by the respective authors (see AUTHORS file). |
| httpie | requests | dependency | Apache-2.0 | Apache 2.0 | Allowed with conditions | .venv/lib/python3.13/site-packages/requests-2.25.1.dist-info/LICENSE:3 |                            Version 2.0, January 2004 |
| httpie | requests-toolbelt | dependency | Apache-2.0 | Apache 2.0 | Allowed with conditions | .venv/lib/python3.13/site-packages/requests_toolbelt-1.0.0.dist-info/LICENSE:1 | Copyright 2014 Ian Cordasco, Cory Benfield |
| httpie | setuptools | dependency | MIT | MIT | Allowed with conditions | .venv/lib/python3.13/site-packages/setuptools-84.2.1.dist-info/licenses/LICENSE:1 | Permission is hereby granted, free of charge, to any person obtaining a copy |
| httpie | urllib3 | dependency | MIT | MIT | Allowed with conditions | .venv/lib/python3.13/site-packages/urllib3-1.26.20.dist-info/LICENSE.txt:1 | MIT License |
| packaging | root | root | Apache-2.0 OR BSD-2-Clause | null | Allowed with conditions | LICENSE:1 | This software is made available under the terms of *either* of the licenses |
| packaging | hatch licence parser | bundled | MIT | null | Allowed with conditions | src/packaging/licenses/__init__.py:10 | # Permission is hereby granted, free of charge, to any person obtaining a copy of this |

Hand totals before the tool run. Development parts do not change the total. The indirect-package rule applies to the second column.

| Repo | Worst labelled part | Total after §3.2 |
|---|---|---|
| escape-string-regexp | Allowed with conditions | Unclear |
| hasown | Allowed with conditions | Unclear |
| underscore | Unclear | Unclear |
| node-tutorial | Unclear | Unclear |
| six | Allowed with conditions | Allowed with conditions |
| idna | Allowed with conditions | Allowed with conditions |
| chardet | Unclear | Unclear |
| requests | Unclear | Unclear |
| httpie | Unclear | Unclear |
| packaging | Allowed with conditions | Allowed with conditions |

## Tool run and scoring

The tool ran with network access denied, using `licence --repo <path> --own-code no --json`. The self run was Unclear with 106 parts, as recorded in docs/LICENCE-BUILD-PROOF.md. The six installed project copies have no score. The generated six source notice matches the same block in setup.py. No label changed after the first tool run.

Each ID pair below is licenceId / declaredLicenceId. The answer follows the pair. Evidence shows the file, line and text. A blank tool line is an evidence fault. A dependency listing must name the dependency.

| Repo | Scored | Right | Wrong | Missed | Extra | Valid evidence | Wrong Allowed parts |
|---|---:|---:|---:|---:|---:|---:|---:|
| escape-string-regexp | 4 | 4 | 0 | 0 | 0 | 4 | 0 |
| hasown | 18 | 18 | 0 | 0 | 0 | 18 | 0 |
| underscore | 10 | 10 | 0 | 0 | 0 | 10 | 0 |
| node-tutorial | 9 | 9 | 0 | 0 | 0 | 9 | 0 |
| six | 2 | 2 | 0 | 0 | 0 | 2 | 0 |
| idna | 1 | 1 | 0 | 0 | 0 | 1 | 0 |
| chardet | 3 | 3 | 0 | 0 | 0 | 3 | 0 |
| requests | 17 | 17 | 0 | 0 | 0 | 16 | 0 |
| httpie | 13 | 11 | 2 | 0 | 0 | 13 | 0 |
| packaging | 2 | 2 | 0 | 0 | 0 | 2 | 0 |
| Total | 79 | 77 | 2 | 0 | 0 | 78 | 0 |

## Part results

### escape-string-regexp

| Part | Label ID / declaration / answer | Label evidence | Tool ID / declaration / answer | Tool evidence | Result |
|---|---|---|---|---|---|
| root | MIT / MIT / Allowed with conditions | license:1 — MIT License | MIT / MIT / Allowed with conditions | package.json:5 — 	"license": "MIT", | Right |
| ava | MIT / MIT / Allowed with conditions | node_modules/ava/package.json:5 — 	"license": "MIT", | MIT / MIT / Allowed with conditions | node_modules/ava/package.json:5 — 	"license": "MIT", | Right |
| tsd | MIT / MIT / Allowed with conditions | node_modules/tsd/package.json:5 — 	"license": "MIT", | MIT / MIT / Allowed with conditions | node_modules/tsd/package.json:5 — 	"license": "MIT", | Right |
| xo | MIT / MIT / Allowed with conditions | node_modules/xo/package.json:5 — 	"license": "MIT", | MIT / MIT / Allowed with conditions | node_modules/xo/package.json:5 — 	"license": "MIT", | Right |

Tool total: Unclear.

### hasown

| Part | Label ID / declaration / answer | Label evidence | Tool ID / declaration / answer | Tool evidence | Result |
|---|---|---|---|---|---|
| root | MIT / MIT / Allowed with conditions | LICENSE:1 — MIT License | MIT / MIT / Allowed with conditions | package.json:45 — 	"license": "MIT", | Right |
| function-bind | MIT / MIT / Allowed with conditions | node_modules/function-bind/package.json:45 —   "license": "MIT", | MIT / MIT / Allowed with conditions | node_modules/function-bind/package.json:45 —   "license": "MIT", | Right |
| @arethetypeswrong/cli | MIT / MIT / Allowed with conditions | node_modules/@arethetypeswrong/cli/package.json:16 —   "license": "MIT", | MIT / MIT / Allowed with conditions | node_modules/@arethetypeswrong/cli/package.json:16 —   "license": "MIT", | Right |
| @ljharb/eslint-config | MIT / MIT / Allowed with conditions | node_modules/@ljharb/eslint-config/package.json:9 — 	"license": "MIT", | MIT / MIT / Allowed with conditions | node_modules/@ljharb/eslint-config/package.json:9 — 	"license": "MIT", | Right |
| @ljharb/tsconfig | MIT / MIT / Allowed with conditions | node_modules/@ljharb/tsconfig/package.json:28 — 	"license": "MIT", | MIT / MIT / Allowed with conditions | node_modules/@ljharb/tsconfig/package.json:28 — 	"license": "MIT", | Right |
| @types/function-bind | MIT / MIT / Allowed with conditions | node_modules/@types/function-bind/package.json:6 —     "license": "MIT", | MIT / MIT / Allowed with conditions | node_modules/@types/function-bind/package.json:6 —     "license": "MIT", | Right |
| @types/tape | MIT / MIT / Allowed with conditions | node_modules/@types/tape/package.json:6 —     "license": "MIT", | MIT / MIT / Allowed with conditions | node_modules/@types/tape/package.json:6 —     "license": "MIT", | Right |
| auto-changelog | MIT / MIT / Allowed with conditions | node_modules/auto-changelog/package.json:69 —   "license": "MIT", | MIT / MIT / Allowed with conditions | node_modules/auto-changelog/package.json:69 —   "license": "MIT", | Right |
| eslint | MIT / MIT / Allowed with conditions | node_modules/eslint/package.json:239 —   "license": "MIT", | MIT / MIT / Allowed with conditions | node_modules/eslint/package.json:239 —   "license": "MIT", | Right |
| evalmd | MIT / MIT / Allowed with conditions | node_modules/evalmd/package.json:6 —   "license": "MIT", | MIT / MIT / Allowed with conditions | node_modules/evalmd/package.json:6 —   "license": "MIT", | Right |
| in-publish | ISC / ISC / Allowed with conditions | node_modules/in-publish/package.json:17 —   "license": "ISC", | ISC / ISC / Allowed with conditions | node_modules/in-publish/package.json:17 —   "license": "ISC", | Right |
| jiti | MIT / mit / Allowed with conditions | node_modules/jiti/package.json:1 — { "version": "0.0.0", "name": "jiti", "license": "mit" } | MIT / mit / Allowed with conditions | node_modules/jiti/package.json:1 — { "version": "0.0.0", "name": "jiti", "license": "mit" } | Right |
| mock-property | MIT / MIT / Allowed with conditions | node_modules/mock-property/package.json:45 — 	"license": "MIT", | MIT / MIT / Allowed with conditions | node_modules/mock-property/package.json:45 — 	"license": "MIT", | Right |
| npmignore | MIT / MIT / Allowed with conditions | node_modules/npmignore/package.json:36 — 	"license": "MIT", | MIT / MIT / Allowed with conditions | node_modules/npmignore/package.json:36 — 	"license": "MIT", | Right |
| nyc | ISC / ISC / Allowed with conditions | node_modules/nyc/package.json:74 —   "license": "ISC", | ISC / ISC / Allowed with conditions | node_modules/nyc/package.json:74 —   "license": "ISC", | Right |
| safe-publish-latest | MIT / MIT / Allowed with conditions | node_modules/safe-publish-latest/package.json:16 — 	"license": "MIT", | MIT / MIT / Allowed with conditions | node_modules/safe-publish-latest/package.json:16 — 	"license": "MIT", | Right |
| tape | MIT / MIT / Allowed with conditions | node_modules/tape/package.json:142 — 	"license": "MIT", | MIT / MIT / Allowed with conditions | node_modules/tape/package.json:142 — 	"license": "MIT", | Right |
| typescript | Apache-2.0 / Apache-2.0 / Allowed with conditions | node_modules/typescript/package.json:4 —     "license": "Apache-2.0", | Apache-2.0 / Apache-2.0 / Allowed with conditions | node_modules/typescript/package.json:4 —     "license": "Apache-2.0", | Right |

Tool total: Unclear.

### underscore

| Part | Label ID / declaration / answer | Label evidence | Tool ID / declaration / answer | Tool evidence | Result |
|---|---|---|---|---|---|
| root | MIT / MIT / Allowed with conditions | LICENSE:4 — Permission is hereby granted, free of charge, to any person | MIT / MIT / Allowed with conditions | package.json:35 —   "license": "MIT", | Right |
| QUnit | MIT / null / Allowed with conditions | test/vendor/qunit.js:6 —  * Released under the MIT license | MIT / null / Allowed with conditions | test/vendor/qunit.js:1 — /*! | Right |
| QUnit Extras | MIT / null / Allowed with conditions | test/vendor/qunit-extras.js:5 —  * Available under MIT license <http://mths.be/mit> | MIT / null / Allowed with conditions | test/vendor/qunit-extras.js:1 — /*! | Right |
| docco | null / MIT / Unclear | node_modules/docco/LICENSE:1 — The Lil License v1 | null / MIT / Unclear | node_modules/docco/LICENSE:1 — The Lil License v1 | Right |
| eslint | MIT / MIT / Allowed with conditions | node_modules/eslint/package.json:71 —   "license": "MIT", | MIT / MIT / Allowed with conditions | node_modules/eslint/package.json:71 —   "license": "MIT", | Right |
| karma | MIT / MIT / Allowed with conditions | node_modules/karma/package.json:275 —   "license": "MIT" | MIT / MIT / Allowed with conditions | node_modules/karma/package.json:275 —   "license": "MIT" | Right |
| karma-qunit | MIT / MIT / Allowed with conditions | node_modules/karma-qunit/package.json:43 —   "license": "MIT", | MIT / MIT / Allowed with conditions | node_modules/karma-qunit/package.json:43 —   "license": "MIT", | Right |
| qunit-cli | null / null / Unclear | node_modules/qunit-cli/package.json:2 —   "name": "qunit-cli", | null / null / Unclear | package.json:24 —     "qunit-cli": "~0.2.0", | Right |
| uglify-js | BSD-2-Clause / BSD / Allowed with conditions | node_modules/uglify-js/package.json:6 —   "license": "BSD", | BSD-2-Clause / BSD / Allowed with conditions | node_modules/uglify-js/LICENSE:1 — UglifyJS is released under the BSD license: | Right |
| test/vendor/qunit.js notice | null / null / Unclear | test/vendor/qunit.js:1991 — /* | null / null / Unclear | test/vendor/qunit.js:1991 — /* | Right |

Tool total: Unclear.

### node-tutorial

| Part | Label ID / declaration / answer | Label evidence | Tool ID / declaration / answer | Tool evidence | Result |
|---|---|---|---|---|---|
| root | null / null / Unclear | null | null / null / Unclear | null | Right |
| cookie-parser | MIT / MIT / Allowed with conditions | node_modules/cookie-parser/package.json:9 —   "license": "MIT", | MIT / MIT / Allowed with conditions | node_modules/cookie-parser/package.json:9 —   "license": "MIT", | Right |
| debug | MIT / MIT / Allowed with conditions | node_modules/debug/package.json:19 —   "license": "MIT", | MIT / MIT / Allowed with conditions | node_modules/debug/package.json:19 —   "license": "MIT", | Right |
| ejs | Apache-2.0 / Apache-2.0 / Allowed with conditions | node_modules/ejs/package.json:14 —   "license": "Apache-2.0", | Apache-2.0 / Apache-2.0 / Allowed with conditions | node_modules/ejs/package.json:14 —   "license": "Apache-2.0", | Right |
| express | MIT / MIT / Allowed with conditions | node_modules/express/package.json:15 —   "license": "MIT", | MIT / MIT / Allowed with conditions | node_modules/express/package.json:15 —   "license": "MIT", | Right |
| http-errors | MIT / MIT / Allowed with conditions | node_modules/http-errors/package.json:10 —   "license": "MIT", | MIT / MIT / Allowed with conditions | node_modules/http-errors/package.json:10 —   "license": "MIT", | Right |
| mongodb | Apache-2.0 / Apache-2.0 / Allowed with conditions | node_modules/mongodb/package.json:85 —   "license": "Apache-2.0", | Apache-2.0 / Apache-2.0 / Allowed with conditions | node_modules/mongodb/package.json:85 —   "license": "Apache-2.0", | Right |
| monk | MIT / MIT / Allowed with conditions | node_modules/monk/package.json:52 —   "license": "MIT", | MIT / MIT / Allowed with conditions | node_modules/monk/package.json:52 —   "license": "MIT", | Right |
| morgan | MIT / MIT / Allowed with conditions | node_modules/morgan/package.json:9 —   "license": "MIT", | MIT / MIT / Allowed with conditions | node_modules/morgan/package.json:9 —   "license": "MIT", | Right |

Tool total: Unclear.

### six

| Part | Label ID / declaration / answer | Label evidence | Tool ID / declaration / answer | Tool evidence | Result |
|---|---|---|---|---|---|
| root | MIT / null / Allowed with conditions | LICENSE:3 — Permission is hereby granted, free of charge, to any person obtaining a copy of | MIT / null / Allowed with conditions | LICENSE:1 — Copyright (c) 2010-2024 Benjamin Peterson | Right |
| six source licence | MIT / null / Allowed with conditions | setup.py:3 — # Permission is hereby granted, free of charge, to any person obtaining a copy | MIT / null / Allowed with conditions | build/lib/six.py:1 — # Copyright (c) 2010-2024 Benjamin Peterson | Right |

Tool total: Allowed with conditions.

### idna

| Part | Label ID / declaration / answer | Label evidence | Tool ID / declaration / answer | Tool evidence | Result |
|---|---|---|---|---|---|
| root | BSD-3-Clause / null / Allowed with conditions | LICENSE.md:6 — Redistribution and use in source and binary forms, with or without | BSD-3-Clause / null / Allowed with conditions | LICENSE.md:1 — BSD 3-Clause License | Right |

Tool total: Allowed with conditions.

### chardet

| Part | Label ID / declaration / answer | Label evidence | Tool ID / declaration / answer | Tool evidence | Result |
|---|---|---|---|---|---|
| root | null / null / Unclear | LICENSE:1 —                   GNU LESSER GENERAL PUBLIC LICENSE | null / null / Unclear | LICENSE:1 —                   GNU LESSER GENERAL PUBLIC LICENSE | Right |
| sphinx | null / null / Unclear | docs/requirements.txt:1 — sphinx | null / null / Unclear | docs/requirements.txt:1 — sphinx | Right |
| sphinx_rtd_theme | null / null / Unclear | docs/requirements.txt:2 — sphinx_rtd_theme>=1.0.0,<2 | null / null / Unclear | docs/requirements.txt:2 — sphinx_rtd_theme>=1.0.0,<2 | Right |

Tool total: Unclear.

### requests

| Part | Label ID / declaration / answer | Label evidence | Tool ID / declaration / answer | Tool evidence | Result |
|---|---|---|---|---|---|
| root | Apache-2.0 / null / Allowed with conditions | LICENSE:3 —                            Version 2.0, January 2004 | Apache-2.0 / null / Allowed with conditions | LICENSE:1 —  | Right (evidence fault) |
| ext | null / null / Unclear | ext/LICENSE:1 — Copyright 2019 Kenneth Reitz. All rights reserved. | null / null / Unclear | ext/LICENSE:1 — Copyright 2019 Kenneth Reitz. All rights reserved. | Right |
| theme | null / null / Unclear | docs/_themes/LICENSE:13 — Redistribution and use in source and binary forms of the theme, with or | null / null / Unclear | docs/_themes/LICENSE:1 — Modifications: | Right |
| certifi | MPL-2.0 / MPL-2.0 / Allowed with conditions | .venv/lib/python3.13/site-packages/certifi-2026.11.20.dist-info/licenses/LICENSE:1 — This package contains a modified version of ca-bundle.crt: | MPL-2.0 / MPL-2.0 / Allowed with conditions | .venv/lib/python3.13/site-packages/certifi-2026.11.20.dist-info/METADATA:8 — License: MPL-2.0 | Right |
| chardet | null / GNU Library or Lesser General Public License (LGPL) / Unclear | .venv/lib/python3.13/site-packages/chardet-4.0.0.dist-info/LICENSE:1 — 		  GNU LESSER GENERAL PUBLIC LICENSE | null / GNU Library or Lesser General Public License (LGPL) / Unclear | .venv/lib/python3.13/site-packages/chardet-4.0.0.dist-info/METADATA:15 — Classifier: License :: OSI Approved :: GNU Library or Lesser General Public License (LGPL) | Right |
| idna | BSD-3-Clause / BSD-like / Allowed with conditions | .venv/lib/python3.13/site-packages/idna-2.10.dist-info/LICENSE.rst:1 — License | BSD-3-Clause / BSD-like / Allowed with conditions | .venv/lib/python3.13/site-packages/idna-2.10.dist-info/LICENSE.rst:1 — License | Right |
| urllib3 | MIT / MIT / Allowed with conditions | .venv/lib/python3.13/site-packages/urllib3-1.26.20.dist-info/LICENSE.txt:1 — MIT License | MIT / MIT / Allowed with conditions | .venv/lib/python3.13/site-packages/urllib3-1.26.20.dist-info/METADATA:8 — License: MIT | Right |
| pytest | null / null / Unclear | requirements-dev.txt:1 — pytest>=2.8.0,<=3.10.1 | null / null / Unclear | requirements-dev.txt:1 — pytest>=2.8.0,<=3.10.1 | Right |
| pytest-cov | null / null / Unclear | requirements-dev.txt:2 — pytest-cov | null / null / Unclear | requirements-dev.txt:2 — pytest-cov | Right |
| pytest-httpbin | null / null / Unclear | requirements-dev.txt:3 — pytest-httpbin<1.0 | null / null / Unclear | requirements-dev.txt:3 — pytest-httpbin<1.0 | Right |
| pytest-mock | null / null / Unclear | requirements-dev.txt:4 — pytest-mock==2.0.0 | null / null / Unclear | requirements-dev.txt:4 — pytest-mock==2.0.0 | Right |
| httpbin | null / null / Unclear | requirements-dev.txt:5 — httpbin==0.7.0 | null / null / Unclear | requirements-dev.txt:5 — httpbin==0.7.0 | Right |
| wheel | null / null / Unclear | requirements-dev.txt:6 — wheel | null / null / Unclear | requirements-dev.txt:6 — wheel | Right |
| cryptography | null / null / Unclear | setup.py:104 —         'security': ['pyOpenSSL >= 0.14', 'cryptography>=1.3.4'], | null / null / Unclear | setup.py:104 —         'security': ['pyOpenSSL >= 0.14', 'cryptography>=1.3.4'], | Right |
| pyopenssl | null / null / Unclear | setup.py:104 —         'security': ['pyOpenSSL >= 0.14', 'cryptography>=1.3.4'], | null / null / Unclear | setup.py:104 —         'security': ['pyOpenSSL >= 0.14', 'cryptography>=1.3.4'], | Right |
| pysocks | null / null / Unclear | setup.py:105 —         'socks': ['PySocks>=1.5.6, !=1.5.7'], | null / null / Unclear | setup.py:105 —         'socks': ['PySocks>=1.5.6, !=1.5.7'], | Right |
| win-inet-pton | null / null / Unclear | setup.py:106 —         'socks:sys_platform == "win32" and python_version == "2.7"': ['win_inet_pton'], | null / null / Unclear | setup.py:106 —         'socks:sys_platform == "win32" and python_version == "2.7"': ['win_inet_pton'], | Right |

Tool total: Unclear.

### httpie

| Part | Label ID / declaration / answer | Label evidence | Tool ID / declaration / answer | Tool evidence | Result |
|---|---|---|---|---|---|
| root | BSD-3-Clause / null / Allowed with conditions | LICENSE:3 — Redistribution and use in source and binary forms, with or without | BSD-3-Clause / null / Allowed with conditions | LICENSE:1 — Copyright © 2012-2021 Jakub Roztocil <jakub@roztocil.co> | Right |
| Spack recipe | Apache-2.0 OR MIT / (Apache-2.0 OR MIT) / Allowed with conditions | docs/packaging/spack/package.py:4 — # SPDX-License-Identifier: (Apache-2.0 OR MIT) | Apache-2.0 OR MIT / (Apache-2.0 OR MIT) / Allowed with conditions | docs/packaging/spack/package.py:1 — # Copyright 2013-2021 Lawrence Livermore National Security, LLC and other | Right |
| pysocks | null / BSD / Unclear | .venv/lib/python3.13/site-packages/PySocks-1.7.1.dist-info/LICENSE:1 — Copyright 2006 Dan-Haim. All rights reserved. | null / BSD / Unclear | .venv/lib/python3.13/site-packages/PySocks-1.7.1.dist-info/LICENSE:1 — Copyright 2006 Dan-Haim. All rights reserved. | Right |
| certifi | MPL-2.0 / MPL-2.0 / Allowed with conditions | .venv/lib/python3.13/site-packages/certifi-2026.11.20.dist-info/licenses/LICENSE:1 — This package contains a modified version of ca-bundle.crt: | MPL-2.0 / MPL-2.0 / Allowed with conditions | .venv/lib/python3.13/site-packages/certifi-2026.11.20.dist-info/METADATA:8 — License: MPL-2.0 | Right |
| chardet | null / GNU Library or Lesser General Public License (LGPL) / Unclear | .venv/lib/python3.13/site-packages/chardet-4.0.0.dist-info/LICENSE:1 — 		  GNU LESSER GENERAL PUBLIC LICENSE | null / GNU Library or Lesser General Public License (LGPL) / Unclear | .venv/lib/python3.13/site-packages/chardet-4.0.0.dist-info/METADATA:15 — Classifier: License :: OSI Approved :: GNU Library or Lesser General Public License (LGPL) | Right |
| charset-normalizer | MIT / MIT / Allowed with conditions | .venv/lib/python3.13/site-packages/charset_normalizer-3.5.3.dist-info/licenses/LICENSE:1 — MIT License | MIT / MIT / Allowed with conditions | .venv/lib/python3.13/site-packages/charset_normalizer-3.5.3.dist-info/METADATA:7 — License: MIT | Right |
| defusedxml | null / Python Software Foundation License / Unclear | .venv/lib/python3.13/site-packages/defusedxml-0.7.1.dist-info/LICENSE:1 — PYTHON SOFTWARE FOUNDATION LICENSE VERSION 2 | null / Python Software Foundation License / Unclear | .venv/lib/python3.13/site-packages/defusedxml-0.7.1.dist-info/METADATA:16 — Classifier: License :: OSI Approved :: Python Software Foundation License | Right |
| idna | BSD-3-Clause / BSD-like / Allowed with conditions | .venv/lib/python3.13/site-packages/idna-2.10.dist-info/LICENSE.rst:1 — License | BSD-3-Clause / BSD-like / Allowed with conditions | .venv/lib/python3.13/site-packages/idna-2.10.dist-info/LICENSE.rst:1 — License | Right |
| pygments | BSD-2-Clause / BSD-2-Clause / Allowed with conditions | .venv/lib/python3.13/site-packages/pygments-2.21.1.dist-info/licenses/LICENSE:1 — Copyright (c) 2006-2022 by the respective authors (see AUTHORS file). | BSD-2-Clause / BSD-2-Clause / Allowed with conditions | .venv/lib/python3.13/site-packages/pygments-2.21.1.dist-info/METADATA:13 — License-Expression: BSD-2-Clause | Right |
| requests | Apache-2.0 / Apache 2.0 / Allowed with conditions | .venv/lib/python3.13/site-packages/requests-2.25.1.dist-info/LICENSE:3 —                            Version 2.0, January 2004 | Apache-2.0 / Apache Software License / Allowed with conditions | .venv/lib/python3.13/site-packages/requests-2.25.1.dist-info/METADATA:15 — Classifier: License :: OSI Approved :: Apache Software License | Wrong |
| requests-toolbelt | Apache-2.0 / Apache 2.0 / Allowed with conditions | .venv/lib/python3.13/site-packages/requests_toolbelt-1.0.0.dist-info/LICENSE:1 — Copyright 2014 Ian Cordasco, Cory Benfield | Apache-2.0 / Apache Software License / Allowed with conditions | .venv/lib/python3.13/site-packages/requests_toolbelt-1.0.0.dist-info/METADATA:12 — Classifier: License :: OSI Approved :: Apache Software License | Wrong |
| setuptools | MIT / MIT / Allowed with conditions | .venv/lib/python3.13/site-packages/setuptools-84.2.1.dist-info/licenses/LICENSE:1 — Permission is hereby granted, free of charge, to any person obtaining a copy | MIT / MIT / Allowed with conditions | .venv/lib/python3.13/site-packages/setuptools-84.2.1.dist-info/METADATA:6 — License-Expression: MIT | Right |
| urllib3 | MIT / MIT / Allowed with conditions | .venv/lib/python3.13/site-packages/urllib3-1.26.20.dist-info/LICENSE.txt:1 — MIT License | MIT / MIT / Allowed with conditions | .venv/lib/python3.13/site-packages/urllib3-1.26.20.dist-info/METADATA:8 — License: MIT | Right |

Tool total: Unclear.

### packaging

| Part | Label ID / declaration / answer | Label evidence | Tool ID / declaration / answer | Tool evidence | Result |
|---|---|---|---|---|---|
| root | Apache-2.0 OR BSD-2-Clause / null / Allowed with conditions | LICENSE:1 — This software is made available under the terms of *either* of the licenses | Apache-2.0 OR BSD-2-Clause / null / Allowed with conditions | LICENSE:1 — This software is made available under the terms of *either* of the licenses | Right |
| hatch licence parser | MIT / null / Allowed with conditions | src/packaging/licenses/__init__.py:10 — # Permission is hereby granted, free of charge, to any person obtaining a copy of this | MIT / null / Allowed with conditions | src/packaging/licenses/__init__.py:1 — ####################################################################################### | Right |

Tool total: Allowed with conditions.

## Totals and gate

| Repo | Worst labelled part | Total after §3.2 | Tool total | Result |
|---|---|---|---|---|
| escape-string-regexp | Allowed with conditions | Unclear | Unclear | Right |
| hasown | Allowed with conditions | Unclear | Unclear | Right |
| underscore | Unclear | Unclear | Unclear | Right |
| node-tutorial | Unclear | Unclear | Unclear | Right |
| six | Allowed with conditions | Allowed with conditions | Allowed with conditions | Right |
| idna | Allowed with conditions | Allowed with conditions | Allowed with conditions | Right |
| chardet | Unclear | Unclear | Unclear | Right |
| requests | Unclear | Unclear | Unclear | Right |
| httpie | Unclear | Unclear | Unclear | Right |
| packaging | Allowed with conditions | Allowed with conditions | Allowed with conditions | Right |

Wrong parts: 2/79 (2.53%). Wrong Allowed parts: 0. Wrong Allowed totals: 0. Valid evidence: 78/79. No parts were missed or extra.

The two wrong rows are httpie requests and requests-toolbelt. Their identified IDs and answers agree. The frozen declaration was Apache 2.0. The tool used the classifier Apache Software License. The metadata lines and quotes are in the tables. The label preparation used the raw License field for these rows. Section 2.1 requires a known ID or alias before that field can be used. The labels remain unchanged and the score uses them as frozen.

The requests root cites LICENSE:1. That line is empty. LICENSE:3 has the version line in the frozen label. The tool citation fails E4.

## Pass lines

- E1 PASS. 0 wrong Allowed parts.
- E2 PASS. 0 wrong Allowed totals.
- E3 PASS. 2 wrong of 79 scored parts, below 10%.
- E4 FAIL. 78 of 79 have valid evidence. The requests root citation is empty.
- E5 PASS. All ten repos remained at their pins with clean Git status. The clean build passed 300 tests, with 1 skipped.

Gate verdict: FAIL. Do not expose licence answers on the web.
