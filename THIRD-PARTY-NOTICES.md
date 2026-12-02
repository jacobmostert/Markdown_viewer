# Third-party notices

This application ships as ES modules (an entry chunk plus lazily fetched
chunks), a stylesheet, and 60 web font files. Bundling and minification strip
the licence headers out of almost every upstream project, and the MIT, ISC,
BSD, Apache-2.0 and EPL-2.0 licences all require their notices to accompany
redistribution — so they are reproduced here in full.

The file is generated from the **production bundle** (esbuild metafile), not
from `node_modules`, so it lists exactly the code a reader downloads,
including nested copies of a package at a different version. Build-only
dependencies (test runner, DOM shim, CSS minifier) are correctly absent.

- **Application code** © 2026 Jacob Mostert — [Apache License 2.0](LICENSE)
- **Bundled third-party packages**: 84 (name@version)
- **Web fonts**: 60 files — SIL Open Font License 1.1 (see below)
- **Icons**: Feather Icons (MIT) and Lucide (ISC) — see below

Regenerate with `npm run notices`.

## Summary

| Licence | Packages |
| --- | --- |
| MIT | 37 — `@braintree/sanitize-url`, `@iconify/utils`, `@mermaid-js/parser`, `@upsetjs/venn.js`, `cose-base@1.0.3`, `cose-base@2.2.0`, `cytoscape`, `cytoscape-cose-bilkent`, `cytoscape-fcose`, `dagre-d3-es`, `dayjs`, `es-toolkit`, `js-yaml`, `katex@0.18.10`, `katex@0.19.1`, `khroma`, `layout-base@1.0.2`, `layout-base@2.0.1`, `linkify-it`, `lodash-es`, `markdown-it`, `markdown-it-abbr`, `markdown-it-deflist`, `markdown-it-emoji`, `markdown-it-footnote`, `markdown-it-ins`, `markdown-it-mark`, `markdown-it-sub`, `markdown-it-sup`, `marked`, `mdurl`, `mermaid`, `punycode.js`, `roughjs`, `stylis`, `ts-dedent`, `uc.micro` |
| ISC | 32 — `d3`, `d3-array@3.2.5`, `d3-axis`, `d3-brush`, `d3-chord`, `d3-color`, `d3-contour`, `d3-delaunay`, `d3-dispatch`, `d3-drag`, `d3-dsv`, `d3-fetch`, `d3-force`, `d3-format`, `d3-geo`, `d3-hierarchy`, `d3-interpolate`, `d3-path@3.1.1`, `d3-polygon`, `d3-quadtree`, `d3-random`, `d3-scale`, `d3-scale-chromatic`, `d3-selection`, `d3-shape@3.2.1`, `d3-time`, `d3-time-format`, `d3-timer`, `d3-transition`, `d3-zoom`, `internmap`, `markdown-it-task-lists` |
| Apache-2.0 | 6 — `@chevrotain/cst-dts-gen`, `@chevrotain/gast`, `@chevrotain/regexp-to-ast`, `@chevrotain/utils`, `chevrotain`, `dompurify` |
| BSD-3-Clause | 6 — `d3-array@2.12.1`, `d3-ease`, `d3-path@1.0.9`, `d3-sankey`, `d3-shape@1.3.7`, `highlight.js` |
| BSD-2-Clause | 1 — `entities` |
| EPL-2.0 | 1 — `elkjs` |
| Unlicense | 1 — `markdown-it-anchor` |

## Elected licences

These components offer a choice of licence. The elected licence is the one
this distribution relies on; the alternative does not apply.

| Package | Version | Offered as | Elected |
| --- | --- | --- | --- |
| `dompurify` | 3.5.0 | MPL-2.0 OR Apache-2.0 | **Apache-2.0** |
| `elkjs` | 0.12.2 | EPL-2.0 OR GPL-3.0-or-later | **EPL-2.0** |

### `elkjs` — how the EPL-2.0 component is kept separate

`elkjs` 0.12.2 is included unmodified as a dependency of Mermaid's ELK
layout engine, used under the **Eclipse Public License 2.0**, not the
GPL-3.0-or-later alternative.

EPL-2.0 is file-based: obligations attach to the files that contain the
EPL-covered code. This build therefore emits ELK in **its own chunk**
(`dist/elk-*.js`), never merged into the Apache-2.0 application bundle
(`dist/app.js`), and Mermaid only fetches that chunk when a diagram actually
requests the `elk` layout. `build.mjs` fails the build if ELK ends up in the
application chunk.

In accordance with EPL-2.0 §3.1, the source code of the EPL-covered
component is available upstream, unmodified:

- Upstream: <https://github.com/kieler/elkjs>
- Version used: 0.12.2 (byte-identical to upstream `lib/elk.bundled.js`)
- Licence: [LICENSES/EPL-2.0.txt](LICENSES/EPL-2.0.txt)

EPL-2.0 does not extend to the application that loads the chunk.

## Additional licences inside packages

These packages carry code under a second licence in addition to their own.
Each is reproduced below.

| Package | Version | Primary | Also contains |
| --- | --- | --- | --- |
| `d3-geo` | 3.1.2 | ISC | MIT |
| `d3-scale-chromatic` | 3.1.1 | ISC | Apache-2.0 |
| `katex` | 0.19.1 | MIT | Apache-2.0 |
| `marked` | 16.4.2 | MIT | BSD-3-Clause |

## Notices

### MIT

Full text: [LICENSES/MIT.txt](LICENSES/MIT.txt)

**@braintree/sanitize-url** 7.1.2
> Copyright (c) 2017 Braintree

**@iconify/utils** 3.1.7
> Copyright (c) 2021-PRESENT Vjacheslav Trushkin

**@mermaid-js/parser** 2.0.1
> Copyright (c) 2023 Yokozuna59

**@upsetjs/venn.js** 2.0.0
> Copyright (c) 2013 Ben Frederickson
> Copyright (c) 2021 Samuel Gratzl

**cose-base** 1.0.3
> Copyright (c) 2019 - present, iVis@Bilkent.

**cose-base** 2.2.0
> Copyright (c) 2019 - present, iVis@Bilkent.

**cytoscape** 3.35.0
> Copyright (c) 2016-2026, The Cytoscape Consortium.

