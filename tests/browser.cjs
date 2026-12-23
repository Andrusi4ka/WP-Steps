/*
 * Browser checks of the designs (Chrome, through playwright-core): each design on a desktop, a
 * tablet and a phone screen (tests/page.php builds the page, no WordPress needed): no sideways
 * scroll, every step shown, the wide form above the design's fold width and one column below it.
 * Screenshots go to tests/*.png (not in git). node tests/browser.cjs
 */
const {chromium} = require('playwright-core');
const {execFileSync} = require('child_process');
const path = require('path');

const PHP = process.env.PHP_BIN || 'C:/OSPanel/modules/PHP-8.3/php.exe';
const CHROME = process.env.CHROME_BIN || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const WIDTHS = [1280, 820, 390];
// Body padding of tests/page.php on each side.
const PADDING = 24;
const ASIDE = {aside_title:'Side title', aside_text:'Side text of the step.'};
const steps = n => Array.from({length:n}, (_, i) => Object.assign({title:'Step title ' + (i + 1), text:'A short description of the step, long enough to wrap on a phone.', icon:'flag'}, i % 2 ? {} : ASIDE));
const FOLD = {list:0, timeline:600, zigzag:640, wave:720, progress:640, meander:640, route:640, postcard:640};

let failed = 0, passed = 0;
function check(ok, what) {
    if (ok) { passed++; return; }
    failed++;
    console.log('FAIL: ' + what);
}
const near = (a, b) => Math.abs(a - b) < 2;

