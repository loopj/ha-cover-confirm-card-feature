# Home Assistant Cover Open/Close with Confirmation Card Feature

A custom [card feature](https://developers.home-assistant.io/docs/frontend/custom-ui/custom-card-feature/) for Home Assistant that adds open/stop/close buttons for `cover` entities, with an optional confirmation dialog before each action.

Intended for use with cover entities such as garage doors, that should really require confirmation before opening or closing.

## Install

### HACS (recommended)

1. Open **HACS** in Home Assistant.
2. Open the **⋮** menu → **Custom repositories**.
3. Add `https://github.com/loopj/ha-cover-confirm-card-feature` with category **Dashboard**.
4. Find **Cover Confirm Card Feature** in HACS, install it, and reload when prompted.

Or use this one-click link:

[![Open your Home Assistant instance and open a repository inside the Home Assistant Community Store.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=loopj&repository=ha-cover-confirm-card-feature&category=plugin)

### Manual Installation

1. Copy `cover-confirm-card-feature.js` to `config/www/` in your Home Assistant config.
2. Add it as a dashboard resource (Settings → Dashboards → ⋮ → Resources):
   - URL: `/local/cover-confirm-card-feature.js`
   - Type: JavaScript module
3. Refresh your browser (hard reload to clear the cache).

## Usage

Add it as a feature on a Tile card with a `cover` entity through the ui, or using yaml:

```yaml
type: tile
entity: cover.garage_door
features:
  - type: custom:cover-confirm-card-feature
    confirm_open: true
    confirm_close: true
    confirm_stop: false
```

## Options

| Option          | Default            | Description                                  |
| --------------- | ------------------ | -------------------------------------------- |
| `confirm_open`  | `true`             | Show a confirmation dialog before opening.   |
| `confirm_close` | `true`             | Show a confirmation dialog before closing.   |
| `confirm_stop`  | `false`            | Show a confirmation dialog before stopping.  |
| `open_text`     | `"Open the cover?"`  | Confirmation text for the open action.     |
| `close_text`    | `"Close the cover?"` | Confirmation text for the close action.    |
| `stop_text`     | `"Stop the cover?"`  | Confirmation text for the stop action.     |

Buttons are only shown for the actions the cover actually supports.