**cytoscape-cose-bilkent** 4.1.0
> Copyright (c) 2016-2018, The Cytoscape Consortium.

**cytoscape-fcose** 2.2.0
> Copyright (c) 2018 - present, iVis-at-Bilkent.

**dagre-d3-es** 7.0.14
> Original dagre-d3 copyright: Copyright (c) 2013 Chris Pettitt
> Original dagre copyright: Copyright (c) 2012-2014 Chris Pettitt
> Original graphlib copyright: Copyright (c) 2012-2014 Chris Pettitt
> Copyright (c) 2022-2024 Thibaut Lassalle, David Newell, Alois Klink, Sidharth Vinod and dagre-es contributors

**dayjs** 1.11.23
> Copyright (c) 2018-present, iamkun

**es-toolkit** 1.53.2
> Copyright (c) 2024 Viva Republica, Inc.

Notices shipped with this package (`NOTICE`), reproduced verbatim:

```text
es-toolkit

Parts of the test suite and compatibility layer in es-toolkit/compat are
derived from Lodash (https://github.com/lodash/lodash).

Lodash copyright notice and MIT permission notice:

Copyright OpenJS Foundation and other contributors <https://openjsf.org/>

Based on Underscore.js, copyright Jeremy Ashkenas,
DocumentCloud and Investigative Reporters & Editors <http://underscorejs.org/>

This software consists of voluntary contributions made by many
individuals. For exact contribution history, see the revision history
available at https://github.com/lodash/lodash

The following license applies to all parts of this software except as
documented below:

====

Permission is hereby granted, free of charge, to any person obtaining
a copy of this software and associated documentation files (the
"Software"), to deal in the Software without restriction, including
without limitation the rights to use, copy, modify, merge, publish,
distribute, sublicense, and/or sell copies of the Software, and to
permit persons to whom the Software is furnished to do so, subject to
the following conditions:

The above copyright notice and this permission notice shall be
included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE
LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION
OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION
WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
```

**js-yaml** 5.5.0
> No copyright statement is published in the package. Upstream author: Vladimir Zapparov <dervus.grim@gmail.com>.
> See [LICENSES/MIT.txt](LICENSES/MIT.txt) and <https://www.npmjs.com/package/js-yaml>.

**katex** 0.18.10
> Copyright (c) 2013-2020 Khan Academy and other contributors