(async () => {
    const browser = await chromium.launch({executablePath: CHROME});
    const cases = [];
    for (const design of Object.keys(FOLD)) {
        cases.push({design, s:{design, steps:steps(5)}});
    }
    cases.push({design:'timeline', name:'timeline-alternate', s:{design:'timeline', alternate:true, marker:'number', steps:steps(4)}});
    cases.push({design:'list', name:'list-border', s:{design:'list', card_border_top:2, card_border_right:2, card_border_bottom:2, card_border_left:6, card_padding_left:40, card_margin_left:20, card_radius_tl:24, icon_style:'color', steps:steps(3)}});
    cases.push({design:'wave', name:'wave-eight', s:{design:'wave', steps:steps(8)}});
    // Meander (2026-12-01): photos (the first on the right), dots, a solid line, a larger bend; numbered markers, no bend.
    cases.push({design:'meander', name:'meander-photos', s:{design:'meander', photo_side:'right', marker:'dot', line:'solid', line_bend:60, steps:steps(4).map(x => Object.assign({}, x, {media:'image', image:5}))}});
    // At the line (2026-12-01): each photo Gap to the line (10px, phones 4px) from the line's strip.
    cases.push({design:'meander', name:'meander-at-line', s:{design:'meander', photo_align:'line', photo_gap:10, photo_gap_mobile:4, photo:140, steps:steps(4)}, pgap:{1280:10, 820:10, 390:4}});
    // Meander images (2026-12-01): a filled circle (round, cover), no circle (whole, in a square of Photo size), an Aspect ratio box (Contain, square corners).
    cases.push({design:'meander', name:'meander-image-fits', s:{design:'meander', photo:150, steps:[{title:'A', media:'image', image:5}, {title:'B', media:'image', image:5, icon_shape:'none'}, {title:'C', media:'image', image:5, icon_shape:'none', image_size:'ratio', image_ratio:'4/5', image_fit:'contain'}]}, fits:true});
    cases.push({design:'meander', name:'meander-number-straight', s:{design:'meander', marker:'number', line_bend:0, photo_mobile:120, steps:steps(3)}});
    // Route and Postcard (2026-12-23): photos in turn (the first on the right), the step's icon on the line beside its photo; numbered markers, a straight route.
    const photos = n => steps(n).map(x => Object.assign({}, x, {media:'image', image:5}));
    cases.push({design:'route', name:'route-photos', s:{design:'route', photo_side:'right', marker:'icon', line:'dashed', line_bend:60, photo_gap:24, steps:photos(4)}, pgap:{1280:24, 820:24, 390:24}});
    cases.push({design:'route', name:'route-number-straight', s:{design:'route', marker:'number', line_bend:0, steps:photos(3)}});
    cases.push({design:'postcard', name:'postcard-photos', s:{design:'postcard', marker:'icon', steps:photos(4)}});
    cases.push({design:'postcard', name:'postcard-right', s:{design:'postcard', photo_side:'right', marker:'none', line:'solid', steps:photos(3)}});
    // Progress (2026-11-25): numbers, from the left with dots, a bar without markers.
    cases.push({design:'progress', name:'progress-number', s:{design:'progress', marker:'number', show_icons:false, steps:steps(5)}});
    cases.push({design:'progress', name:'progress-left-dot', s:{design:'progress', marker:'dot', progress_align:'left', steps:steps(4)}});
    // Icon markers (2026-11-25) in each design with markers.
    cases.push({design:'progress', name:'progress-icon', s:{design:'progress', marker:'icon', steps:steps(4)}});
    cases.push({design:'timeline', name:'timeline-icon', s:{design:'timeline', marker:'icon', steps:steps(4)}});
    cases.push({design:'zigzag', name:'zigzag-icon', s:{design:'zigzag', marker:'icon', steps:steps(4)}});
    cases.push({design:'progress', name:'progress-bar', s:{design:'progress', marker:'none', line:'solid', line_width:6, progress_align:'left', steps:steps(4)}});
    // Icon position (2026-11-24): every place in every design with cards.
    for (const design of ['list', 'timeline', 'zigzag']) for (const pos of ['left', 'top', 'right', 'bottom']) cases.push({design, name:design + '-icon-' + pos, s:{design, icon_position:pos, steps:steps(3)}, ipos:pos});
    // Per device (2026-11-24): Left on larger screens, Top on phones.
    cases.push({design:'list', name:'list-icon-left-phone-top', s:{design:'list', icon_position:'left', icon_position_mobile:'top', steps:steps(3)}, ipos:{1280:'left', 820:'left', 390:'top'}});
    cases.push({design:'list', name:'list-icon-top-center', s:{design:'list', icon_position:'top', icon_align:'center', steps:steps(3)}, ipos:'top', ialign:'center'});
    cases.push({design:'timeline', name:'timeline-icon-left-bottom', s:{design:'timeline', icon_position:'left', icon_align:'end', steps:steps(3)}, ipos:'left', ialign:'end'});
    // A step's image box (2026-11-25): 16/9 (phones 1), Custom 40px (phones 120px); the image fills it.
    cases.push({design:'list', name:'list-image-box', s:{design:'list', steps:[{title:'A', media:'image', image:5, image_size:'ratio', image_ratio:'16/9', image_ratio_mobile:'1'}, {title:'B', media:'image', image:5, image_size:'custom', image_height:40, image_height_mobile:120}]}, imgbox:{1280:[16 / 9, 40], 820:[16 / 9, 40], 390:[1, 120]}});
    // A step's own Padding / Margin (2026-11-24): inside its card, no sideways scroll.
    cases.push({design:'zigzag', name:'zigzag-step-spacing', s:{design:'zigzag', steps:steps(4).map((x, i) => Object.assign({}, x, i === 1 ? {padding_left:40, padding_right:40, padding_linked:false, margin_top:10, margin_bottom:10, margin_linked:false} : {}))}});
    // Padding / Margin of the whole set (2026-11-24): no sideways scroll, the design folds by the width left.
    cases.push({design:'timeline', name:'timeline-spaced', s:{design:'timeline', use_padding:true, padding_left:40, padding_right:40, padding_linked:false, margin_left:10, margin_left_unit:'%', margin_right:30, margin_linked:false, steps:steps(4)}});
    for (const c of cases) {
        const html = execFileSync(PHP, [path.join(__dirname, 'page.php'), JSON.stringify(c.s)]).toString();
        for (const width of WIDTHS) {
            const page = await browser.newPage({viewport:{width, height:800}});
            const errors = [];
            page.on('pageerror', e => errors.push(e.message));
            await page.setContent(html);
            const name = (c.name || c.design) + '-' + width;
            const r = await page.evaluate(() => {
                const box = el => { const b = el.getBoundingClientRect(); return {left:b.left, top:b.top, right:b.right, bottom:b.bottom, width:b.width, height:b.height}; };
                // The block's content box (its Padding left out, 2026-11-24): what the design folds by.
                const inner = el => { const b = box(el), cs = getComputedStyle(el), l = parseFloat(cs.paddingLeft), r = parseFloat(cs.paddingRight); return Object.assign(b, {left:b.left + l, right:b.right - r, width:b.width - l - r}); };
                const all = sel => [...document.querySelectorAll(sel)].map(box);
                const visible = sel => [...document.querySelectorAll(sel)].map(el => getComputedStyle(el).display !== 'none');
                return {overflow:document.documentElement.scrollWidth - document.documentElement.clientWidth, steps:all('.wpst-step'),
                    cards:all('.wpst-step__card'), orbs:all('.wpst-step__orb'), curves:visible('.wpst-step__curve'), rails:all('.wpst-step__rail'), block:inner(document.querySelector('.wpst'))};
            });
            check(errors.length === 0, name + ': no script errors');
            check(r.overflow <= 0, name + ': no sideways scroll (' + r.overflow + 'px)');
            check(r.steps.every(b => b.width > 0 && b.height > 0 && b.left >= r.block.left - 1 && b.right <= r.block.right + 1), name + ': every step inside the block');
            const folded = r.block.width < FOLD[c.design];
            // Progress (2026-11-25): side by side, the markers on one line and each line reaching the next marker; folded, one column.
            if (c.design === 'progress') {
                const g = await page.evaluate(() => ({steps:[...document.querySelectorAll('.wpst-step')].map(s => { const b = s.getBoundingClientRect(); return [b.left, b.top]; }), marks:[...document.querySelectorAll('.wpst-step__marker')].map(m => { const b = m.getBoundingClientRect(); return [(b.left + b.right) / 2, (b.top + b.bottom) / 2]; }), links:[...document.querySelectorAll('.wpst-step__link')].map(l => { const b = l.getBoundingClientRect(); return [b.left, b.right, b.top, b.bottom]; })}));
                if (folded) check(g.steps.every(x => near(x[0], g.steps[0][0])), name + ': one column');
                else {
                    check(g.steps.every(x => near(x[1], g.steps[0][1])), name + ': in a row');
                    if (g.marks.length) {
                        check(g.marks.every(m => near(m[1], g.marks[0][1])), name + ': markers on one line');
                        check(g.links.every((l, i) => !g.marks[i + 1] || (Math.abs(l[0] - g.marks[i][0]) < 2 && Math.abs(l[1] - g.marks[i + 1][0]) < 2)), name + ': each line from its marker to the next');
                    } else check(g.links.every((l, i) => i === 0 || Math.abs(l[0] - g.links[i - 1][1]) < 1.5), name + ': the bar unbroken');
                }
            }
            // An image box (2026-11-25): its width Size, its height by the ratio or the height of this screen.
            if (c.imgbox) {
                const g = await page.evaluate(() => [...document.querySelectorAll('.wpst-step__icon')].map(i => { const r = i.getBoundingClientRect(), im = i.querySelector('img').getBoundingClientRect(); return [r.width, r.height, im.width, im.height]; }));
                const want = c.imgbox[width];
                check(g.length === 2 && Math.abs(g[0][1] - g[0][0] / want[0]) < 1.5 && Math.abs(g[1][1] - want[1]) < 1.5 && g.every(x => Math.abs(x[2] - x[0]) < 1.5 && Math.abs(x[3] - x[1]) < 1.5), name + ': image boxes ' + JSON.stringify(g.map(x => x.slice(0, 2).map(Math.round))));
            }
            // Icon position (2026-11-24): the icon beside, above or below its texts, as chosen, on every screen.
            if (c.ipos) {
                const ipos = typeof c.ipos === 'object' ? c.ipos[width] : c.ipos;
                const g = await page.evaluate(() => [...document.querySelectorAll('.wpst-step__card')].map(card => { const i = card.querySelector('.wpst-step__icon').getBoundingClientRect(), b = card.querySelector('.wpst-step__body').getBoundingClientRect(); return {il:i.left, ir:i.right, it:i.top, ib:i.bottom, bl:b.left, br:b.right, bt:b.top, bb:b.bottom}; }));
                if (c.ialign === 'center') { const m = await page.evaluate(() => [...document.querySelectorAll('.wpst-step__card')].map(card => { const i = card.querySelector('.wpst-step__icon').getBoundingClientRect(), k = card.getBoundingClientRect(); return Math.abs((i.left + i.right) / 2 - (k.left + k.right) / 2); })); check(m.every(d => d < 2), name + ': icon centred in its card'); }
                if (c.ialign === 'end') check(g.every(x => Math.abs(x.ib - x.bb) < 2), name + ': icon at the bottom of its texts');
                check(g.length > 0 && g.every(x => ipos === 'left' ? x.ir <= x.bl + 1 : ipos === 'right' ? x.il >= x.br - 1 : ipos === 'top' ? x.ib <= x.bt + 1 : x.it >= x.bb - 1), name + ': icon ' + ipos + ' of its texts');
            }
            if (c.design === 'zigzag') {
                const lefts = r.cards.map(b => Math.round(b.left));
                check(folded ? lefts.every(l => near(l, lefts[0])) : !near(lefts[0], lefts[1]), name + ': cards ' + (folded ? 'in one column' : 'from side to side'));
                check(r.curves.every(v => v === !folded), name + ': curves ' + (folded ? 'hidden' : 'shown'));
            }
            if (c.design === 'timeline') {
                const lefts = r.rails.map(b => Math.round(b.left));
                check(lefts.every(l => near(l, lefts[0])), name + ': one line down');
                check(folded ? lefts[0] - r.block.left < 80 : lefts[0] - r.block.left > 100, name + ': the line ' + (folded ? 'on the left' : 'after the side texts'));
                if (c.s.alternate && !folded) check(!near(r.cards[0].left, r.cards[1].left), name + ': cards from side to side');
            }
            if (c.design === 'wave') {
                check(folded ? r.orbs.every(b => near(b.left, r.orbs[0].left)) : r.orbs.every(b => near(b.top, r.orbs[0].top)), name + ': circles ' + (folded ? 'down the side' : 'on one line'));
                if (!folded) check(r.orbs.every((b, i) => i === 0 || b.left >= r.orbs[i - 1].right - 1), name + ': circles do not overlap');
            }
            // Meander (2026-12-01): one line down the middle, photo and texts on its two sides in turn, each curve from its marker
            // to the next; folded, the line on the left and the photo above the texts.
            if (c.design === 'meander') {
                const g = await page.evaluate(() => [...document.querySelectorAll('.wpst-step')].map(s => {
                    const b = el => { const x = el && el.getBoundingClientRect(); return x ? [x.left, x.top, x.right, x.bottom] : null; };
                    const curve = s.querySelector('.wpst-step__curve');
                    return {media:b(s.querySelector('.wpst-step__media .wpst-step__icon')), body:b(s.querySelector('.wpst-step__body')), rail:b(s.querySelector('.wpst-step__rail')),
                        mark:b(s.querySelector('.wpst-step__marker')), curve:curve && getComputedStyle(curve).display !== 'none' ? b(curve) : null};
                }));
                const right = c.s.photo_side === 'right';
                check(g.every(x => near(x.rail[0], g[0].rail[0])), name + ': one line down');
                check(g.every(x => x.media && x.media[2] - x.media[0] > 20), name + ': every step has its circle');
                if (folded) {
                    check(g[0].rail[0] - r.block.left < 80, name + ': the line on the left');
                    check(g.every(x => x.media[3] <= x.body[1] + 1 && near(x.media[0], g[0].media[0])), name + ': the photo above the texts, one column');
                    check(g.every(x => !x.curve), name + ': no curves');
                } else {
                    check(Math.abs((g[0].rail[0] + g[0].rail[2]) / 2 - (r.block.left + r.block.right) / 2) < 2, name + ': the line in the middle');
                    check(g.every((x, i) => (i % 2 === 0) !== right ? x.media[2] <= x.rail[0] + 1 && x.body[0] >= x.rail[2] - 1 : x.media[0] >= x.rail[2] - 1 && x.body[2] <= x.rail[0] + 1), name + ': photo and texts on the two sides in turn');
                    if (c.pgap) check(g.every((x, i) => Math.abs((i % 2 === 0) !== right ? x.rail[0] - x.media[2] - c.pgap[width] : x.media[0] - x.rail[2] - c.pgap[width]) < 1.5), name + ': each photo ' + c.pgap[width] + 'px from the line');
                    check(g.every((x, i) => i === g.length - 1 ? !x.curve : x.curve && Math.abs(x.curve[1] - (x.mark[1] + x.mark[3]) / 2) < 2 && Math.abs(x.curve[3] - (g[i + 1].mark[1] + g[i + 1].mark[3]) / 2) < 2), name + ': each curve from its marker to the next');
                }
            }
            // Route (2026-12-23): as Meander, one route down the middle, photo and texts on its two sides in turn, each curve from its
            // marker to the next, the boat after the last; with images the photo fills its half (4/3) and Marker Icon keeps it.
            if (c.design === 'route') {
                const g = await page.evaluate(() => [...document.querySelectorAll('.wpst-step')].map(s => {
                    const b = el => { const x = el && el.getBoundingClientRect(); return x ? [x.left, x.top, x.right, x.bottom] : null; };
                    const curve = s.querySelector('.wpst-step__curve');
                    return {media:b(s.querySelector('.wpst-step__media .wpst-step__icon')), half:b(s.querySelector('.wpst-step__media')), body:b(s.querySelector('.wpst-step__body')), rail:b(s.querySelector('.wpst-step__rail')),
                        mark:b(s.querySelector('.wpst-step__marker')), img:!!s.querySelector('.wpst-step__media img'), glyph:!!s.querySelector('.wpst-step__marker .wpst-step__glyph svg'),
                        boat:!!s.querySelector('.wpst-step__boat'), curve:curve && getComputedStyle(curve).display !== 'none' ? b(curve) : null};
                }));
                const right = c.s.photo_side === 'right';
                check(g.every(x => near(x.rail[0], g[0].rail[0])), name + ': one route down');
                const withImg = c.s.steps[0].media === 'image';
                check(g.every(x => x.media && x.img === withImg), name + ': every step has its ' + (withImg ? 'photo' : 'icon'));
                if (c.s.marker === 'icon') check(g.every(x => x.glyph), name + ': the step\'s icon on the line, its photo kept');
                check(g.every((x, i) => x.boat === (i === g.length - 1)), name + ': the boat after the last marker only');
                if (folded) {
                    check(g[0].rail[0] - r.block.left < 90, name + ': the route on the left');
                    check(g.every(x => x.media[3] <= x.body[1] + 1 && near(x.media[0], g[0].media[0])), name + ': the photo above the texts, one column');
                    check(g.every(x => !x.curve), name + ': no curves');
                } else {
                    check(Math.abs((g[0].rail[0] + g[0].rail[2]) / 2 - (r.block.left + r.block.right) / 2) < 2, name + ': the route in the middle');
                    check(g.every((x, i) => (i % 2 === 0) !== right ? x.media[2] <= x.rail[0] + 1 && x.body[0] >= x.rail[2] - 1 : x.media[0] >= x.rail[2] - 1 && x.body[2] <= x.rail[0] + 1), name + ': photo and texts on the two sides in turn');
                    if (withImg) check(g.every(x => Math.abs((x.media[2] - x.media[0]) / (x.media[3] - x.media[1]) - 4 / 3) < .02), name + ': photos 4/3');
                    if (c.pgap) check(g.every((x, i) => Math.abs((i % 2 === 0) !== right ? x.rail[0] - x.media[2] - c.pgap[width] : x.media[0] - x.rail[2] - c.pgap[width]) < 1.5), name + ': each photo the whole half, ' + c.pgap[width] + 'px from the route');
                    check(g.every((x, i) => i === g.length - 1 ? !x.curve : x.curve && Math.abs(x.curve[1] - (x.mark[1] + x.mark[3]) / 2) < 2 && Math.abs(x.curve[3] - (g[i + 1].mark[1] + g[i + 1].mark[3]) / 2) < 2), name + ': each curve from its marker to the next');
                }
            }
            // Postcard (2026-12-23): the cards and texts in turn, a stamp with the number on each card, a trail from each card to
            // the next (none after the last); folded, one column, the card above its texts, no trail.
            if (c.design === 'postcard') {
                const g = await page.evaluate(() => [...document.querySelectorAll('.wpst-step')].map(s => {
                    const b = el => { const x = el && el.getBoundingClientRect(); return x ? [x.left, x.top, x.right, x.bottom] : null; };
                    const trail = s.querySelector('.wpst-step__trail');
                    return {card:b(s.querySelector('.wpst-step__frame')), body:b(s.querySelector('.wpst-step__body')), stamp:b(s.querySelector('.wpst-step__media > .wpst-step__label')),
                        img:!!s.querySelector('.wpst-step__frame img'), glyph:!!s.querySelector('.wpst-step__head .wpst-step__glyph svg'), trail:trail && getComputedStyle(trail).display !== 'none' ? b(trail) : null};
                }));
                const right = c.s.photo_side === 'right';
                const withImg = c.s.steps[0].media === 'image';
                check(g.every(x => x.card && x.img === withImg && x.stamp), name + ': every step a card with its ' + (withImg ? 'photo' : 'icon') + ' and stamp');
                if (c.s.marker === 'icon') check(g.every(x => x.glyph), name + ': the step\'s icon beside its title, its photo kept');
                check(g.every(x => x.stamp[2] > x.card[0] && x.stamp[0] < x.card[2] && x.stamp[3] > x.card[1] && x.stamp[1] < x.card[3]), name + ': the stamp over its card');
                if (folded) {
                    check(g.every(x => x.card[3] <= x.body[1] + 1), name + ': the card above the texts');
                    check(g.every(x => !x.trail), name + ': no trail');
                } else {
                    const mid = (r.block.left + r.block.right) / 2;
                    check(g.every((x, i) => (i % 2 === 0) !== right ? (x.card[0] + x.card[2]) / 2 < mid && x.body[0] >= mid - 1 : (x.card[0] + x.card[2]) / 2 > mid && x.body[2] <= mid + 1), name + ': card and texts on the two sides in turn');
                    check(g.every((x, i) => i === g.length - 1 ? !x.trail : x.trail && Math.abs(x.trail[1] - (x.card[1] + x.card[3]) / 2) < 30 && x.trail[3] > g[i + 1].card[1]), name + ': a trail from each card to the next');
                }
            }
            if (c.fits) {
                const g = await page.evaluate(() => [...document.querySelectorAll('.wpst-step__icon')].map(i => { const b = i.getBoundingClientRect(), cs = getComputedStyle(i), im = getComputedStyle(i.querySelector('img')); return [b.width, b.height, cs.borderTopLeftRadius, im.objectFit]; }));
                const p = width > 1024 ? 150 : width > 767 ? 150 : 150;
                check(near(g[0][0], p) && near(g[0][1], p) && g[0][2] === '50%' && g[0][3] === 'cover', name + ': a filled circle, the photo covering it ' + JSON.stringify(g[0]));
                check(near(g[1][0], p) && near(g[1][1], p) && g[1][2] === '0px' && g[1][3] === 'contain', name + ': no circle, the image whole in its square ' + JSON.stringify(g[1]));
                check(near(g[2][0], p) && near(g[2][1], p * 5 / 4) && g[2][2] === '0px' && g[2][3] === 'contain', name + ': an Aspect ratio box, square corners ' + JSON.stringify(g[2]));
            }
            if (c.design === 'list') {
                check(r.cards.every((b, i) => i === 0 || b.top > r.cards[i - 1].bottom), name + ': cards one under another');
            }
            await page.screenshot({path:path.join(__dirname, name + '.png'), fullPage:true});
            await page.close();
        }
    }
    await browser.close();
    console.log(passed + ' passed, ' + failed + ' failed');
    process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
