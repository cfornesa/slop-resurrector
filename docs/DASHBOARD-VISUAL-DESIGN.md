# Dashboard visual design (proposal)

Status: RULED. The owner accepted the recommended answer to each of Q1 to Q10 on Dec 25, 2026 (section 7). This ruling is not a build go. This document builds nothing. Pin: `main` at `d421be969efe3b63c26531f097d0285146326168`. Date: Dec 25, 2026. Companion to [DASHBOARD-DESIGN.md](DASHBOARD-DESIGN.md), which sets what each screen does. This document sets only how each screen looks.

## How to read this document

- **TRIED** marks a fact seen in a throwaway copy of the pin, with the proposed build shape applied. That copy was not committed.
- **PROPOSED** marks a design choice.
- **READ** marks a claim from general knowledge of browsers. It was not tested.
- **Q1** to **Q10** were the points for the owner. Section 7 holds the rulings and the options.
- A point marked PROPOSED or "Recommendation" is now ruled as section 7 says.

## 1. Assumptions and bounds

- The words on the screens are settled. This design changes no word.
- The security headers do not change. `default-src 'none'` with `style-src 'unsafe-inline'` means: one inline style block, no external sheet, no image, no web font. A `data:` image is also blocked. Script stays off, except the copy button on Prompt.
- DASHBOARD-DESIGN section 1 still holds. The browser sets the text size. No colour carries a meaning alone. Every action works with the keyboard.
- "Narrow" means a viewport 320 CSS pixels wide.
- Today the whole style is five rules in `frame()` (`src/dashboard/pages.ts`, line 15).

## 2. The styling route

**Recommendation: Simple.css 2.3.9, copied once by hand into `pages.ts`, plus a short block of additions.**

Sizes and licenses were read from the npm registry and jsDelivr on Dec 25, 2026. Sizes are uncompressed bytes. The server does not compress.

| Candidate | Version | License | Bytes inlined | Classes or script | Images in the sheet | Result |
|---|---|---|---|---|---|---|
| (a) Simple.css | 2.3.9 | MIT | 10,018 | None needed. No script. | None | **Recommended** |
| (a) Pico, classless | 2.1.1 | MIT | 71,040 | None needed. No script. | 14 `url()` with `data:` | Seven times the size. Its images are blocked here. |
| (a) Water | 2.1.1 (Aug 2021) | MIT | 22,668 | None needed. No script. | 4 `url()` with `data:` | Old release. Its images are blocked here. |
| (a) MVP | 1.18.0 | MIT | 10,264 (not minified) | None needed. No script. | None | Its `nav` layout and large buttons need more overrides. |
| (b) Bootstrap, CSS only | 5.3.9 | MIT | 232,360 | Needs classes. Its script is banned. | 23 `url()` with `data:` | See below. |
| (c) Hand-written | | | About 3,000 (estimate) | | None | See below. |

**Why not Bootstrap.** Bootstrap styles forms and buttons through classes. `pages.ts` would need `container` on the body wrapper, `nav` and `nav-link` in `frame()`, `btn` and `btn-*` on every button, `form-check`, `form-check-input` and `form-check-label` on every radio, `form-control` on each text field, and `card` around the card. The radio styles need extra wrapper elements. The sheet is 23 times the size of Simple.css.

**Why not hand-written.** It is the smallest route and it has no outside text. But each state of each control is then ours to write and keep. The owner asked for a framework with real impact.

**Astro and other site frameworks are out of scope:** they replace the server and the page pipeline, and do not only style it.

### What goes in, and how it is updated