**katex** 0.19.1
_Also contains Apache-2.0 — see [Additional licences](#additional-licences-inside-packages)._
> Copyright (c) 2013-2020 Khan Academy and other contributors
> Copyright (c) 2011-2015 The MathJax Consortium
> Copyright (c) 2015-2018 Martin Hensel

**khroma** 2.1.0
> Copyright (c) 2019-present Fabio Spampinato, Andrew Maney

**layout-base** 1.0.2
> Copyright (c) 2019 iVis@Bilkent

**layout-base** 2.0.1
> Copyright (c) 2019 iVis@Bilkent

**linkify-it** 6.1.0
> Copyright (c) 2015 Vitaly Puzrin.

**lodash-es** 4.18.1
> Copyright OpenJS Foundation and other contributors <https://openjsf.org/>
> Based on Underscore.js, copyright Jeremy Ashkenas,
> Copyright Jeremy Ashkenas, DocumentCloud and Investigative Reporters & Editors

**markdown-it** 15.0.3
> Copyright (c) 2014 Vitaly Puzrin, Alex Kocharin.

**markdown-it-abbr** 2.0.0
> Copyright (c) 2014-2015 Vitaly Puzrin, Alex Kocharin.

**markdown-it-deflist** 4.0.0
> Copyright (c) 2014-2015 Vitaly Puzrin, Alex Kocharin.

**markdown-it-emoji** 3.1.0
> Copyright (c) 2014 Vitaly Puzrin.

**markdown-it-footnote** 4.0.0
> Copyright (c) 2014-2015 Vitaly Puzrin, Alex Kocharin.

**markdown-it-ins** 4.0.0
> Copyright (c) 2014-2015 Vitaly Puzrin, Alex Kocharin.

**markdown-it-mark** 4.0.0
> Copyright (c) 2014-2015 Vitaly Puzrin, Alex Kocharin.

**markdown-it-sub** 2.0.0
> Copyright (c) 2014-2015 Vitaly Puzrin, Alex Kocharin.

**markdown-it-sup** 2.0.0
> Copyright (c) 2014-2015 Vitaly Puzrin, Alex Kocharin.

**marked** 16.4.2
_Also contains BSD-3-Clause — see [Additional licences](#additional-licences-inside-packages)._
> Copyright (c) 2018+, MarkedJS (https://github.com/markedjs/)
> Copyright (c) 2011-2018, Christopher Jeffrey (https://github.com/chjj/)
> Copyright © 2004, John Gruber
> Copyright (c) 2018-2025, MarkedJS. (MIT License)
> Copyright (c) 2011-2018, Christopher Jeffrey. (MIT License)

**mdurl** 2.1.0
> Copyright (c) 2015 Vitaly Puzrin, Alex Kocharin.
> Copyright Joyent, Inc. and other Node contributors. All rights reserved.
> Copyright Joyent, Inc. and other Node contributors.

**mermaid** 12.4.0
> Copyright (c) 2014 - 2022 Knut Sveidqvist

Notices shipped with this package (`THIRD_PARTY_NOTICES`), reproduced verbatim:

```text
Third-party notices for mermaid
===============================

Pele
----

The `layered` layout engine in src/rendering-util/layout-algorithms/layered/ and its edge path
builder in src/rendering-util/rendering-elements/ are ported from mermaid-v13
(packages/core/src/layout/ and packages/diagram-flowchart/src/render/edges.ts), which ported them
from, or based them on, Pele (https://github.com/obsidianmd/pele). Each file's header says where
it came from. Pele is used under the MIT License:

  src/rendering-util/layout-algorithms/layered/compound.ts
  src/rendering-util/layout-algorithms/layered/index.ts
  src/rendering-util/layout-algorithms/layered/layered.ts
  src/rendering-util/layout-algorithms/layered/types.ts
  src/rendering-util/rendering-elements/routeGeometry.ts
  src/rendering-util/rendering-elements/routePath.ts

and, in the source repository only, the test files in layered/ (*.spec.ts, layered.fixtures.ts
and validate.test-support.ts).

The @mermaid-js/tiny package and the bundled builds include this code too; this notice ships
with both packages.

MIT License

Copyright (c) 2026 kepano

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

**punycode.js** 2.3.1
> Copyright Mathias Bynens <https://mathiasbynens.be/>

**roughjs** 4.6.6
> Copyright (c) 2019 Preet Shihn

**stylis** 4.4.0
> Copyright (c) 2016-present Sultan Tarimo

**ts-dedent** 2.3.0
> Copyright (c) 2018 Tamino Martinius

**uc.micro** 3.0.0
> Copyright Mathias Bynens <https://mathiasbynens.be/>

### ISC

Full text: [LICENSES/ISC.txt](LICENSES/ISC.txt)

**d3** 7.9.2
> Copyright 2010-2026 Mike Bostock

**d3-array** 3.2.5
> Copyright 2010-2026 Mike Bostock

**d3-axis** 3.0.1
> Copyright 2010-2026 Mike Bostock

**d3-brush** 3.0.1
> Copyright 2010-2026 Mike Bostock

**d3-chord** 3.0.2
> Copyright 2010-2026 Mike Bostock

**d3-color** 3.1.1
> Copyright 2010-2026 Mike Bostock

**d3-contour** 4.0.3
> Copyright 2012-2026 Mike Bostock

**d3-delaunay** 6.0.6
> Copyright 2018-2026 Observable, Inc.
> Copyright 2021 Mapbox

**d3-dispatch** 3.0.2
> Copyright 2010-2026 Mike Bostock

**d3-drag** 3.0.1
> Copyright 2010-2026 Mike Bostock

**d3-dsv** 3.0.2
> Copyright 2013-2026 Mike Bostock

**d3-fetch** 3.0.2
> Copyright 2016-2026 Mike Bostock

**d3-force** 3.0.1
> Copyright 2010-2026 Mike Bostock

**d3-format** 3.1.3
> Copyright 2010-2026 Mike Bostock

**d3-geo** 3.1.2
_Also contains MIT — see [Additional licences](#additional-licences-inside-packages)._
> Copyright 2010-2026 Mike Bostock
> Copyright 2008-2012 Charles Karney

**d3-hierarchy** 3.1.3
> Copyright 2010-2026 Mike Bostock

**d3-interpolate** 3.0.2
> Copyright 2010-2026 Mike Bostock

**d3-path** 3.1.1
> Copyright 2015-2026 Mike Bostock

**d3-polygon** 3.0.2
> Copyright 2010-2026 Mike Bostock

**d3-quadtree** 3.0.2
> Copyright 2010-2026 Mike Bostock

**d3-random** 3.0.2
> Copyright 2010-2026 Mike Bostock

**d3-scale** 4.0.3
> Copyright 2010-2026 Mike Bostock

**d3-scale-chromatic** 3.1.1
_Also contains Apache-2.0 — see [Additional licences](#additional-licences-inside-packages)._
> Copyright 2010-2026 Mike Bostock
> Copyright 2002 Cynthia Brewer, Mark Harrower, and The Pennsylvania State University

**d3-selection** 3.0.1
> Copyright 2010-2026 Mike Bostock

**d3-shape** 3.2.1
> Copyright 2010-2026 Mike Bostock

**d3-time** 3.1.1
> Copyright 2010-2026 Mike Bostock

**d3-time-format** 4.1.1
> Copyright 2010-2026 Mike Bostock

**d3-timer** 3.0.2
> Copyright 2010-2026 Mike Bostock

**d3-transition** 3.0.2
> Copyright 2010-2026 Mike Bostock

**d3-zoom** 3.0.1
> Copyright 2010-2026 Mike Bostock

**internmap** 1.0.1
> Copyright 2021 Mike Bostock

**markdown-it-task-lists** 2.1.1
> Copyright (c) 2016, Revin Guillen

### Apache-2.0

Full text: [LICENSES/Apache-2.0.txt](LICENSES/Apache-2.0.txt)

**@chevrotain/cst-dts-gen** 13.2.0
> The package publishes no copyright line. See [LICENSES/Apache-2.0.txt](LICENSES/Apache-2.0.txt)
> and <https://www.npmjs.com/package/@chevrotain/cst-dts-gen>.

**@chevrotain/gast** 13.2.0
> The package publishes no copyright line. See [LICENSES/Apache-2.0.txt](LICENSES/Apache-2.0.txt)
> and <https://www.npmjs.com/package/@chevrotain/gast>.

**@chevrotain/regexp-to-ast** 13.2.0
> The package publishes no copyright line. See [LICENSES/Apache-2.0.txt](LICENSES/Apache-2.0.txt)
> and <https://www.npmjs.com/package/@chevrotain/regexp-to-ast>.

**@chevrotain/utils** 13.2.0
> No copyright statement is published in the package. Upstream author: Shahar Soel.
> See [LICENSES/Apache-2.0.txt](LICENSES/Apache-2.0.txt) and <https://www.npmjs.com/package/@chevrotain/utils>.

**chevrotain** 13.2.0
> No copyright statement is published in the package. Upstream author: Shahar Soel.
> See [LICENSES/Apache-2.0.txt](LICENSES/Apache-2.0.txt) and <https://www.npmjs.com/package/chevrotain>.

**dompurify** 3.5.0
> @license DOMPurify 3.5.0 | (c) Cure53 and other contributors | Released under the Apache license 2.0 and Mozilla Public License 2.0 | github.com/cure53/DOMPurify/blob/3.5.0/LICENSE
> regenerator-runtime -- Copyright (c) 2014-present, Facebook, Inc. -- license (MIT): https://github.com/babel/babel/blob/main/packages/babel-helpers/LICENSE

### BSD-3-Clause

Full text: [LICENSES/BSD-3-Clause.txt](LICENSES/BSD-3-Clause.txt)

**d3-array** 2.12.1
> Copyright 2010-2020 Mike Bostock
> ISC license, Copyright 2018 Vladimir Agafonkin.

**d3-ease** 3.0.2
> Copyright 2010-2026 Mike Bostock
> Copyright 2001 Robert Penner

**d3-path** 1.0.9
> Copyright 2015-2016 Mike Bostock

**d3-sankey** 0.12.3
> Copyright 2015, Mike Bostock

**d3-shape** 1.3.7
> Copyright 2010-2015 Mike Bostock

**highlight.js** 11.12.0
> Copyright (c) 2006, Ivan Sagalaev.

### BSD-2-Clause

Full text: [LICENSES/BSD-2-Clause.txt](LICENSES/BSD-2-Clause.txt)

**entities** 8.1.0
> Copyright (c) Felix Böhm

### EPL-2.0

Full text: [LICENSES/EPL-2.0.txt](LICENSES/EPL-2.0.txt)

**elkjs** 0.12.2
> Copyright (c) 2017 Kiel University and others.
> Copyright (c) 2021 Kiel University and others.

### Unlicense

Full text: [LICENSES/Unlicense.txt](LICENSES/Unlicense.txt)

**markdown-it-anchor** 10.1.0
> Released into the public domain under the Unlicense. The Unlicense waives
> copyright and related rights, so no attribution is required; it is named
> here for completeness and to record the waiver.

## Bundled fonts

The 60 font files in `dist/fonts/` are the KaTeX web fonts, used to typeset
mathematical notation. They are **not** covered by KaTeX's MIT licence:

> Copyright (c) 2009-2010, Design Science, Inc.
> Copyright (c) 2014-2018 Khan Academy
>
> This Font Software is licensed under the SIL Open Font License, Version 1.1.

"KaTeX" is a Reserved Font Name under that licence. The files are redistributed
unmodified — their names and internal font data are unchanged — which the OFL
permits. The licence text is reproduced at [LICENSES/OFL-1.1.txt](LICENSES/OFL-1.1.txt)
and is copied to `dist/fonts/OFL.txt` so that it always travels with the fonts.

Font files: KaTeX_AMS-Regular.ttf, KaTeX_AMS-Regular.woff, KaTeX_AMS-Regular.woff2,
KaTeX_Caligraphic-Bold.ttf, KaTeX_Caligraphic-Bold.woff,
KaTeX_Caligraphic-Bold.woff2, KaTeX_Caligraphic-Regular.ttf,
KaTeX_Caligraphic-Regular.woff, KaTeX_Caligraphic-Regular.woff2,
KaTeX_Fraktur-Bold.ttf, KaTeX_Fraktur-Bold.woff, KaTeX_Fraktur-Bold.woff2,
KaTeX_Fraktur-Regular.ttf, KaTeX_Fraktur-Regular.woff,
KaTeX_Fraktur-Regular.woff2, KaTeX_Main-Bold.ttf, KaTeX_Main-Bold.woff,
KaTeX_Main-Bold.woff2, KaTeX_Main-BoldItalic.ttf, KaTeX_Main-BoldItalic.woff,
KaTeX_Main-BoldItalic.woff2, KaTeX_Main-Italic.ttf, KaTeX_Main-Italic.woff,
KaTeX_Main-Italic.woff2, KaTeX_Main-Regular.ttf, KaTeX_Main-Regular.woff,
KaTeX_Main-Regular.woff2, KaTeX_Math-BoldItalic.ttf,
KaTeX_Math-BoldItalic.woff, KaTeX_Math-BoldItalic.woff2,
KaTeX_Math-Italic.ttf, KaTeX_Math-Italic.woff, KaTeX_Math-Italic.woff2,
KaTeX_SansSerif-Bold.ttf, KaTeX_SansSerif-Bold.woff,
KaTeX_SansSerif-Bold.woff2, KaTeX_SansSerif-Italic.ttf,
KaTeX_SansSerif-Italic.woff, KaTeX_SansSerif-Italic.woff2,
KaTeX_SansSerif-Regular.ttf, KaTeX_SansSerif-Regular.woff,
KaTeX_SansSerif-Regular.woff2, KaTeX_Script-Regular.ttf,
KaTeX_Script-Regular.woff, KaTeX_Script-Regular.woff2,
KaTeX_Size1-Regular.ttf, KaTeX_Size1-Regular.woff, KaTeX_Size1-Regular.woff2,
KaTeX_Size2-Regular.ttf, KaTeX_Size2-Regular.woff, KaTeX_Size2-Regular.woff2,
KaTeX_Size3-Regular.ttf, KaTeX_Size3-Regular.woff, KaTeX_Size3-Regular.woff2,
KaTeX_Size4-Regular.ttf, KaTeX_Size4-Regular.woff, KaTeX_Size4-Regular.woff2,
KaTeX_Typewriter-Regular.ttf, KaTeX_Typewriter-Regular.woff,
KaTeX_Typewriter-Regular.woff2

No other font files are redistributed. The UI requests `Inter`, `Newsreader` and
`JetBrains Mono` by name with system fallbacks; those files are not part of this
distribution.

## Bundled icons

The toolbar and callout icons are inline SVG whose path data is taken
verbatim from two open icon sets. Both require their notices to be retained:

| Icon set | Licence | Used for |
| --- | --- | --- |
| [Feather Icons](https://github.com/feathericons/feather) | MIT — [LICENSES/MIT.txt](LICENSES/MIT.txt) | list, folder, code, download, search, printer, info, check-circle, file-text, message-square, check, help-circle, alert-triangle, x-circle, zap |
| [Lucide](https://github.com/lucide-icons/lucide) | ISC — [LICENSES/ISC.txt](LICENSES/ISC.txt) | flame, quote, bug |

**Feather Icons** (MIT)

> Copyright (c) 2013-2023 Cole Bemis

**Lucide** (ISC)

> Copyright (c) for portions of Lucide are held by Cole Bemis 2013-2022 as part of Feather (MIT).
> All other copyright (c) for Lucide are held by Lucide Contributors 2022.

Feather Icons is the origin of both sets; Lucide is a fork of Feather, which is
why its notice covers the Feather-era copyright as well.

## Full licence texts

### MIT

```text
Permission is hereby granted, free of charge, to any person
obtaining a copy of this software and associated documentation
files (the "Software"), to deal in the Software without
restriction, including without limitation the rights to use,
copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the
Software is furnished to do so, subject to the following
conditions:

The above copyright notice and this permission notice shall be
included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES
OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT
HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR
OTHER DEALINGS IN THE SOFTWARE.
```

### ISC

```text
Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.
```

### Apache-2.0

```text
Apache License
                           Version 2.0, January 2004
                        http://www.apache.org/licenses/

   TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION

   1. Definitions.

      "License" shall mean the terms and conditions for use, reproduction,
      and distribution as defined by Sections 1 through 9 of this document.

      "Licensor" shall mean the copyright owner or entity authorized by
      the copyright owner that is granting the License.

      "Legal Entity" shall mean the union of the acting entity and all
      other entities that control, are controlled by, or are under common
      control with that entity. For the purposes of this definition,
      "control" means (i) the power, direct or indirect, to cause the
      direction or management of such entity, whether by contract or
      otherwise, or (ii) ownership of fifty percent (50%) or more of the
      outstanding shares, or (iii) beneficial ownership of such entity.

      "You" (or "Your") shall mean an individual or Legal Entity
      exercising permissions granted by this License.

      "Source" form shall mean the preferred form for making modifications,
      including but not limited to software source code, documentation
      source, and configuration files.

      "Object" form shall mean any form resulting from mechanical
      transformation or translation of a Source form, including but
      not limited to compiled object code, generated documentation,
      and conversions to other media types.

      "Work" shall mean the work of authorship, whether in Source or
      Object form, made available under the License, as indicated by a
      copyright notice that is included in or attached to the work
      (an example is provided in the Appendix below).

      "Derivative Works" shall mean any work, whether in Source or Object
      form, that is based on (or derived from) the Work and for which the
      editorial revisions, annotations, elaborations, or other modifications
      represent, as a whole, an original work of authorship. For the purposes
      of this License, Derivative Works shall not include works that remain
      separable from, or merely link (or bind by name) to the interfaces of,
      the Work and Derivative Works thereof.

      "Contribution" shall mean any work of authorship, including
      the original version of the Work and any modifications or additions
      to that Work or Derivative Works thereof, that is intentionally
      submitted to Licensor for inclusion in the Work by the copyright owner
      or by an individual or Legal Entity authorized to submit on behalf of
      the copyright owner. For the purposes of this definition, "submitted"
      means any form of electronic, verbal, or written communication sent
      to the Licensor or its representatives, including but not limited to
      communication on electronic mailing lists, source code control systems,
      and issue tracking systems that are managed by, or on behalf of, the
      Licensor for the purpose of discussing and improving the Work, but
      excluding communication that is conspicuously marked or otherwise
      designated in writing by the copyright owner as "Not a Contribution."

      "Contributor" shall mean Licensor and any individual or Legal Entity
      on behalf of whom a Contribution has been received by Licensor and
      subsequently incorporated within the Work.

   2. Grant of Copyright License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      copyright license to reproduce, prepare Derivative Works of,
      publicly display, publicly perform, sublicense, and distribute the
      Work and such Derivative Works in Source or Object form.

   3. Grant of Patent License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      (except as stated in this section) patent license to make, have made,
      use, offer to sell, sell, import, and otherwise transfer the Work,
      where such license applies only to those patent claims licensable
      by such Contributor that are necessarily infringed by their
      Contribution(s) alone or by combination of their Contribution(s)
      with the Work to which such Contribution(s) was submitted. If You
      institute patent litigation against any entity (including a
      cross-claim or counterclaim in a lawsuit) alleging that the Work
      or a Contribution incorporated within the Work constitutes direct
      or contributory patent infringement, then any patent licenses
      granted to You under this License for that Work shall terminate
      as of the date such litigation is filed.

   4. Redistribution. You may reproduce and distribute copies of the
      Work or Derivative Works thereof in any medium, with or without
      modifications, and in Source or Object form, provided that You
      meet the following conditions:

      (a) You must give any other recipients of the Work or
          Derivative Works a copy of this License; and

      (b) You must cause any modified files to carry prominent notices
          stating that You changed the files; and

      (c) You must retain, in the Source form of any Derivative Works
          that You distribute, all copyright, patent, trademark, and
          attribution notices from the Source form of the Work,
          excluding those notices that do not pertain to any part of
          the Derivative Works; and

      (d) If the Work includes a "NOTICE" text file as part of its
          distribution, then any Derivative Works that You distribute must
          include a readable copy of the attribution notices contained
          within such NOTICE file, excluding those notices that do not
          pertain to any part of the Derivative Works, in at least one
          of the following places: within a NOTICE text file distributed
          as part of the Derivative Works; within the Source form or
          documentation, if provided along with the Derivative Works; or,
          within a display generated by the Derivative Works, if and
          wherever such third-party notices normally appear. The contents
          of the NOTICE file are for informational purposes only and
          do not modify the License. You may add Your own attribution
          notices within Derivative Works that You distribute, alongside
          or as an addendum to the NOTICE text from the Work, provided
          that such additional attribution notices cannot be construed
          as modifying the License.

      You may add Your own copyright statement to Your modifications and
      may provide additional or different license terms and conditions
      for use, reproduction, or distribution of Your modifications, or
      for any such Derivative Works as a whole, provided Your use,
      reproduction, and distribution of the Work otherwise complies with
      the conditions stated in this License.

   5. Submission of Contributions. Unless You explicitly state otherwise,
      any Contribution intentionally submitted for inclusion in the Work
      by You to the Licensor shall be under the terms and conditions of
      this License, without any additional terms or conditions.
      Notwithstanding the above, nothing herein shall supersede or modify
      the terms of any separate license agreement you may have executed
      with Licensor regarding such Contributions.

   6. Trademarks. This License does not grant permission to use the trade
      names, trademarks, service marks, or product names of the Licensor,
      except as required for reasonable and customary use in describing the
      origin of the Work and reproducing the content of the NOTICE file.

   7. Disclaimer of Warranty. Unless required by applicable law or
      agreed to in writing, Licensor provides the Work (and each
      Contributor provides its Contributions) on an "AS IS" BASIS,
      WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or
      implied, including, without limitation, any warranties or conditions
      of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A
      PARTICULAR PURPOSE. You are solely responsible for determining the
      appropriateness of using or redistributing the Work and assume any
      risks associated with Your exercise of permissions under this License.

   8. Limitation of Liability. In no event and under no legal theory,
      whether in tort (including negligence), contract, or otherwise,
      unless required by applicable law (such as deliberate and grossly
      negligent acts) or agreed to in writing, shall any Contributor be
      liable to You for damages, including any direct, indirect, special,
      incidental, or consequential damages of any character arising as a
      result of this License or out of the use or inability to use the
      Work (including but not limited to damages for loss of goodwill,
      work stoppage, computer failure or malfunction, or any and all
      other commercial damages or losses), even if such Contributor
      has been advised of the possibility of such damages.

   9. Accepting Warranty or Additional Liability. While redistributing
      the Work or Derivative Works thereof, You may choose to offer,
      and charge a fee for, acceptance of support, warranty, indemnity,
      or other liability obligations and/or rights consistent with this
      License. However, in accepting such obligations, You may act only
      on Your own behalf and on Your sole responsibility, not on behalf
      of any other Contributor, and only if You agree to indemnify,
      defend, and hold each Contributor harmless for any liability
      incurred by, or claims asserted against, such Contributor by reason
      of your accepting any such warranty or additional liability.

   END OF TERMS AND CONDITIONS

   APPENDIX: How to apply the Apache License to your work.

      To apply the Apache License to your work, attach the following
      boilerplate notice, with the fields enclosed by brackets "[]"
      replaced with your own identifying information. (Don't include
      the brackets!)  The text should be enclosed in the appropriate
      comment syntax for the file format. We also recommend that a
      file or class name and description of purpose be included on the
      same "printed page" as the copyright notice for easier
      identification within third-party archives.

   Copyright [yyyy] [name of copyright owner]

   Licensed under the Apache License, Version 2.0 (the "License");
   you may not use this file except in compliance with the License.
   You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
```

### BSD-3-Clause

```text
Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions are met:

* Redistributions of source code must retain the above copyright notice, this
  list of conditions and the following disclaimer.

* Redistributions in binary form must reproduce the above copyright notice,
  this list of conditions and the following disclaimer in the documentation
  and/or other materials provided with the distribution.

* Neither the name of the copyright holder nor the names of its
  contributors may be used to endorse or promote products derived from
  this software without specific prior written permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE
FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL
DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR
SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER
CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY,
OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
```

### BSD-2-Clause

```text
Redistribution and use in source and binary forms, with or without modification, are permitted provided that the following conditions are met:

Redistributions of source code must retain the above copyright notice, this list of conditions and the following disclaimer.

Redistributions in binary form must reproduce the above copyright notice, this list of conditions and the following disclaimer in the documentation and/or other materials provided with the distribution.

THIS IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS,
EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
```

### EPL-2.0

```text
# Eclipse Public License - v 2.0

THE ACCOMPANYING PROGRAM IS PROVIDED UNDER THE TERMS OF THIS ECLIPSE
PUBLIC LICENSE (“AGREEMENT”). ANY USE, REPRODUCTION OR DISTRIBUTION OF
THE PROGRAM CONSTITUTES RECIPIENT'S ACCEPTANCE OF THIS AGREEMENT.

## 1. DEFINITIONS

“Contribution” means:

-   a\) in the case of the initial Contributor, the initial content
    Distributed under this Agreement, and
-   b\) in the case of each subsequent Contributor:
    -   i\) changes to the Program, and
    -   ii\) additions to the Program;

    where such changes and/or additions to the Program originate from
    and are Distributed by that particular Contributor. A Contribution
    “originates” from a Contributor if it was added to the Program by
    such Contributor itself or anyone acting on such Contributor's
    behalf. Contributions do not include changes or additions to the
    Program that are not Modified Works.

