<?php
/**
 * Meander (2026-12-01, from the user's picture of a caterer's page): one thin line down the middle that winds from
 * one step's marker to the next; each step a large round photo on one side of it and its texts on the other, the
 * sides changing from step to step (Settings → Layout → First photo). No cards. A step without an image shows its
 * icon in the same circle. Folded: the line down the left, the photo above the texts.
 */
defined('ABSPATH') || exit;

class WP_Steps_Design_Meander extends WP_Steps_Design {
    // The line between two markers: half a sine wave, out to one side and back (two cubics, the usual close fit of a quarter sine;
    // viewBox 100 × 100, stretched to the space between them, its width twice the Bend; the stroke keeps its width: vector-effect).
    // The next step's is mirrored (meander.css), so the steps make one smooth wave through the markers.
    const CURVE = 'M50 0C75.61 16.31 100 31.9 100 50C100 68.1 75.61 83.69 50 100';

    public function id() { return 'meander'; }
    public function name() { return __('Meander', 'wp-steps'); }
    public function about() { return __('A winding line down the middle; a round photo on one side of each step, its texts on the other, in turn.', 'wp-steps'); }
    public function supports() { return array('marker', 'icon_style', 'label_align', 'photo', 'line_bend', 'photo_side', 'round_icons', 'photo_align', 'photo_gap'); }
    public function stack_below() { return 640; }

    public function step($p, $s) {
        return '<div class="wpst-step__media">' . $p['icon'] . '</div>'
            . '<div class="wpst-step__rail">' . $p['marker']
            . ($p['last'] ? '' : '<svg class="wpst-step__curve" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="' . self::CURVE . '" vector-effect="non-scaling-stroke"/></svg>')
            . '</div>'
            . '<div class="wpst-step__body">' . $p['label'] . $p['title'] . $p['text'] . '</div>';
    }

    public function thumb() {
        return '<svg viewBox="0 0 64 44" aria-hidden="true" focusable="false"><path d="M28 2.5C28 4.5 29.6 7 32 9C34.4 11 36 13.5 36 15.5S34.4 20 32 22C29.6 24 28 26.5 28 28.5S29.6 33 32 35C34.4 37 36 39.5 36 41.5" fill="none" stroke="currentColor" stroke-width="1.3" opacity=".55"/>'
            . '<g fill="currentColor"><circle cx="16" cy="9" r="7" opacity=".45"/><circle cx="48" cy="22" r="7" opacity=".65"/><circle cx="16" cy="35" r="7" opacity=".9"/>'
            . '<circle cx="32" cy="9" r="1.8"/><circle cx="32" cy="22" r="1.8"/><circle cx="32" cy="35" r="1.8"/>'
            . '<rect x="39" y="6" width="17" height="2.5" rx="1" opacity=".6"/><rect x="39" y="10.5" width="13" height="2" rx="1" opacity=".35"/>'
            . '<rect x="8" y="19" width="17" height="2.5" rx="1" opacity=".6"/><rect x="12" y="23.5" width="13" height="2" rx="1" opacity=".35"/>'
            . '<rect x="39" y="32" width="17" height="2.5" rx="1" opacity=".6"/><rect x="39" y="36.5" width="13" height="2" rx="1" opacity=".35"/></g></svg>';
    }
}
