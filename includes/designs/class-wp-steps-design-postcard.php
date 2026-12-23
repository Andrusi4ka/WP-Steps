<?php
/**
 * Postcard (2026-12-23, user's choice from a demo for a boat trip company's "why us" block): each step's photo as a postcard,
 * in a white frame and slightly tilted, its number a stamp in the corner and its side text (Side text tab) the words written
 * under the photo; its texts on the other side, the sides changing from step to step, a dashed trail from each card to the
 * next. On hover a card straightens and rises. A step without an image shows its icon in the card. Folded: one column, the
 * card above the texts, no trail.
 */
defined('ABSPATH') || exit;

class WP_Steps_Design_Postcard extends WP_Steps_Design {
    // The trail from this card's middle to the next one's (viewBox 100 × 100, stretched across the middle half of the block:
    // down from the card, across the gap between the two, down into the next; the next one mirrored).
    const TRAIL = 'M0 0C0 62 100 38 100 100';

    public function id() { return 'postcard'; }
    public function name() { return __('Postcard', 'wp-steps'); }
    public function about() { return __('Each photo a tilted postcard with its number as a stamp, the texts beside it, in turn; a dashed trail from card to card.', 'wp-steps'); }
    public function supports() { return array('marker', 'photo_side', 'image_size', 'aside'); }
    public function stack_below() { return 640; }
    public function photo_width() { return 560; }
    public function icon_marker_keeps_photo() { return true; }

    public function step($p, $s) {
        return '<div class="wpst-step__media"><div class="wpst-step__frame">' . $p['icon'] . $p['aside'] . '</div>' . $p['label'] . '</div>'
            . '<div class="wpst-step__body"><div class="wpst-step__head">' . $p['marker'] . $p['title'] . '</div>' . $p['text'] . '</div>'
            . ($p['last'] ? '' : '<svg class="wpst-step__trail" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="' . self::TRAIL . '" vector-effect="non-scaling-stroke"/></svg>');
    }

    public function thumb() {
        return '<svg viewBox="0 0 64 44" aria-hidden="true" focusable="false"><path d="M16 14C16 24 46 18 46 30" fill="none" stroke="currentColor" stroke-width="1.2" stroke-dasharray="2.4 2" opacity=".6"/>'
            . '<g fill="currentColor"><g transform="rotate(-6 16 11)"><rect x="5" y="3" width="22" height="17" rx="1.5" opacity=".35"/><rect x="7" y="5" width="18" height="10" opacity=".7"/></g>'
            . '<g transform="rotate(6 46 30)"><rect x="35" y="22" width="22" height="17" rx="1.5" opacity=".35"/><rect x="37" y="24" width="18" height="10" opacity=".7"/></g>'
            . '<rect x="23" y="1" width="6" height="7" rx=".8"/><rect x="53" y="20" width="6" height="7" rx=".8"/>'
            . '<rect x="36" y="8" width="18" height="2.5" rx="1" opacity=".6"/><rect x="36" y="12.5" width="13" height="2" rx="1" opacity=".35"/>'
            . '<rect x="9" y="28" width="18" height="2.5" rx="1" opacity=".6"/><rect x="14" y="32.5" width="13" height="2" rx="1" opacity=".35"/></g></svg>';
    }
}