“Contributor” means any person or entity that Distributes the Program.

“Licensed Patents” mean patent claims licensable by a Contributor which
are necessarily infringed by the use or sale of its Contribution alone
or when combined with the Program.

“Program” means the Contributions Distributed in accordance with this
Agreement.

“Recipient” means anyone who receives the Program under this Agreement
or any Secondary License (as applicable), including Contributors.

“Derivative Works” shall mean any work, whether in Source Code or other
form, that is based on (or derived from) the Program and for which the
editorial revisions, annotations, elaborations, or other modifications
represent, as a whole, an original work of authorship.

“Modified Works” shall mean any work in Source Code or other form that
results from an addition to, deletion from, or modification of the
contents of the Program, including, for purposes of clarity any new file
in Source Code form that contains any contents of the Program. Modified
Works shall not include works that contain only declarations,
interfaces, types, classes, structures, or files of the Program solely
in each case in order to link to, bind by name, or subclass the Program
or Modified Works thereof.

“Distribute” means the acts of a) distributing or b) making available in
any manner that enables the transfer of a copy.

“Source Code” means the form of a Program preferred for making
modifications, including but not limited to software source code,
documentation source, and configuration files.

“Secondary License” means either the GNU General Public License, Version
2.0, or any later versions of that license, including any exceptions or
additional permissions as identified by the initial Contributor.

