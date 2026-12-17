# Third-party assets

Assets used by the Milestones UI. Everything is vendored inline (SVG path data inside the module), nothing is loaded from the network at run time. The same facts are in the comment block at the top of the module.

| Asset | Where used | Author | License | Source |
| --- | --- | --- | --- | --- |
| Lucide icons: `truck`, `brain-circuit`, `file-search`, `app-window`, `database`, `code-xml`, `square-terminal`, `cpu`, `memory-stick` (one per layer L1 to L9) and `crosshair`, `book-open-check`, `shield-check`, `bug` (tile icons) | `wwwroot/m/layers.js` (tab "Layer model") | Lucide Contributors | ISC, Copyright (c) 2026 Lucide Icons and Contributors | https://github.com/lucide-icons/lucide (directory `icons`, commit `4efd7845f98665cbc764c055fa90f3ac526ffc90`), https://lucide.dev |
| Of these, `database` and `crosshair` are derived from Feather | `wwwroot/m/layers.js` | Cole Bemis (Feather) | MIT, Copyright (c) 2013-present Cole Bemis | https://github.com/feathericons/feather (listed as Feather-derived in the Lucide `LICENSE` file) |

Not third-party: the hatch patterns of the layer bands (CSS gradients) and the small chevron and arrow shapes are written for this app.

No illustration for the page header was added: a single outline set keeps the nine layers visually consistent.

## License texts

ISC (Lucide):

```
ISC License

Copyright (c) 2026 Lucide Icons and Contributors

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.
```

MIT (Feather, for `database` and `crosshair`):

```
The MIT License (MIT)

Copyright (c) 2013-present Cole Bemis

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