- **Version:** Simple.css 2.3.9, file `simple.min.css`, 10,018 bytes, SHA-256 `684e402deac3bc2a655ab5ef872bf84e950897ee1cc8ecc225d6cc3d5178010a`. npm dates this release Dec 25, 2026, the date of this proposal. It has had no time in use.
- **One edit (required).** The print rule `a[href^="http"]` becomes `a[href^=http]`. The meaning is the same. Without the edit, gate test B5 fails: it forbids the quoted word `"http"` in `src/dashboard/*.ts`.
- **One added line:** a comment with the name, version and copyright.
- **Updates:** by hand, in its own change. Fetch the new file, apply the one edit, replace the text, run the suite, look at each screen. No package dependency.
- **License:** MIT asks that the notice goes with copies. The full text is in section 8. The build also puts it in a source comment in `pages.ts`.

## 3. The visual system

Simple.css supplies most of the system. The additions do not make a second one.

| Part | From Simple.css | Added |
|---|---|---|
| Fonts | System sans and system monospace | Nothing |
| Type scale | Line height 1.5. Heading sizes exist but no screen has a heading. | Body size set back to `1rem`. Simple.css sets `1.15rem`, which breaks "the browser sets the text size". So there is one text size. Code and prompt text are monospace. |
| Spacing | Control padding | A scale: `--space-1` to `--space-5` = 0.25, 0.5, 1, 1.5, 2 rem |
| Colour roles | Page `--bg`, surface `--accent-bg`, text `--text`, muted `--text-light`, accent `--accent`, border `--border` | One role: `--danger`, for Dispute |
| Page width | A centre column, `min(45rem, 90%)` | Nothing |
| Dark appearance | A `prefers-color-scheme` media query | The dark value of `--danger` |

The page goes from a 70rem maximum today to 45rem. This gives about 80 to 90 characters in a line (estimate).

### How the card lines are grouped

The card text does not change and no word is read from it. It stays one `div.line` for each line. PROPOSED:

- The coverage lines go in one wrapper, in muted text, above the card.
- The card lines go in one wrapper with a border and the surface colour.
- A blank line keeps its height.

## 4. The screens

Each screen has the same frame, in the same order as today:

1. The top links, with a rule below them.
2. The mode control: three radios in a row, then "Set the mode" as an outlined button. Outlined means: it is a setting, not the task of the screen. The chosen radio is filled.
3. "Current mode: …" in body text. The sentence about the mode in muted text.
4. A rule, then the screen.

Filled buttons mark the task of the screen. Outlined buttons mark all other actions.

### Item

Order: coverage lines (muted), card (boxed), resource links, then a rule and the judgment form.

- The question, the reason field (full width), then the buttons in one row.
- **Confirm** is filled with the accent. **Dispute** is filled with the danger colour. They have the same size and weight, so the page does not push the player to one call. **Defer** and **Note** are outlined. An item that the tool could not decide has only Note and Defer, so it has no filled button. Neither call is the expected one.
- "Make a prompt" stays a link below the form.
- A hotspot shows its one sentence and no buttons. No added style.
- With no session: the sentence and one filled button, "Start a session" or "Start another session". No added style.

### Show

Order: the "Item number" field and the filled "Show" button, then the same content as Item, then the quoted source in a boxed code block. The field is narrow (7rem). "Give a valid item number." stays plain text. No other change beyond the system.

### Prompt

Order: the result line, the item facts, the question, four radios in a row, the button.

- Before a prompt exists, "Make the prompt file" is filled. It is the task.
- After a prompt exists, that button turns outlined and **Copy** is the one filled button. The CSS does this with `main:has(#copy)`. No markup change.
- The read-only text box is full width, at least 16rem high, monospace, on the surface colour.
- TRIED: the path of the prompt file is long and wraps.

### Status

The lines, one below the other. No change beyond the system. A heading style for "Code quality" or "Health:" would need the page to read meaning from words, or new markup from `status()`. This design does neither.

### Import

Order: the repo path, the "New here?" text, the question, a full-width field, the filled button "Load this run". After a load, the result lines go in the same box style as the card. That box is the saved state.

### Saved answer

"Your judgment was saved." and the link "Next item", in one box with a thick accent bar at the left. The words carry the meaning. The bar only draws the eye.

### Refused states