## 2. GRANT OF RIGHTS

-   a\) Subject to the terms of this Agreement, each Contributor hereby
    grants Recipient a non-exclusive, worldwide, royalty-free copyright
    license to reproduce, prepare Derivative Works of, publicly display,
    publicly perform, Distribute and sublicense the Contribution of such
    Contributor, if any, and such Derivative Works.
-   b\) Subject to the terms of this Agreement, each Contributor hereby
    grants Recipient a non-exclusive, worldwide, royalty-free patent license
    under Licensed Patents to make, use, sell, offer to sell, import and
    otherwise transfer the Contribution of such Contributor, if any, in
    Source Code or other form. This patent license shall apply to the
    combination of the Contribution and the Program if, at the time the
    Contribution is added by the Contributor, such addition of the
    Contribution causes such combination to be covered by the
    Licensed Patents. The patent license shall not apply to any other
    combinations which include the Contribution. No hardware per se is
    licensed hereunder.
-   c\) Recipient understands that although each Contributor grants the
    licenses to its Contributions set forth herein, no assurances are
    provided by any Contributor that the Program does not infringe the
    patent or other intellectual property rights of any other entity. Each
    Contributor disclaims any liability to Recipient for claims brought by
    any other entity based on infringement of intellectual property rights
    or otherwise. As a condition to exercising the rights and licenses
    granted hereunder, each Recipient hereby assumes sole responsibility to
    secure any other intellectual property rights needed, if any. For
    example, if a third party patent license is required to allow Recipient
    to Distribute the Program, it is Recipient's responsibility to acquire
    that license before distributing the Program.
