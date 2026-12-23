=== WP Steps ===
Contributors: andrusi4ka
Tags: steps, timeline, process, infographic, wpbakery
Requires at least: 6.0
Tested up to: 7.1
Requires PHP: 7.4
Stable tag: 1.2.0
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Steps and timelines in several designs, with icons, numbers and colors running from the first step to the last.

== Description ==

Write the steps once (a title, a text, an icon, a side text) and choose how they are drawn:

* **List** — cards one under another, linked by a line or arrows.
* **Timeline** — a line with a marker for each step (a number, a ring, a dot), a side text on one side and the card on the other; or the cards from side to side.
* **Zigzag** — cards from side to side with a large number and a curved line between the markers.
* **Wave** — circles side by side with half rings that make a wave; texts below and above in turn.
* **Progress** — steps in a row, a marker for each on one line (a number, a ring, a dot, the step's icon, or a bar), the icon above it and the texts under it.
* **Meander** — a line winding down the middle, a dot on it for each step; a large round photo on one side, the texts on the other, in turn. Folds into the line on the left with the photo above the texts.
* **Route** — a sea route winding down the middle that draws itself as the page scrolls, a boat at its end; a large photo on one side of each step, the texts on the other, in turn. The step's icon can sit on the route beside its photo.
* **Postcard** — each photo a slightly tilted postcard with the step's number as a stamp and its side text written under the photo; the texts beside it, in turn, and a dashed trail from card to card.

Every design adapts to the width it has: on a narrow block (a phone, or a narrow column on a wide screen) it folds into one column. Sizes can be set for desktop, tablet and phone.

Colors: the first and the last step's colors; the steps between take the colors in between. A step can have a color of its own. Cards: border, radius, padding, margin and shadow of your own, for all cards or for one step. Icons: 100 line icons of the plugin, or any image of the media library.

Insert the steps with the shortcode `[wp_steps id="123"]` or the WP Steps element in WPBakery Page Builder.

No script on the page: the designs are CSS only (Route's drawing as you scroll too, where the browser can; elsewhere the route is simply there), and each design's stylesheet loads only where it is used.

Who may edit, add or delete the sets of steps and use the WPBakery element is set per role under WP Steps → Settings (Administrators always may).

Reports to Relevant: once a day, and when one of Relevant's plugins is installed, updated, switched on or off or deleted, the site tells Relevant AS its address, its WordPress and PHP versions, the plugin's version and the newer one WordPress offers, how many users of each role have access, and the role (never the name) of the user behind the change; also what the plugin says of itself: its description, author, requirements, latest changes and the pictures of its README. This is how Relevant knows where a fix is needed. Relevant can ask the site to report or to update the plugin. Nothing runs on the site's own pages.

== Changelog ==

= 1.2.0 =
* Reports to Relevant: the site tells Relevant AS which version of WP Steps it has and when it is installed, updated, switched on or off or deleted, so Relevant knows where an update is needed, and can update it from afar. No names are sent, only roles; what is sent is listed in the plugin's description. The steps work as before.
* Updates: the site reads one small file of the latest release instead of asking GitHub's API, which allows few requests from one server. No more "Could not determine if updates are available" (HTTP status code: 403) where many sites or plugins share a server. This update itself may still meet it once: try again an hour later.

= 1.1.1 =
* Meander: a step's photo can be fitted as you like (its Icon tab → Size: Default, Aspect ratio or Custom height; Object-fit Cover or Contain; Object position). A photo in a box of its own has square corners unless you round them.
* Meander: without a circle (None) a photo shows whole, nothing cut off, e.g. a dish cut out on a transparent background.
* Meander's photos stay sharp at large sizes and on high-density screens (a larger file is used where needed).
* A step's Size and Meander's Photo size go up to 480px.

= 1.1.0 =
* A new design, Meander: a thin line winding smoothly down the middle, a marker on it for each step; a large round photo on one side of it and the texts on the other, in turn. Photo size and the gap to the line per device, the first photo on the left or the right, the photo in the middle of its half or at the line, how far the line bends (0 = straight). On narrow blocks the line runs down the left with the photo above the texts.
* A step without an image shows its icon in the same circle; in Meander and Wave a step's circle is round unless it has corners of its own.
* Deleting the plugin now deletes the sets of steps in the Trash too.
* Smaller fixes: the WPBakery element's link to the sets opens safely in a new tab; a step link without a title is named "Step N" in your language.

= 1.0.0 =
* First release: List, Timeline, Zigzag, Wave and Progress designs; the editor with a live-size preview on desktop, tablet and phone; the shortcode and the WPBakery element.
* WP Steps → Settings: what each role may do with the sets of steps (edit, add new, delete, the WPBakery element). Administrators always may do all of it.
* Updates from GitHub under Plugins, like any other plugin, and a "What's new" window after each update.
* Closing a step's window with changes not applied asks first.
