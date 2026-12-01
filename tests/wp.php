<?php
/**
 * Checks on a real WordPress (2026-12-01, the audit: the other PHP checks run on stubs, whose wp_kses is a model of the real
 * one): what the texts keep through WordPress's own wp_kses, saving (nonce, capability, size), the preview's and the WPBakery
 * list's refusals, the shortcode (published sets only), and the query uninstall.php deletes with. Runs in the site this plugin
 * is in (or WP_LOAD=path/to/wp-load.php); without one (CI) it is skipped. Everything it makes (a set, two users) it deletes.
 * php tests/wp.php
 */
$load = getenv('WP_LOAD') ?: dirname(__DIR__, 4) . '/wp-load.php';
if (!is_file($load)) { echo "WordPress checks skipped: no wp-load.php ($load)\n"; exit(0); }
$_SERVER['HTTP_HOST'] = $_SERVER['HTTP_HOST'] ?? 'localhost';
require $load;
require_once ABSPATH . 'wp-admin/includes/user.php';
if (!class_exists('WP_Steps_Admin')) { require dirname(__DIR__) . '/wp-steps.php'; do_action('init'); }

$passed = 0;
$failed = 0;
function check($ok, $what) {
    global $passed, $failed;
    if ($ok) { $passed++; return; }
    $failed++;
    echo "FAIL: $what\n";
}

// wp_die (a refused nonce, a 403, wp_send_json) throws instead of ending the run.
class WPST_Died extends Exception {}
$thrower = function () { return function ($message = '', $title = '', $args = array()) { throw new WPST_Died(is_string($message) ? $message : (string) wp_json_encode($message)); }; };
add_filter('wp_die_handler', $thrower);
add_filter('wp_die_ajax_handler', $thrower);
add_filter('wp_doing_ajax', '__return_true');
// Does it die (and with what)? Its output is kept out of the report.
function dies($fn) {
    ob_start();
    try { $fn(); } catch (WPST_Died $e) { ob_end_clean(); return $e->getMessage() === '' ? 'died' : $e->getMessage(); }
    ob_end_clean();
    return false;
}

