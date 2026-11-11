import Adw from 'gi://Adw';
import Gio from 'gi://Gio';
import GObject from 'gi://GObject';
import Gtk from 'gi://Gtk';

import {ExtensionPreferences, gettext as _} from 'resource:///org/gnome/Shell/Extensions/js/extensions/prefs.js';

const SETTINGS_SCHEMA = 'org.gnome.shell.extensions.kimpanel';

class KimpanelPrefsWidget extends Adw.PreferencesPage {
    static {
        GObject.registerClass(this);
    }

    constructor(settings) {
        super();
        this._settings = settings;

        const miscGroup = new Adw.PreferencesGroup();
        this.add(miscGroup);

        const themes = ['system', 'light', 'dark', 'native', 'custom'];
        const themeRow = new Adw.ComboRow({
            title: _('Theme'),
            model: Gtk.StringList.new([
                _('WeTypeX · Follow System'), _('WeTypeX · Light'),
                _('WeTypeX · Dark'), _('GNOME Theme'), _('Custom Fcitx Theme'),
            ]),
            selected: themes.indexOf(settings.get_string('theme')),
        });
        miscGroup.add(themeRow);
        const directoryRow = new Adw.EntryRow({
            title: _('Theme directory (containing theme.conf)'),
            show_apply_button: true,
            text: settings.get_string('theme-directory'),
            visible: settings.get_string('theme') === 'custom',
        });
        directoryRow.connect('apply', () => {
            settings.set_string('theme-directory', directoryRow.text.trim());
        });
        miscGroup.add(directoryRow);
        themeRow.connect('notify::selected', () => {
            settings.set_string('theme', themes[themeRow.selected]);
            directoryRow.visible = themes[themeRow.selected] === 'custom';
        });

        let toggle = new Gtk.Switch({
            action_name: 'kimpanel.vertical-list',
            valign: Gtk.Align.CENTER,
        });
        let row = new Adw.ActionRow({
            title: _('Vertical List'),
            activatable_widget: toggle,
        });
        this._settings.bind('vertical', toggle, 'active', Gio.SettingsBindFlags.DEFAULT);
        row.add_suffix(toggle);
        miscGroup.add(row);

        let button = new Gtk.FontButton();
        button.set_valign(Gtk.Align.CENTER);
        row = new Adw.ActionRow({
            title: _('Font'),
            activatable_widget: button,
        });
        this._settings.bind('font', button, 'font', Gio.SettingsBindFlags.DEFAULT);
        row.add_suffix(button);
        miscGroup.add(row);
    }
}


export default class KimpanelExtensionPreferences extends ExtensionPreferences {
    fillPreferencesWindow(window) {
        window.add(new KimpanelPrefsWidget(this.getSettings()));
    }
}