A refused request (403) and a failed write (409) are not pages. The server sends them as `text/plain` (`src/dashboard/server.ts`). **CSS cannot style them.** They stay as they are (see Q8). "Give a valid item number." and "This item has no repair prompt." are pages and use the system.

## 5. Accessibility requirements

### Contrast

WCAG 2.x AA: 4.5:1 for text, 3:1 for control edges and focus rings. The ratios are computed from the hex values.

| Pair | Light | Ratio | Dark | Ratio | Minimum |
|---|---|---|---|---|---|
| Body text on page | #212121 on #ffffff | 16.10 | #dcdcdc on #212121 | 11.74 | 4.5:1 |
| Card and read-only text on surface | #212121 on #f5f7ff | 15.05 | #dcdcdc on #2b2b2b | 10.33 | 4.5:1 |
| Quoted source (pre) on surface | #444444 on #f5f7ff | 9.10 | #cccccc on #2b2b2b | 8.82 | 4.5:1 |
| Muted text on page | #585858 on #ffffff | 7.11 | #ababab on #212121 | 7.01 | 4.5:1 |
| Link and outlined button text on page | #0d47a1 on #ffffff | 8.63 | #ffb300 on #212121 | 8.97 | 4.5:1 |
| Outlined button text on hover surface | #0d47a1 on #f5f7ff | 8.07 | #ffb300 on #2b2b2b | 7.89 | 4.5:1 |
| Filled button text on accent | #ffffff on #0d47a1 | 8.63 | #212121 on #ffb300 | 8.97 | 4.5:1 |
| Filled button text on accent hover | #ffffff on #1266e2 | 5.22 | #212121 on #ffe099 | 12.56 | 4.5:1 |
| Dispute button text on danger | #ffffff on #a4161a | 7.75 | #212121 on #ff9a9a | 7.93 | 4.5:1 |
| Control and card border on page | #898ea4 on #ffffff | 3.25 | #898ea4 on #212121 | 4.96 | 3:1 |
| Control border on surface | #898ea4 on #f5f7ff | 3.03 | #898ea4 on #2b2b2b | 4.36 | 3:1 |
| Focus ring and saved bar against page | #0d47a1 on #ffffff | 8.63 | #ffb300 on #212121 | 8.97 | 3:1 |
| Focus ring against surface | #0d47a1 on #f5f7ff | 8.07 | #ffb300 on #2b2b2b | 7.89 | 3:1 |
| Dispute button edge against page | #a4161a on #ffffff | 7.75 | #ff9a9a on #212121 | 7.93 | 3:1 |

Disabled controls are not used on any screen.

### Focus, targets, width and zoom

| Requirement | Number | Seen in the throwaway copy | A test can prove | A person must look |
|---|---|---|---|---|
| Visible focus on links, buttons, radios, textarea and fields | Solid ring, 3px, offset 2px, accent colour | Ring seen on a radio with the Tab key | That the rules are in the page | That the ring shows on each control |
| Target size, buttons and radio labels | At least 44px high | 44px | That the rules are in the page | No |
| Target size, links on their own | At least 24px (WCAG 2.2 AA, 2.5.8) | 32px high; the narrowest is 32px wide | No, the suite has no layout engine | Yes |
| Narrow viewport | 320px wide, no sideways scroll | Item screen: scroll width 320 | No | Yes |
| Zoom 200 percent | No lost content, no sideways scroll | A 640px viewport was viewed. This stands for 1280px at 200 percent. Real browser zoom was not used. | No | Yes |
| Text size follows the browser | Body `1rem` | | That the rule is in the page | Yes |
| Contrast | The table above | | Yes, computed from the colour values | No |
| Forced colors (high contrast) | Radios go back to the system control | **Not tried** | That the rule is in the page | Yes |
| No meaning by colour alone | Each button and state has words | Yes | Words identical on each screen | No |

The throwaway copy was viewed only in the Chromium-based browser of the desktop app. Firefox and Safari were not tried. READ: `:has()` needs Firefox 121 or newer. In an older browser the radios stack one above the other, and "Make the prompt file" stays filled. All actions still work.

