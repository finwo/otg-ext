import { getSetting } from "../lib/settings";
import { generateSquare } from "../lib/core";

const m = require('mithril');

(async () => {

  const state = {
    square: '',
    secret: {
      value: await getSetting('secret'),
    },
    async updateSecret() {
      state.secret.value = this.value;
      chrome.storage.sync.set({ secret: state.secret.value });

      await generateSquare(state, m);

      // state.square = (await generateSquare(state.secret.value))
      //   .map(row => row.join(' '))
      //   .join('\n');

      // m.redraw();
    },
  };

  state.updateSecret.call(state.secret);

  const SettingsForm = {
    view: function() {
      return (
        <div>
          <form>
            <div class="form-group">
              <label for="secret">Secret</label>
              <input id="secret" value={state.secret.value} onkeyup={state.updateSecret} />
            </div>
          </form>
          <pre>{state.square}</pre>
        </div>
      );

    }
  };

  m.mount(document.body, SettingsForm);
})();
