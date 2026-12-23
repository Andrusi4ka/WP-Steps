<img src="docs/icon.svg" width="96" alt="" align="right">

# WP Steps

A WordPress plugin for steps and timelines: write the steps once, pick a design (List, Timeline, Zigzag, Wave, Progress, Meander, Route, Postcard), colors and sizes. Every design adapts to the width it has and folds into one column on narrow blocks. Insert with `[wp_steps id="…"]` or the WPBakery element.

![The editor: the steps, the settings of all of them and the preview](docs/screenshot-editor.png)

![The six designs: List, Timeline, Zigzag, Wave, Progress and Meander](docs/screenshot-designs.png)

![Style: the colors from the first step to the last, the cards' spacing, border and shadow](docs/screenshot-style.png)

![A step's window: title, text, icon, style, link and side text](docs/screenshot-step.png)

## Reports to Relevant

Once a day, and when one of Relevant's plugins is installed, updated, activated, deactivated or deleted, the site tells Relevant AS its address, its WordPress and PHP versions, the plugin's version and the newer one WordPress offers, how many users of each role have access, and the role (never the name) of the user behind the change; also what the plugin says of itself: its description, author, requirements, latest changes and the pictures of its README. This is how Relevant knows where a fix is needed. Relevant can ask the site to report or to update the plugin. Nothing runs on the site's own pages.

See [beacon/README.md](beacon/README.md).

## Development

- Author: Relevant AS. Releases: tag `vX.Y.Z` (see CLAUDE.md "Release"); sites update from GitHub under Plugins, a git working copy never. They read the release's `update.json` (`.github/update-json.php`), not GitHub's API, which allows only 60 requests an hour from one server.
- `beacon/` reports to Relevant: the same folder in every plugin, never changed in one of them.
- `npm install` once, then `npm test`: it joins the parts first (`npm run build`, below), then PHP checks (`tests/settings.php`, no WordPress needed) and browser checks of every design on desktop, tablet and phone widths (`tests/browser.cjs`, Chrome through playwright-core).
- PHP: `C:/OSPanel/modules/PHP-8.3/php.exe` by default; `PHP_BIN` / `CHROME_BIN` override the paths.
- **Parts, not the joined files:** `assets/js/admin.js`, `assets/css/admin.css` and `assets/css/frontend.css` are built by `tools/build.cjs` from `assets/js/admin/`, `assets/css/admin/`, `assets/css/frontend/` (in name order). Edit the parts, then `npm run build`. The settings class keeps its constants; its methods are traits in `includes/settings/`.

## Adding a design

1. `includes/designs/class-wp-steps-design-{id}.php`: a subclass of `WP_Steps_Design` (name, one line about it, `supports()`, `stack_below()`, `step()`, `thumb()`).
2. `assets/css/designs/{id}.css`: its look; its fold with `@container wpst (max-width: …px)` at the width `stack_below()` returns.
3. Its id in `WP_Steps_Designs::BUILT_IN`, its checks in `tests/browser.cjs` (`FOLD`).

Another plugin can add designs through the `wp_steps_designs` filter.