-   d\) Each Contributor represents that to its knowledge it has sufficient
    copyright rights in its Contribution, if any, to grant the copyright
    license set forth in this Agreement.
-   e\) Notwithstanding the terms of any Secondary License, no Contributor
    makes additional grants to any Recipient (other than those set forth in
    this Agreement) as a result of such Recipient's receipt of the Program
    under the terms of a Secondary License (if permitted under the terms of
    Section 3).

## 3. REQUIREMENTS

3.1 If a Contributor Distributes the Program in any form, then:

-   a\) the Program must also be made available as Source Code, in accordance
    with section 3.2, and the Contributor must accompany the Program with a
    statement that the Source Code for the Program is available under this
    Agreement, and informs Recipients how to obtain it in a reasonable
    manner on or through a medium customarily used for software exchange;
    and
-   b\) the Contributor may Distribute the Program under a license different
    than this Agreement, provided that such license:
    -   i\) effectively disclaims on behalf of all other Contributors all
        warranties and conditions, express and implied, including warranties or
        conditions of title and non-infringement, and implied warranties or
        conditions of merchantability and fitness for a particular purpose;
    -   ii\) effectively excludes on behalf of all other Contributors all
        liability for damages, including direct, indirect, special, incidental
        and consequential damages, such as lost profits;
    -   iii\) does not attempt to limit or alter the recipients' rights in the
        Source Code under section 3.2; and
    -   iv\) requires any subsequent distribution of the Program by any party to
        be under a license that satisfies the requirements of this section 3.

