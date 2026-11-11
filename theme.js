import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import St from 'gi://St';

import {themeStyles} from './theme-format.js';

export class PanelTheme {
    constructor(settings, path) {
        this._settings = settings;
        this._path = path;
        this._interface = new Gio.Settings({schema_id: 'org.gnome.desktop.interface'});
        this._directory = GLib.dir_make_tmp('kimpanel-theme-XXXXXX');
        this._file = Gio.File.new_for_path(`${this._directory}/theme.css`);
        this._signals = ['theme', 'theme-directory'].map(key =>
            settings.connect(`changed::${key}`, () => this.reload()));
        this._colorSignal = this._interface.connect('changed::color-scheme', () => this.reload());
        this.reload();
    }

    reload() {
        const theme = St.ThemeContext.get_for_stage(global.stage).get_theme();
        if (this._loadedTheme) {
            this._loadedTheme.unload_stylesheet(this._file);
            this._loadedTheme = null;
        }
        const mode = this._settings.get_string('theme');
        if (mode === 'native')
            return;
        const dark = mode === 'dark' || (mode === 'system' &&
            this._interface.get_string('color-scheme') === 'prefer-dark');
        const directory = mode === 'custom' ? this._settings.get_string('theme-directory') :
            `${this._path}/themes/wetypex-${dark ? 'dark' : 'light'}`;
        try {
            const css = themeStyles(directory);
            GLib.file_set_contents(this._file.get_path(), css);
            theme.load_stylesheet(this._file);
            this._loadedTheme = theme;
        } catch (error) {
            console.error(`Kimpanel: unable to load theme from ${directory}: ${error.message}`);
        }
    }

    destroy() {
        for (const signal of this._signals)
            this._settings.disconnect(signal);
        this._interface.disconnect(this._colorSignal);
        this._loadedTheme?.unload_stylesheet(this._file);
        if (this._file.query_exists(null))
            this._file.delete(null);
        GLib.rmdir(this._directory);
    }
}