$made = array('posts' => array(), 'users' => array());
try {
    $admin = wp_insert_user(array('user_login' => 'wpst_test_admin_' . wp_generate_password(6, false), 'user_pass' => wp_generate_password(), 'role' => 'administrator'));
    $reader = wp_insert_user(array('user_login' => 'wpst_test_reader_' . wp_generate_password(6, false), 'user_pass' => wp_generate_password(), 'role' => 'subscriber'));
    $made['users'] = array($admin, $reader);

    // Texts through WordPress's own wp_kses: no script, no handler, no javascript: link, only the allowed styles.
    $xss = WP_Steps_Settings::step(array(
        'title' => '<img src=x onerror="alert(1)">Hi<script>alert(2)</script> <a href="javascript:alert(3)">x</a>',
        'text' => '<p onclick="alert(4)" style="text-align:center;position:fixed;top:0">A <span style="color:#f00;background:url(javascript:alert(5))">b</span></p><iframe src="https://evil.test"></iframe><a href="https://ok.test" target="_blank">ok</a>',
        'aside_text' => '<svg onload="alert(6)"><p>c</p>',
        'link' => 'javascript:alert(7)',
    ));
    $all = $xss['title'] . $xss['text'] . $xss['aside_text'];
    check(stripos($all, '<script') === false && stripos($all, 'onerror') === false && stripos($all, 'onclick') === false && stripos($all, 'onload') === false && stripos($all, '<img') === false && stripos($all, '<iframe') === false && stripos($all, '<svg') === false, 'real wp_kses: no scripts, handlers, images, frames, svg');
    check(stripos($all, 'javascript') === false && $xss['link'] === '', 'real wp_kses: no javascript: anywhere, the step link dropped');
    check(strpos($xss['text'], 'text-align: center') !== false && stripos($xss['text'], 'position') === false && strpos($xss['text'], 'color:#f00') !== false && stripos($xss['text'], 'background') === false, 'real wp_kses: only the allowed styles (alignment, color)');
    check(strpos($xss['text'], 'href="https://ok.test" target="_blank" rel="noopener"') !== false, 'a link in a new tab gets noopener');
    check(WP_Steps_Settings::step(array('link' => 'data:text/html;base64,PHNjcmlwdD4='))['link'] === '' && WP_Steps_Settings::step(array('link' => 'example.com/a b'))['link'] === 'https://example.com/a%20b', 'links: data: dropped, a bare domain gets https');
    $s = WP_Steps_Settings::sanitize(array('css_id' => '"><script>', 'css_class' => 'ok "><script>alert(1)</script>', 'label_word' => '<b>Step</b>'));
    check($s['css_id'] === '' && strpos($s['css_class'], '<') === false && strpos($s['css_class'], '"') === false && $s['label_word'] === 'Step', 'id, classes and the number\'s word cleaned');

    // Saving: only with the editor's nonce, by someone who may edit it, within the size; what is saved is sanitized.
    wp_set_current_user($admin);
    $post = wp_insert_post(array('post_type' => WP_Steps_Settings::POST_TYPE, 'post_status' => 'publish', 'post_title' => 'WP Steps test'));
    $made['posts'][] = $post;
    $meta = function () use ($post) { return get_post_meta($post, WP_Steps_Settings::META, true); };
    $send = function ($data, $nonce) use ($post) {
        $_POST = array('wpst_data' => wp_slash(wp_json_encode($data)));
        if ($nonce) { $_POST['wpst_nonce'] = $nonce; }
        WP_Steps_Admin::save($post);
        $_POST = array();
    };
    $data = array('design' => 'zigzag', 'steps' => array(array('title' => 'One<script>x</script>')));
    $send($data, '');
    check($meta() === '', 'save: nothing without the nonce');
    $send($data, 'wrong');
    check($meta() === '', 'save: nothing with a wrong nonce');
    wp_set_current_user($reader);
    $send($data, wp_create_nonce('wpst_save'));
    check($meta() === '', 'save: nothing from someone who may not edit it');
    wp_set_current_user($admin);
    $_POST = array('wpst_nonce' => wp_create_nonce('wpst_save'), 'wpst_data' => str_repeat('x', WP_Steps_Admin::MAX_DATA + 1));
    WP_Steps_Admin::save($post);
    $_POST = array();
    check($meta() === '', 'save: nothing over the size limit');
    $send($data, wp_create_nonce('wpst_save'));
    $saved = $meta();
    check(is_array($saved) && $saved['design'] === 'zigzag' && $saved['steps'][0]['title'] === 'Onex', 'save: with the nonce, sanitized (the script tag gone, its words kept as text)');

    // The preview refuses a missing nonce, someone who may not edit the set, and no settings.
    $preview = function ($post_data) { $_POST = $post_data; $_REQUEST = $post_data; return dies(array('WP_Steps_Admin', 'preview')); };
    check($preview(array('post_id' => $post, 'settings' => '{}')) !== false, 'preview: refused without the nonce');
    wp_set_current_user($reader);
    check($preview(array('post_id' => $post, 'settings' => '{}', 'nonce' => wp_create_nonce(WP_Steps_Admin::PREVIEW_ACTION))) === 'Forbidden', 'preview: refused to someone who may not edit it');
    wp_set_current_user($admin);
    check($preview(array('post_id' => $post, 'nonce' => wp_create_nonce(WP_Steps_Admin::PREVIEW_ACTION))) === 'Invalid', 'preview: refused without settings');
    check($preview(array('post_id' => 999999999, 'settings' => '{}', 'nonce' => wp_create_nonce(WP_Steps_Admin::PREVIEW_ACTION))) === 'Forbidden', 'preview: refused for a post that is no set');
    $_POST = $_REQUEST = array();
    $page = WP_Steps_Admin::preview_page($saved);
    check(strpos($page, '<script') === false && strpos($page, 'wpst--zigzag') !== false && strpos($page, 'designs/zigzag.css') !== false, 'preview page: the steps and their styles, no script');

    // The WPBakery list: its nonce and the WPBakery right.
    $list = function () { return dies(array('WP_Steps_WPBakery', 'ajax_list')); };
    $_REQUEST = array('_wpnonce' => 'wrong');
    check($list() !== false, 'WPBakery list: refused with a wrong nonce');
    wp_set_current_user($reader);
    $_REQUEST = array('_wpnonce' => wp_create_nonce(WP_Steps_WPBakery::LIST_ACTION));
    ob_start();
    try { WP_Steps_WPBakery::ajax_list(); $out = ob_get_clean(); } catch (WPST_Died $e) { $out = ob_get_clean(); }
    check(strpos($out, '"success":false') !== false && strpos($out, 'WP Steps test') === false, 'WPBakery list: refused to someone without the right');
    wp_set_current_user($admin);
    $_REQUEST = array('_wpnonce' => wp_create_nonce(WP_Steps_WPBakery::LIST_ACTION));
    ob_start();
    try { WP_Steps_WPBakery::ajax_list(); $out = ob_get_clean(); } catch (WPST_Died $e) { $out = ob_get_clean(); }
    check(strpos($out, '"success":true') !== false && strpos($out, '(#' . $post . ')') !== false, 'WPBakery list: the published sets for those with the right');
    $_REQUEST = array();

    // The shortcode: published sets only.
    check(strpos(do_shortcode('[wp_steps id="' . $post . '"]'), 'wpst--zigzag') !== false, 'shortcode: a published set');
    wp_update_post(array('ID' => $post, 'post_status' => 'draft'));
    check(do_shortcode('[wp_steps id="' . $post . '"]') === '', 'shortcode: nothing for a draft');
    check(do_shortcode('[wp_steps id="' . get_option('page_on_front', 1) . '"]') === '' && do_shortcode('[wp_steps]') === '', 'shortcode: nothing for a post that is no set, nor without an id');

    // Meander's photos (2026-12-01): the large file and a sizes as wide as the largest size they are shown at (here a step's 400px).
    $img = get_posts(array('post_type' => 'attachment', 'post_mime_type' => 'image', 'posts_per_page' => 1, 'fields' => 'ids', 'post_status' => 'inherit'));
    if ($img) {
        $html = WP_Steps_Render::markup(WP_Steps_Settings::sanitize(array('design' => 'meander', 'steps' => array(array('title' => 'A', 'media' => 'image', 'image' => $img[0], 'icon_size_mobile' => 400)))));
        $list = WP_Steps_Render::markup(WP_Steps_Settings::sanitize(array('design' => 'list', 'steps' => array(array('title' => 'A', 'media' => 'image', 'image' => $img[0])))));
        // (WordPress 6.7+ starts a lazy image's sizes with "auto, ".)
        check(strpos($html, '(max-width: 400px) 100vw, 400px"') !== false && strpos($html, 'src="' . wp_get_attachment_image_url($img[0], 'large') . '"') !== false
            && strpos($list, 'src="' . wp_get_attachment_image_url($img[0], 'medium') . '"') !== false && strpos($list, '(max-width: 400px)') === false, 'Meander: the large file and sizes as large as shown; other designs the medium one');
    }

    // uninstall.php's query reaches the Trash too ('any' would not).
    wp_trash_post($post);
    $ids = get_posts(array('post_type' => WP_Steps_Settings::POST_TYPE, 'post_status' => array_keys(get_post_stati()), 'posts_per_page' => -1, 'fields' => 'ids'));
    check(in_array($post, $ids, true) && strpos(file_get_contents(dirname(__DIR__) . '/uninstall.php'), "'post_status' => array_keys(get_post_stati())") !== false, 'uninstall: its query finds a set in the Trash');
} finally {
    foreach ($made['posts'] as $id) { wp_delete_post($id, true); }
    foreach ($made['users'] as $id) { if ($id && !is_wp_error($id)) { wp_delete_user($id); } }
    $_POST = $_REQUEST = array();
}

echo "WordPress checks: $passed passed, $failed failed\n";
exit($failed ? 1 : 0);