3.2 When the Program is Distributed as Source Code:

-   a\) it must be made available under this Agreement, or if the Program (i)
    is combined with other material in a separate file or files made
    available under a Secondary License, and (ii) the initial Contributor
    attached to the Source Code the notice described in Exhibit A of this
    Agreement, then the Program may be made available under the terms of
    such Secondary Licenses, and
-   b\) a copy of this Agreement must be included with each copy of
    the Program.

3.3 Contributors may not remove or alter any copyright, patent,
trademark, attribution notices, disclaimers of warranty, or limitations
of liability (‘notices’) contained within the Program from any copy of
the Program which they Distribute, provided that Contributors may add
their own appropriate notices.

## 4. COMMERCIAL DISTRIBUTION

Commercial distributors of software may accept certain responsibilities
with respect to end users, business partners and the like. While this
license is intended to facilitate the commercial use of the Program, the
Contributor who includes the Program in a commercial product offering
should do so in a manner which does not create potential liability for
other Contributors. Therefore, if a Contributor includes the Program in
a commercial product offering, such Contributor (“Commercial
Contributor”) hereby agrees to defend and indemnify every other
Contributor (“Indemnified Contributor”) against any losses, damages and
costs (collectively “Losses”) arising from claims, lawsuits and other
legal actions brought by a third party against the Indemnified
Contributor to the extent caused by the acts or omissions of such
Commercial Contributor in connection with its distribution of the
Program in a commercial product offering. The obligations in this
section do not apply to any claims or Losses relating to any actual or
alleged intellectual property infringement. In order to qualify, an
Indemnified Contributor must: a) promptly notify the Commercial
Contributor in writing of such claim, and b) allow the Commercial
Contributor to control, and cooperate with the Commercial Contributor
in, the defense and any related settlement negotiations. The Indemnified
Contributor may participate in any such claim at its own expense.

For example, a Contributor might include the Program in a commercial
product offering, Product X. That Contributor is then a Commercial
Contributor. If that Commercial Contributor then makes performance
claims, or offers warranties related to Product X, those performance
claims and warranties are such Commercial Contributor's responsibility
alone. Under this section, the Commercial Contributor would have to
defend claims against the other Contributors related to those
performance claims and warranties, and if a court requires any other
Contributor to pay any damages as a result, the Commercial Contributor
must pay those damages.

## 5. NO WARRANTY {#warranty}

EXCEPT AS EXPRESSLY SET FORTH IN THIS AGREEMENT, AND TO THE EXTENT
PERMITTED BY APPLICABLE LAW, THE PROGRAM IS PROVIDED ON AN “AS IS”
BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, EITHER EXPRESS OR
IMPLIED INCLUDING, WITHOUT LIMITATION, ANY WARRANTIES OR CONDITIONS OF
TITLE, NON-INFRINGEMENT, MERCHANTABILITY OR FITNESS FOR A PARTICULAR
PURPOSE. Each Recipient is solely responsible for determining the
appropriateness of using and distributing the Program and assumes all
risks associated with its exercise of rights under this Agreement,
including but not limited to the risks and costs of program errors,
compliance with applicable laws, damage to or loss of data, programs or
equipment, and unavailability or interruption of operations.

## 6. DISCLAIMER OF LIABILITY {#disclaimer}

EXCEPT AS EXPRESSLY SET FORTH IN THIS AGREEMENT, AND TO THE EXTENT
PERMITTED BY APPLICABLE LAW, NEITHER RECIPIENT NOR ANY CONTRIBUTORS
SHALL HAVE ANY LIABILITY FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL,
EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING WITHOUT LIMITATION LOST
PROFITS), HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN
CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE)
ARISING IN ANY WAY OUT OF THE USE OR DISTRIBUTION OF THE PROGRAM OR THE
EXERCISE OF ANY RIGHTS GRANTED HEREUNDER, EVEN IF ADVISED OF THE
POSSIBILITY OF SUCH DAMAGES.

## 7. GENERAL

If any provision of this Agreement is invalid or unenforceable under
applicable law, it shall not affect the validity or enforceability of
the remainder of the terms of this Agreement, and without further action
by the parties hereto, such provision shall be reformed to the minimum
extent necessary to make such provision valid and enforceable.

If Recipient institutes patent litigation against any entity (including
a cross-claim or counterclaim in a lawsuit) alleging that the Program
itself (excluding combinations of the Program with other software or
hardware) infringes such Recipient's patent(s), then such Recipient's
rights granted under Section 2(b) shall terminate as of the date such
litigation is filed.