## 6. Build shape

### Files

Only `src/dashboard/pages.ts`. `server.ts` does not change.

### The style block

`frame()` holds the block between `<style>` and `</style>`: **45 lines, 13,091 bytes**. Line 1 is the added comment. Line 2 is Simple.css, minified, with the one edit. The other 43 lines are the additions.

The build rule for the additions: **no quoted attribute value in a selector** (`[name=folder]`, not `[name="folder"]`). TRIED: with quotes, the test "Import shows the sample run guidance" fails, because it searches the page for `name="folder"` and finds the style first. A quoted selector could also make such a test pass when the field is gone.

```css
/*! Simple.css v2.3.9 | MIT | Copyright (c) 2020 Simple.css (Kev Quirk) */
:root{--sans-font:-apple-system,BlinkMacSystemFont,"Avenir Next",Avenir,"Nimbus Sans L",Roboto,"Noto Sans","Segoe UI",Arial,Helvetica,"Helvetica Neue",sans-serif;--serif-font:ui-serif,Georgia,Cambria,"Times New Roman",Times,serif;--mono-font:Consolas,Menlo,Monaco,"Andale Mono","Ubuntu Mono",monospace;--standard-border-radius:5px;--border-width:1px;--bg:#fff;--accent-bg:#f5f7ff;--text:#212121;--text-light:#585858;--border:#898EA4;--accent:#0d47a1;--accent-hover:#1266e2;--accent-text:var(--bg);--code:#d81b60;--preformatted:#444;--marked:#ffdd33;--disabled:#efefef}@media (prefers-color-scheme:dark){:root{color-scheme:dark;--bg:#212121;--accent-bg:#2b2b2b;--text:#dcdcdc;--text-light:#ababab;--accent:#ffb300;--accent-hover:#ffe099;--accent-text:var(--bg);--code:#f06292;--preformatted:#ccc;--disabled:#111}img,video{opacity:0.8}}*,*::before,*::after{box-sizing:border-box}textarea,select,input,progress{appearance:none;-webkit-appearance:none;-moz-appearance:none}html{font-family:var(--sans-font);scroll-behavior:smooth}body{color:var(--text);background-color:var(--bg);font-size:1.15rem;line-height:1.5;display:grid;grid-template-columns:1fr min(45rem,90%) 1fr;margin:0}body>*{grid-column:2}body>header{background-color:var(--accent-bg);border-bottom:var(--border-width) solid var(--border);text-align:center;padding:0 0.5rem 2rem 0.5rem;grid-column:1 / -1}body>header>*:only-child{margin-block-start:2rem}body>header h1{max-width:1200px;margin:1rem auto}body>header p{max-width:40rem;margin:1rem auto}main{padding-top:1.5rem}body>footer{margin-top:4rem;padding:2rem 1rem 1.5rem 1rem;color:var(--text-light);font-size:0.9rem;text-align:center;border-top:var(--border-width) solid var(--border)}h1{font-size:3rem}h2{font-size:2.6rem;margin-top:3rem}h3{font-size:2rem;margin-top:3rem}h4{font-size:1.44rem}h5{font-size:1.15rem}h6{font-size:0.96rem}p{margin:1.5rem 0}p,h1,h2,h3,h4,h5,h6{overflow-wrap:break-word}h1,h2,h3{line-height:1.1}@media only screen and (max-width:720px){h1{font-size:2.5rem}h2{font-size:2.1rem}h3{font-size:1.75rem}h4{font-size:1.25rem}}a,a:visited{color:var(--accent)}a:hover{text-decoration:none}button,.button,a.button,input[type="submit"],input[type="reset"],input[type="button"]{border:var(--border-width) solid var(--accent);background-color:var(--accent);color:var(--accent-text);padding:0.5em;text-decoration:none;line-height:normal}.button[aria-disabled="true"],input:disabled,textarea:disabled,select:disabled,button[disabled]{cursor:not-allowed;background-color:var(--disabled);border-color:var(--disabled);color:var(--text-light)}input[type="range"]{padding:0}abbr[title]{cursor:help;text-decoration-line:underline;text-decoration-style:dotted}button:enabled:hover,.button:not([aria-disabled="true"]):hover,input[type="submit"]:enabled:hover,input[type="reset"]:enabled:hover,input[type="button"]:enabled:hover{background-color:var(--accent-hover);border-color:var(--accent-hover);cursor:pointer}.button:focus-visible,button:focus-visible:where(:enabled),input:enabled:focus-visible:where( [type="submit"],[type="reset"],[type="button"] ){outline:2px solid var(--accent);outline-offset:1px}header nav{font-size:1rem;line-height:2;padding:1rem 0 0 0}header nav ul,header nav ol{align-content:space-around;align-items:center;display:flex;flex-direction:row;flex-wrap:wrap;justify-content:center;list-style-type:none;margin:0;padding:0}header nav ul li,header nav ol li{display:inline-block}header nav a,header nav a:visited{margin:0 0.5rem 1rem 0.5rem;border:var(--border-width) solid var(--border);border-radius:var(--standard-border-radius);color:var(--text);display:inline-block;padding:0.1rem 1rem;text-decoration:none}header nav a:hover,header nav a.current,header nav a[aria-current="page"],header nav a[aria-current="true"]{background:var(--bg);border-color:var(--accent);color:var(--accent);cursor:pointer}@media only screen and (max-width:720px){header nav a{border:none;padding:0;text-decoration:underline;line-height:1}header nav a.current{background:none}}aside,details,pre,progress{background-color:var(--accent-bg);border:var(--border-width) solid var(--border);border-radius:var(--standard-border-radius);margin-bottom:1rem}aside{font-size:1rem;width:30%;padding:0 15px;margin-inline-start:15px;float:right}*[dir="rtl"] aside{float:left}@media only screen and (max-width:720px){aside{width:100%;float:none;margin-inline-start:0}}article,fieldset,dialog{border:var(--border-width) solid var(--border);padding:1rem;border-radius:var(--standard-border-radius);margin-bottom:1rem}article h2:first-child,section h2:first-child,article h3:first-child,section h3:first-child{margin-top:1rem}section{border-top:var(--border-width) solid var(--border);border-bottom:var(--border-width) solid var(--border);padding:2rem 1rem;margin:3rem 0}section+section,section:first-child{border-top:0;padding-top:0}section+section{margin-top:0}section:last-child{border-bottom:0;padding-bottom:0}details{padding:0.7rem 1rem}summary{cursor:pointer;font-weight:bold;padding:0.7rem 1rem;margin:-0.7rem -1rem;word-break:break-word}details[open]>summary+*{margin-top:0}details[open]>summary{margin-bottom:0.5rem}details[open]>:last-child{margin-bottom:0}details h2:first-of-type{margin-top:0}table{border-collapse:collapse;margin:1.5rem 0}figure>table{width:max-content;margin:0}td,th{border:var(--border-width) solid var(--border);text-align:start;padding:0.5rem}th{background-color:var(--accent-bg);font-weight:bold}tr:nth-child(even){background-color:var(--accent-bg)}table caption{font-weight:bold;margin-bottom:0.5rem}textarea,select,input,button,.button{font-size:inherit;font-family:inherit;padding:0.5em;margin-bottom:0.5rem;border-radius:var(--standard-border-radius);box-shadow:none;max-width:100%;display:inline-block}textarea,select,input{color:var(--text);background-color:var(--bg);border:var(--border-width) solid var(--border)}label{display:block}textarea:not([cols]){width:100%}select:not([multiple]){background-image:linear-gradient(45deg,transparent 49%,var(--text) 51%),linear-gradient(135deg,var(--text) 51%,transparent 49%);background-position:calc(100% - 15px),calc(100% - 10px);background-size:5px 5px,5px 5px;background-repeat:no-repeat;padding-inline-end:25px}*[dir="rtl"] select:not([multiple]){background-position:10px,15px}input[type="checkbox"],input[type="radio"]{vertical-align:middle;position:relative;width:min-content}input[type="checkbox"]+label,input[type="radio"]+label{display:inline-block}input[type="radio"]{border-radius:100%}input[type="checkbox"]:checked,input[type="radio"]:checked{background-color:var(--accent)}input[type="checkbox"]:checked::after{content:" ";width:0.2em;height:0.4em;border-radius:0;position:absolute;top:0.04em;left:0.18em;background-color:transparent;border-right:solid var(--bg) 0.08em;border-bottom:solid var(--bg) 0.08em;font-size:1.8em;transform:rotate(45deg)}input[type="radio"]:checked::after{content:" ";width:0.3em;height:0.3em;border-radius:100%;position:absolute;top:0.125em;background-color:var(--bg);left:0.125em;font-size:1.8em}@media only screen and (max-width:720px){textarea,select,input{width:100%}}input[type="color"]{height:2.5rem;padding:0.2rem}input[type="file"]{border:0}hr{border:none;height:var(--border-width);background:var(--border);margin:1rem auto}mark{padding:2px 5px;border-radius:var(--standard-border-radius);background-color:var(--marked);color:black}mark a{color:var(--accent)}img,video{max-width:100%;height:auto;border-radius:var(--standard-border-radius)}figure{margin:0;display:block;overflow-x:auto}figure>img,figure>picture>img,figure>a>img,figure>a>picture>img{display:block;margin-inline:auto}figcaption{position:sticky;left:0;text-align:center;font-size:0.9rem;color:var(--text-light);margin-block:1rem}blockquote{margin-inline-start:2rem;margin-inline-end:0;margin-block:2rem;padding:0.4rem 0.8rem;border-inline-start:0.35rem solid var(--accent);color:var(--text-light);font-style:italic}cite{font-size:0.9rem;color:var(--text-light);font-style:normal}dt{color:var(--text-light)}code,pre,pre span,kbd,samp{font-family:var(--mono-font);color:var(--code)}kbd{color:var(--preformatted);border:var(--border-width) solid var(--preformatted);border-bottom:3px solid var(--preformatted);border-radius:var(--standard-border-radius);padding:0.1rem 0.4rem}pre{padding:1rem 1.4rem;max-width:100%;overflow:auto;color:var(--preformatted)}pre code{color:var(--preformatted);background:none;margin:0;padding:0}a:has(>code),a:visited:has(>code){color:var(--code)}progress{width:100%}progress:indeterminate{background-color:var(--accent-bg)}progress::-webkit-progress-bar{border-radius:var(--standard-border-radius);background-color:var(--accent-bg)}progress::-webkit-progress-value{border-radius:var(--standard-border-radius);background-color:var(--accent)}progress::-moz-progress-bar{border-radius:var(--standard-border-radius);background-color:var(--accent);transition-property:width;transition-duration:0.3s}progress:indeterminate::-moz-progress-bar{background-color:var(--accent-bg)}dialog{background-color:var(--bg);max-width:40rem;margin:auto}dialog::backdrop{background-color:var(--bg);opacity:0.8}dialog h2:first-of-type{margin-top:0}@media only screen and (max-width:720px){dialog{max-width:calc(100vw - 2rem)}}sup,sub{vertical-align:baseline;position:relative}sup{top:-0.4em}sub{top:0.3em}.notice{background:var(--accent-bg);border:var(--border-width) solid var(--border);border-radius:var(--standard-border-radius);padding:1.5rem;margin:2rem 0}div.notice p:first-of-type{margin-top:0}div.notice p:last-of-type{margin-bottom:0}@media print{@page{margin:1cm}body{display:block}body>header{background-color:unset}body>header nav,body>footer{display:none}article{border:none;padding:0}a[href^=http]::after{content:" <" attr(href) ">"}abbr[title]:after{content:" (" attr(title) ")"}a{text-decoration:none}p{widows:3;orphans:3}hr{border-top:var(--border-width) solid var(--border)}mark{border:var(--border-width) solid var(--border)}figure{break-inside:avoid}pre code{white-space:pre-wrap}}
/* Additions for the play dashboard. They follow the Simple.css sheet, so they win ties. */
:root{--danger:#a4161a;--space-1:.25rem;--space-2:.5rem;--space-3:1rem;--space-4:1.5rem;--space-5:2rem}
@media (prefers-color-scheme:dark){:root{--danger:#ff9a9a}}

/* Text size: the browser sets it (DASHBOARD-DESIGN rule 3). */
body{font-size:1rem}
body>*{min-width:0}
p{margin:var(--space-3) 0}
.line,pre{white-space:pre-wrap;overflow-wrap:anywhere}
.line:empty{min-height:1.5em}

/* Top links and mode control. */
body>nav{margin:var(--space-3) 0 var(--space-2);padding-bottom:var(--space-2);border-bottom:1px solid var(--border)}
a{display:inline-block;padding:var(--space-1) 0;overflow-wrap:anywhere}
body>form{display:flex;flex-wrap:wrap;align-items:center;gap:var(--space-2);margin:0}
body>p{margin:var(--space-1) 0}
body>p:last-of-type{color:var(--text-light)}
main{padding-top:var(--space-3);margin-top:var(--space-2);border-top:1px solid var(--border);margin-bottom:var(--space-5)}

/* Controls. */
label:has(>input[type=radio]){display:inline-flex;align-items:center;gap:var(--space-2);min-height:2.75rem;margin-right:var(--space-3);cursor:pointer}
input[type=radio]{margin:0}
button{min-height:2.75rem;min-width:2.75rem;padding:var(--space-2) var(--space-3);margin:0 var(--space-2) var(--space-2) 0;cursor:pointer}
textarea{display:block;width:100%;min-height:8rem;margin-top:var(--space-2)}
textarea[readonly]{min-height:16rem;font-family:var(--mono-font);background-color:var(--accent-bg)}
input[name=folder]{display:block;width:100%;margin:var(--space-2) 0}
input[name=number]{width:7rem;margin:0 var(--space-2)}

/* Secondary buttons: mode, Defer, Note, and the file button once a prompt is shown. */
body>form button,button[value=defer],button[value=note],main:has(#copy) form button{background-color:var(--bg);color:var(--accent)}
body>form button:enabled:hover,button[value=defer]:enabled:hover,button[value=note]:enabled:hover,main:has(#copy) form button:enabled:hover{background-color:var(--accent-bg);border-color:var(--accent)}
button[value=dispute]{background-color:var(--danger);border-color:var(--danger)}
button[value=dispute]:enabled:hover{background-color:var(--danger);border-color:var(--text)}

/* Focus. */
a:focus-visible,button:enabled:focus-visible,input:focus-visible,textarea:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
@media (forced-colors:active){input[type=radio]{appearance:auto;-webkit-appearance:auto}input[type=radio]:checked::after{content:none}}

/* Grouping. */
.coverage{color:var(--text-light);margin-bottom:var(--space-3)}
.card{background-color:var(--accent-bg);border:1px solid var(--border);border-radius:var(--standard-border-radius);padding:var(--space-3);margin-bottom:var(--space-3)}
.saved{border:1px solid var(--border);border-left:.35rem solid var(--accent);border-radius:var(--standard-border-radius);padding:var(--space-3)}
main form:has(textarea[name=reason]){border-top:1px solid var(--border);margin-top:var(--space-4)}
```

