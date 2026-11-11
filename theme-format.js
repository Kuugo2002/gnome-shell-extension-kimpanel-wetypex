import Gio from 'gi://Gio';
import GLib from 'gi://GLib';

// Fcitx Classic UI themes use KeyFile sections and nine-slice images.
export function themeStyles(directory) {
    if (!GLib.path_is_absolute(directory))
        throw new Error('Theme directory must be an absolute path');
    const config = new GLib.KeyFile();
    config.load_from_file(GLib.build_filenamev([directory, 'theme.conf']),
                          GLib.KeyFileFlags.NONE);
    if (!config.has_group('InputPanel'))
        throw new Error('Missing InputPanel section in theme.conf');
    const value = (group, key, fallback) => {
        try {
            return config.get_string(group, key);
        } catch (_) {
            return fallback;
        }
    };
    const number = (group, key, fallback) => {
        const result = Number(value(group, key, fallback));
        return Number.isFinite(result) ? Math.max(0, Math.min(256, result)) : fallback;
    };
    const color = (group, key, fallback) => {
        const result = value(group, key, fallback);
        return /^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(result) ? result : fallback;
    };
    const margin = group => ['Top', 'Right', 'Bottom', 'Left']
        .map(side => number(group, side, 0));
    const padding = group => margin(group).map(n => `${n}px`).join(' ');
    const image = group => {
        const name = value(group, 'Image', '');
        if (!name)
            return '';
        const file = Gio.File.new_for_path(GLib.build_filenamev([directory, name]));
        if (!file.query_exists(null))
            return '';
        return `border-image: url("${file.get_uri()}") ${margin(`${group}/Margin`).join(' ')};`;
    };
    const normal = color('InputPanel', 'NormalColor', '#202124');
    const highlight = color('InputPanel', 'HighlightCandidateColor', normal);
    const label = color('InputPanel', 'CandidateLabelColor', normal);
    const selectedLabel = color('InputPanel', 'HighlightCandidateLabelColor', highlight);
    const selectedBackground = color('InputPanel', 'HighlightBackgroundColor', '#eaf8f1');
    const labelSize = number('InputPanel', 'LabelTextSizeFactor', 100);
    const menuColor = color('Menu', 'NormalColor', normal);
    const menuHighlight = color('Menu', 'HighlightCandidateColor', highlight);
    return `
.kimpanel-popup-boxpointer {
    -arrow-base: 0px; -arrow-rise: 0px; -arrow-border-width: 0px;
    -arrow-background-color: transparent; -arrow-border-color: transparent;
}
.popup-menu-content.kimpanel-popup-content {
    background-color: transparent; border: none; border-radius: 0;
    box-shadow: none; color: ${normal};
    ${image('InputPanel/Background')}
    padding: ${padding('InputPanel/ContentMargin')};
}
.kimpanel-popup-content .kimpanel-label {
    padding: ${padding('InputPanel/TextMargin')};
}
.kimpanel-popup-content .kimpanel-candidate-item {
    background-color: transparent; border-image: none; border: none;
    border-radius: 5px; color: ${normal};
}
.kimpanel-candidate-item .kimpanel-candidate-number {
    color: ${label}; font-size: ${labelSize}%;
}
.kimpanel-popup-content .kimpanel-candidate-item:hover,
.kimpanel-popup-content .kimpanel-candidate-item:active {
    background-color: ${selectedBackground}; color: ${highlight};
    ${image('InputPanel/Highlight')}
}
.kimpanel-candidate-item:active .kimpanel-candidate-number,
.kimpanel-candidate-item:hover .kimpanel-candidate-number {
    color: ${selectedLabel};
}
.kimpanel-popup-content .kimpanel-preedit {
    color: ${color('InputPanel', 'HighlightColor', normal)};
}
.kimpanel-themed-menu .popup-menu-content {
    background-color: transparent; border: none; border-radius: 0;
    box-shadow: none; color: ${menuColor};
    ${image('Menu/Background')}
    padding: ${padding('Menu/ContentMargin')};
}
.kimpanel-themed-menu .popup-menu-item {
    padding: ${padding('Menu/TextMargin')}; color: ${menuColor};
}
.kimpanel-themed-menu .popup-menu-item:active,
.kimpanel-themed-menu .popup-menu-item:selected {
    background-color: ${selectedBackground}; color: ${menuHighlight};
    ${image('Menu/Highlight')}
}`;
}