All Recipient's rights under this Agreement shall terminate if it fails
to comply with any of the material terms or conditions of this Agreement
and does not cure such failure in a reasonable period of time after
becoming aware of such noncompliance. If all Recipient's rights under
this Agreement terminate, Recipient agrees to cease use and distribution
of the Program as soon as reasonably practicable. However, Recipient's
obligations under this Agreement and any licenses granted by Recipient
relating to the Program shall continue and survive.

Everyone is permitted to copy and distribute copies of this Agreement,
but in order to avoid inconsistency the Agreement is copyrighted and may
only be modified in the following manner. The Agreement Steward reserves
the right to publish new versions (including revisions) of this
Agreement from time to time. No one other than the Agreement Steward has
the right to modify this Agreement. The Eclipse Foundation is the
initial Agreement Steward. The Eclipse Foundation may assign the
responsibility to serve as the Agreement Steward to a suitable separate
entity. Each new version of the Agreement will be given a distinguishing
version number. The Program (including Contributions) may always be
Distributed subject to the version of the Agreement under which it was
received. In addition, after a new version of the Agreement is
published, Contributor may elect to Distribute the Program (including
its Contributions) under the new version.

Except as expressly stated in Sections 2(a) and 2(b) above, Recipient
receives no rights or licenses to the intellectual property of any
Contributor under this Agreement, whether expressly, by implication,
estoppel or otherwise. All rights in the Program not expressly granted
under this Agreement are reserved. Nothing in this Agreement is intended
to be enforceable by any entity that is not a Contributor or Recipient.
No third-party beneficiary rights are created under this Agreement.

## Exhibit A – Form of Secondary Licenses Notice {#exhibit-a}

“This Source Code may also be made available under the following
Secondary Licenses when the conditions for such availability set forth
in the Eclipse Public License, v. 2.0 are satisfied: GNU General Public License v3.0 or later”

> Simply including a copy of this Agreement, including this Exhibit A is
> not sufficient to license the Source Code under Secondary Licenses.
>
> If it is not possible or desirable to put the notice in a particular
> file, then You may include the notice in a location (such as a LICENSE
> file in a relevant directory) where a recipient would be likely to
> look for such a notice.
>
> You may add additional accurate notices of copyright ownership.
```

### Unlicense

```text
This is free and unencumbered software released into the public domain.

Anyone is free to copy, modify, publish, use, compile, sell, or
distribute this software, either in source code form or as a compiled
binary, for any purpose, commercial or non-commercial, and by any
means.

In jurisdictions that recognize copyright laws, the author or authors
of this software dedicate any and all copyright interest in the
software to the public domain. We make this dedication for the benefit
of the public at large and to the detriment of our heirs and
successors. We intend this dedication to be an overt act of
relinquishment in perpetuity of all present and future rights to this
software under copyright law.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
IN NO EVENT SHALL THE AUTHORS BE LIABLE FOR ANY CLAIM, DAMAGES OR
OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE,
ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR
OTHER DEALINGS IN THE SOFTWARE.

For more information, please refer to <http://unlicense.org/>
```

### OFL-1.1 (bundled fonts)

```text
Copyright (c) 2009-2010, Design Science, Inc. (<www.mathjax.org>)
Copyright (c) 2014-2018 Khan Academy (<www.khanacademy.org>)
with Reserved Font Name "KaTeX".

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license is copied below, and is also available with a FAQ at:
https://openfontlicense.org

SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007
-----------------------------------------------------------

PREAMBLE
The goals of the Open Font License (OFL) are to stimulate worldwide
development of collaborative font projects, to support the font creation
efforts of academic and linguistic communities, and to provide a free and
open framework in which fonts may be shared and improved in partnership
with others.

The OFL allows the licensed fonts to be used, studied, modified and
redistributed freely as long as they are not sold by themselves. The
fonts, including any derivative works, can be bundled, embedded,
redistributed and/or sold with any software provided that any reserved
names are not used by derivative works. The fonts and derivatives,
however, cannot be released under any other type of license. The
requirement for fonts to remain under this license does not apply
to any document created using the fonts or their derivatives.

DEFINITIONS
"Font Software" refers to the set of files released by the Copyright
Holder(s) under this license and clearly marked as such. This may
include source files, build scripts and documentation.

"Reserved Font Name" refers to any names specified as such after the
copyright statement(s).

"Original Version" refers to the collection of Font Software components as
distributed by the Copyright Holder(s).

"Modified Version" refers to any derivative made by adding to, deleting,
or substituting -- in part or in whole -- any of the components of the
Original Version, by changing formats or by porting the Font Software to a
new environment.

"Author" refers to any designer, engineer, programmer, technical
writer or other person who contributed to the Font Software.

PERMISSION & CONDITIONS
Permission is hereby granted, free of charge, to any person obtaining
a copy of the Font Software, to use, study, copy, merge, embed, modify,
redistribute, and sell modified and unmodified copies of the Font
Software, subject to the following conditions:

1) Neither the Font Software nor any of its individual components,
in Original or Modified Versions, may be sold by itself.

2) Original or Modified Versions of the Font Software may be bundled,
redistributed and/or sold with any software, provided that each copy
contains the above copyright notice and this license. These can be
included either as stand-alone text files, human-readable headers or
in the appropriate machine-readable metadata fields within text or
binary files as long as those fields can be easily viewed by the user.

3) No Modified Version of the Font Software may use the Reserved Font
Name(s) unless explicit written permission is granted by the corresponding
Copyright Holder. This restriction only applies to the primary font name as
presented to the users.

4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font
Software shall not be used to promote, endorse or advertise any
Modified Version, except to acknowledge the contribution(s) of the
Copyright Holder(s) and the Author(s) or with their explicit written
permission.

5) The Font Software, modified or unmodified, in part or in whole,
must be distributed entirely under this license, and must not be
distributed under any other license. The requirement for fonts to
remain under this license does not apply to any document created
using the Font Software.

TERMINATION
This license becomes null and void if any of the above conditions are
not met.

DISCLAIMER
THE FONT SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT
OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE
COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL
DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM
OTHER DEALINGS IN THE FONT SOFTWARE.
```
