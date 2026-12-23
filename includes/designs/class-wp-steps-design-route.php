<?php
/**
 * Route (2026-12-23, user's choice from a demo for a boat trip company's "why us" block): a sea route down the middle that
 * winds from one step's marker to the next, as Meander's line; each step a large photo on one side of it (as wide as its half,
 * 4/3, rounded corners) and its texts on the other, the sides changing from step to step. A small boat at the end of the route.
 * Where the browser has scroll-driven animations the route draws itself as the page scrolls and the photos and texts fade in.
 * A step without an image shows its icon in its circle. Folded: the route straight down the left, the photo above the texts.
 */
defined('ABSPATH') || exit;

class WP_Steps_Design_Route extends WP_Steps_Design {
    // The line between two markers: Meander's half sine wave (viewBox 100 × 100, stretched; the next one mirrored).
    const CURVE = 'M50 0C75.61 16.31 100 31.9 100 50C100 68.1 75.61 83.69 50 100';
    // The boat after the last marker, in the line's color (24 × 24, the plugin's icon style).
    const BOAT = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3 15h18l-2.5 4.5a2 2 0 0 1-1.7 1H7.2a2 2 0 0 1-1.7-1z"/><path d="M6 15v-4h9l3 4M9 11V8h4"/><path d="M2 22.5c1.5 0 1.5-1 3-1s1.5 1 3 1 1.5-1 3-1 1.5 1 3 1 1.5-1 3-1 1.5 1 3 1"/></svg>';

    public function id() { return 'route'; }
    public function name() { return __('Route', 'wp-steps'); }
    public function about() { return __('A sea route down the middle that draws itself as you scroll; a large photo on one side of each step, its texts on the other, in turn.', 'wp-steps'); }
    public function supports() { return array('marker', 'label_align', 'line_bend', 'photo_side', 'photo_gap', 'image_size'); }
    public function stack_below() { return 640; }
    public function photo_width() { return 800; }
    public function icon_marker_keeps_photo() { return true; }

    public function step($p, $s) {
        $end = $p['last'] ? ($s['line'] !== 'none' ? '<span class="wpst-step__boat">' . self::BOAT . '</span>' : '')
            : '<svg class="wpst-step__curve" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="' . self::CURVE . '" vector-effect="non-scaling-stroke"/></svg>';
        return '<div class="wpst-step__media">' . $p['icon'] . '</div>'
            . '<div class="wpst-step__rail">' . $p['marker'] . $end . '</div>'
            . '<div class="wpst-step__body">' . $p['label'] . $p['title'] . $p['text'] . '</div>';
    }

    public function thumb() {
        return '<svg viewBox="0 0 64 44" aria-hidden="true" focusable="false"><path d="M32 4C35.5 8 35.5 14 32 18S28.5 26 32 30S35.5 36 32 40" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-dasharray="0 2.6" opacity=".75"/>'
            . '<g fill="currentColor"><rect x="4" y="3" width="22" height="16" rx="3" opacity=".45"/><rect x="38" y="16" width="22" height="16" rx="3" opacity=".65"/>'
            . '<circle cx="32" cy="11" r="2.6"/><circle cx="32" cy="24" r="2.6"/>'
            . '<rect x="38" y="7" width="16" height="2.5" rx="1" opacity=".6"/><rect x="38" y="11.5" width="12" height="2" rx="1" opacity=".35"/>'
            . '<rect x="10" y="21" width="16" height="2.5" rx="1" opacity=".6"/><rect x="14" y="25.5" width="12" height="2" rx="1" opacity=".35"/>'
            . '<path d="M27 37h10l-1.4 2.6a1 1 0 0 1-.9.5h-5.4a1 1 0 0 1-.9-.5z" opacity=".8"/></g></svg>';
    }
}