### Markup changes

| Builder | Change |
|---|---|
| `frame` | The style text. One new head line: `<meta name="viewport" content="width=device-width, initial-scale=1">` (Q7). |
| `itemPage` | Wrap the coverage lines in `<div class="coverage">` and the card lines in `<div class="card">`. |
| `showPage` | None. It uses `itemPage`. |
| `importPage` | Wrap the result lines, when there are any, in `<div class="card">`. |
| `savedPage` | Wrap the text in `<p class="saved">`. |
| `judgment`, `promptPage`, `statusPage`, `startPage` | None. |

New class names: `card`, `coverage`, `saved`. These are wrapper elements, not only attributes on elements that exist (Q6). The buttons are styled by their `value` and `id`, which exist now.

### The proof the build must pass

1. The full suite passes, with no test changed. TRIED: 116 of 116 before and after.
2. The visible text of each screen is the same before and after, and so are all `value`, `name` and `href` attributes. TRIED: start, Item, Show, Prompt (before and after the file), Status, Import and saved answer were the same. The one difference was the temporary folder in the prompt file path.
3. The only markup differences are the style text, the viewport line and the wrappers above.
4. The style block has no `url(`, `@import`, `@font-face`, outside address or script. TRIED: none.
5. A self audit of the repo before and after gives the same verdicts. **Not tried.** Large text in `pages.ts` can change size or quality findings.
6. A person looks at each screen: light, dark, 320px, 200 percent zoom, keyboard only, forced colors.

