import {
  LitElement,
  css,
  html,
} from "https://unpkg.com/lit-element@2.0.1/lit-element.js?module";

const COVER_DOMAIN = "cover";

// Bitmask of cover supported_features (from HA core)
const SUPPORT_OPEN = 1;
const SUPPORT_CLOSE = 2;
const SUPPORT_STOP = 8;

const supportsCoverConfirmFeature = (hass, context) =>
  context.entity_id?.split(".")[0] === COVER_DOMAIN;

class CoverConfirmCardFeature extends LitElement {
  static get properties() {
    return {
      hass: undefined,
      config: undefined,
      context: undefined,
    };
  }

  static getStubConfig() {
    return {
      type: "custom:cover-confirm-card-feature",
      confirm_open: true,
      confirm_close: true,
      confirm_stop: false,
    };
  }

  setConfig(config) {
    if (!config) throw new Error("Invalid configuration");
    this.config = config;
  }

  get _stateObj() {
    if (!this.hass || !this.context?.entity_id) return undefined;
    return this.hass.states[this.context.entity_id];
  }

  // Fire HA's native action handler with confirmation dialog
  _run(service, confirmEnabled, text) {
    const stateObj = this._stateObj;
    if (!stateObj) return;

    const actionConfig = {
      action: "perform-action",
      perform_action: `${COVER_DOMAIN}.${service}`,
      target: { entity_id: stateObj.entity_id },
    };

    if (confirmEnabled) {
      actionConfig.confirmation = { text };
    }

    const ev = new CustomEvent("hass-action", {
      bubbles: true,
      composed: true,
      detail: {
        config: { tap_action: actionConfig },
        action: "tap",
      },
    });
    this.dispatchEvent(ev);
  }

  _onOpenTap(ev) {
    ev.stopPropagation();
    this._run(
      "open_cover",
      this.config.confirm_open !== false,
      this.config.open_text || "Open the cover?",
    );
  }

  _onStopTap(ev) {
    ev.stopPropagation();
    this._run(
      "stop_cover",
      this.config.confirm_stop === true,
      this.config.stop_text || "Stop the cover?",
    );
  }

  _onCloseTap(ev) {
    ev.stopPropagation();
    this._run(
      "close_cover",
      this.config.confirm_close !== false,
      this.config.close_text || "Close the cover?",
    );
  }

  render() {
    if (
      !this.config ||
      !this.hass ||
      !this.context ||
      !this._stateObj ||
      !supportsCoverConfirmFeature(this.hass, this.context)
    ) {
      return null;
    }

    const supported = this._stateObj.attributes.supported_features || 0;
    const isOpen = this._stateObj.state === "open";
    const isClosed = this._stateObj.state === "closed";
    const moving =
      this._stateObj.state === "opening" || this._stateObj.state === "closing";

    return html`
      <ha-control-button-group>
        ${supported & SUPPORT_OPEN
          ? html`
              <ha-control-button
                label=${this.hass.localize("ui.card.cover.open_cover")}
                @click=${this._onOpenTap}
                .disabled=${isOpen && !moving}
              >
                <ha-icon icon="mdi:arrow-up"></ha-icon>
              </ha-control-button>
            `
          : ""}
        ${supported & SUPPORT_STOP
          ? html`
              <ha-control-button
                label=${this.hass.localize("ui.card.cover.stop_cover")}
                @click=${this._onStopTap}
              >
                <ha-icon icon="mdi:stop"></ha-icon>
              </ha-control-button>
            `
          : ""}
        ${supported & SUPPORT_CLOSE
          ? html`
              <ha-control-button
                label=${this.hass.localize("ui.card.cover.close_cover")}
                @click=${this._onCloseTap}
                .disabled=${isClosed && !moving}
              >
                <ha-icon icon="mdi:arrow-down"></ha-icon>
              </ha-control-button>
            `
          : ""}
      </ha-control-button-group>
    `;
  }

  static get styles() {
    return css`
      ha-control-button-group {
        --control-button-group-spacing: var(--feature-button-spacing, 12px);
        --control-button-group-thickness: var(--feature-height, 42px);
      }
      ha-control-button {
        --control-button-border-radius: var(--feature-border-radius, 12px);
      }
    `;
  }
}

customElements.define("cover-confirm-card-feature", CoverConfirmCardFeature);

window.customCardFeatures = window.customCardFeatures || [];
window.customCardFeatures.push({
  type: "cover-confirm-card-feature",
  name: "Cover open/close (with confirmation)",
  isSupported: supportsCoverConfirmFeature,
  configurable: true,
});
