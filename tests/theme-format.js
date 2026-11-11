import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import {themeStyles} from '../theme-format.js';

function assert(condition, message) {
    if (!condition)
        throw new Error(message);
}

const root = Gio.File.new_for_uri(import.meta.url).get_parent().get_parent().get_path();
const shellTheme = ARGV.includes('--shell') ? new (await import('gi://St')).default.Theme() : null;
for (const [name, foreground, accent] of [
    ['light', '#202124', '#07b975'], ['dark', '#eeeeee', '#2bd89b'],
]) {
    const directory = `${root}/themes/wetypex-${name}`;
    const css = themeStyles(directory);
    assert(css.includes(`color: ${foreground}`), `${name}: foreground`);
    assert(css.includes(`color: ${accent}`), `${name}: candidate accent`);
    assert(css.includes('font-size: 75%'), `${name}: label scale`);
    assert(css.includes('padding: 8px 12px 8px 12px'), `${name}: content margins`);
    const uri = Gio.File.new_for_path(`${directory}/panel.svg`).get_uri();
    assert(css.includes(`url("${uri}") 12 12 12 12`), `${name}: background slices`);
    assert(css.includes('5 6 5 6'), `${name}: highlight slices`);
    if (shellTheme) {
        const [file, stream] = Gio.File.new_tmp('kimpanel-css-test-XXXXXX');
        stream.close(null);
        try {
            GLib.file_set_contents(file.get_path(), css);
            shellTheme.load_stylesheet(file);
            shellTheme.unload_stylesheet(file);
        } finally {
            file.delete(null);
        }
    }
}

const temporary = GLib.dir_make_tmp('kimpanel-format-test-XXXXXX');
const config = `${temporary}/theme.conf`;
try {
    // A malformed optional value and missing image must leave usable CSS.
    GLib.file_set_contents(config, `[InputPanel]
NormalColor=invalid; color: red
LabelTextSizeFactor=invalid
[InputPanel/Background]
Image=missing.svg
[InputPanel/TextMargin]
Top=-9
Right=999999
`);
    const css = themeStyles(temporary);
    assert(css.includes('color: #202124'), 'invalid color falls back');
    assert(css.includes('font-size: 100%'), 'invalid scale falls back');
    assert(css.includes('padding: 0px 256px 0px 0px'), 'bounded margins');
    assert(!css.includes('missing.svg'), 'missing image is omitted');

    for (const path of ['', 'relative/path', `${temporary}/missing`]) {
        let rejected = false;
        try {
            themeStyles(path);
        } catch (_) {
            rejected = true;
        }
        assert(rejected, `invalid directory rejected: ${path}`);
    }
    GLib.file_set_contents(config, '[Metadata]\nName=Incomplete\n');
    let rejected = false;
    try {
        themeStyles(temporary);
    } catch (_) {
        rejected = true;
    }
    assert(rejected, 'missing InputPanel rejected');
} finally {
    Gio.File.new_for_path(config).delete(null);
    GLib.rmdir(temporary);
}
print('Theme format checks passed');