## 7. Questions for the owner

### Rulings

The owner accepted each recommended answer on Dec 25, 2026. The questions below stay as the record of the options.

| Question | Ruling |
|---|---|
| Q1 | (a). Simple.css 2.3.9 with the additions. |
| Q2 | (a). The Simple.css blue, with a red for Dispute. |
| Q3 | (a). Keep the dark appearance. |
| Q4 | (a). Confirm and Dispute filled, Defer and Note outlined. |
| Q5 | (a). A 45rem column and one text size. |
| Q6 | (a). Three wrapper class names are allowed. |
| Q7 | Add the viewport line. |
| Q8 | (a). Refused requests stay plain text. |
| Q9 | No new word. |
| Q10 | (a). The sheet is copied by hand, with no package. |

No code is changed by these rulings.

### The questions

**Q1. Which styling route?** (a) Simple.css 2.3.9 with the additions. (b) A hand-written block. (c) Another candidate of section 2. **Recommendation: (a).**

**Q2. Which palette?** (a) The Simple.css blue, with a red for Dispute. (b) A different accent. **Recommendation: (a).** Its pairs meet AA, and it needs no override.

**Q3. Dark appearance?** Simple.css turns dark when the system asks for it. There is no switch on the page. The dark accent is amber, not blue. (a) Keep. (b) Light only, by removal of the media query. **Recommendation: (a).**

