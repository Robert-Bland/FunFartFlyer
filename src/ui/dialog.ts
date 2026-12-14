import { el, markAsOverlay } from './dom';

/**
 * A friendly "Are you sure?" box drawn in the game's style. Resolves true for
 * yes and false for no. (The browser's built-in confirm box looks scary and
 * can't be styled.)
 */
export function askYesNo(message: string, yesText: string, noText: string): Promise<boolean> {
  return new Promise((resolve) => {
    const yes = el('button', { className: 'big-button primary', textContent: yesText, type: 'button' });
    const no = el('button', { className: 'big-button', textContent: noText, type: 'button' });
    const backdrop = el('div', { className: 'dialog-backdrop' }, [
      el('div', { className: 'dialog' }, [
        el('p', { textContent: message }),
        el('div', { className: 'button-row' }, [no, yes]),
      ]),
    ]);
    markAsOverlay(backdrop);
    const finish = (answer: boolean): void => {
      backdrop.remove();
      resolve(answer);
    };
    yes.addEventListener('click', () => finish(true));
    no.addEventListener('click', () => finish(false));
    backdrop.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') finish(false);
    });
    document.body.append(backdrop);
    // Start on "no", so a stray Enter key never deletes anything.
    no.focus();
  });
}

/** A box with a text field. Resolves with the typed text, or null if cancelled. */
export function askText(message: string, initial: string, maxLength: number): Promise<string | null> {
  return new Promise((resolve) => {
    const input = el('input', {
      className: 'name-input',
      type: 'text',
      value: initial,
      maxLength,
      autocomplete: 'off',
      enterKeyHint: 'done',
    });
    const save = el('button', { className: 'big-button primary', textContent: 'Save', type: 'submit' });
    const cancel = el('button', { className: 'big-button', textContent: 'Cancel', type: 'button' });
    const form = el('form', { className: 'dialog' }, [
      el('label', { textContent: message, htmlFor: 'dialog-text' }),
      input,
      el('div', { className: 'button-row' }, [cancel, save]),
    ]);
    input.id = 'dialog-text';
    const backdrop = el('div', { className: 'dialog-backdrop' }, [form]);
    markAsOverlay(backdrop);
    const finish = (answer: string | null): void => {
      backdrop.remove();
      resolve(answer);
    };
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      finish(input.value);
    });
    cancel.addEventListener('click', () => finish(null));
    backdrop.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') finish(null);
    });
    document.body.append(backdrop);
    input.focus();
    input.select();
  });
}

/** A simple message with an OK button. */
export function tell(message: string): Promise<void> {
  return new Promise((resolve) => {
    const ok = el('button', { className: 'big-button primary', textContent: 'OK', type: 'button' });
    const backdrop = el('div', { className: 'dialog-backdrop' }, [
      el('div', { className: 'dialog' }, [el('p', { textContent: message }), ok]),
    ]);
    markAsOverlay(backdrop);
    ok.addEventListener('click', () => {
      backdrop.remove();
      resolve();
    });
    document.body.append(backdrop);
    ok.focus();
  });
}