**Q4. How do the judgment buttons read?** (a) Confirm and Dispute filled, Defer and Note outlined. (b) All outlined, with no red. **Recommendation: (a).** Take (b) if red reads to you as "the wrong choice".

**Q5. Density and width?** (a) A 45rem column and one text size. (b) Keep 70rem. **Recommendation: (a).** Prose lines are easier to read. Long code lines wrap more often.

**Q6. Are wrapper elements allowed?** The card grouping and the saved state need them. (a) Yes, three class names. (b) No new elements; then the card has no box and the saved answer looks as plain text. **Recommendation: (a).**

**Q7. Add the viewport line?** It makes a small screen use its true width. The server answers only on this machine, so this matters little today. **Recommendation: add it.** It is one line with no visible word.

**Q8. Must refused requests look like pages?** (a) Leave them as plain text. (b) A separate lane changes `server.ts`. **Recommendation: (a).** A refusal is a safety path and is better left simple.

**Q9. Is any new word wanted?** This design needs none. Two gaps stay: no screen has a heading, and Copy gives no sign that it worked. Each needs new words, and the second needs more script. **Recommendation: no new word now.**

**Q10. How is the sheet kept up to date?** (a) Copied by hand, with no package. (b) A package dependency with a build step. **Recommendation: (a).** The sheet is small and needs no change to keep the dashboard working.

## 8. License of Simple.css

```text
MIT License

Copyright (c) 2020 Simple.css (Kev Quirk)

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
