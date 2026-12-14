import { MAX_FACES, MAX_FACE_NAME_LENGTH } from '../config';
import { DEFAULT_FACE_NAME, canAddFace, cleanName, selectionAfterDelete, suggestName, validSelection } from '../faces/faceRules';
import { deleteFace, listFaces, newFaceId, saveFace, type FaceRecord } from '../faces/faceStore';
import { cropToFace, loadPhoto } from '../faces/imageTools';
import { drawFaceThumbnail } from '../render/drawCharacter';
import { createCropView } from './cropView';
import { askText, askYesNo, tell } from './dialog';
import { el, markAsOverlay } from './dom';
import { installHowTo, isAppleTouchDevice, isInstalled } from './platform';

/**
 * The "Who's flying?" screen: pick a face, add one from the camera or
 * gallery, rename or delete. Calls `onClose` with the chosen face id (null =
 * cartoon face) when the player taps Done.
 */
export function openFacesScreen(selectedId: string | null, onClose: (selectedId: string | null) => void): void {
  const overlay = el('div', { className: 'overlay' });
  markAsOverlay(overlay);
  document.body.append(overlay);

  // The finger that tapped "Faces" is still on the screen when this opens, and
  // phones send a "click" when it lifts. Without this, that click could land on
  // whatever is now under the finger (a face, or the camera button).
  const openedAt = performance.now();
  overlay.addEventListener(
    'click',
    (event) => {
      if (performance.now() - openedAt < 450) {
        event.preventDefault();
        event.stopPropagation();
      }
    },
    true,
  );

  /** True while a save, rename or delete is running, so extra taps are ignored. */
  let busy = false;
  const whileBusy = async (work: () => Promise<void>): Promise<void> => {
    if (busy) return;
    busy = true;
    try {
      await work();
    } finally {
      busy = false;
    }
  };
  let closed = false;

  let selected = selectedId;
  let faces: FaceRecord[] = [];
  /** Picture addresses made for thumbnails, freed when the list is rebuilt or closed. */
  let thumbUrls: string[] = [];

  const freeThumbs = (): void => {
    for (const url of thumbUrls) URL.revokeObjectURL(url);
    thumbUrls = [];
  };

  const close = (): void => {
    if (closed || busy) return;
    closed = true;
    freeThumbs();
    overlay.remove();
    onClose(selected);
  };

  const show = (content: HTMLElement): void => {
    overlay.replaceChildren(content);
    overlay.scrollTop = 0;
  };

  async function showList(): Promise<void> {
    try {
      faces = await listFaces();
    } catch {
      faces = [];
      void tell("Sorry, this browser can't save faces. Try a regular (not private) browser window.");
    }
    selected = validSelection(selected, faces.map((f) => f.id));
    freeThumbs();
    show(buildList());
  }

  function buildList(): HTMLElement {
    const grid = el('div', { className: 'face-grid' });
    grid.append(faceCard(null, DEFAULT_FACE_NAME, null));
    for (const face of faces) {
      const url = URL.createObjectURL(face.image);
      thumbUrls.push(url);
      grid.append(faceCard(face.id, face.name, url));
    }

    const done = el('button', { className: 'big-button primary', textContent: 'Done', type: 'button' });
    done.addEventListener('click', close);

    const children: Array<Node> = [
      el('h1', { textContent: "Who's flying?" }),
      el('p', { className: 'note', textContent: '📷 Your photos stay on this phone. They are never sent anywhere.' }),
      grid,
      addSection(),
    ];
    if (!isInstalled()) {
      children.push(
        el('p', {
          className: 'note',
          textContent: `⭐ Add this game to your Home Screen so your faces don't get lost. ${installHowTo(isAppleTouchDevice())}`,
        }),
      );
    }
    children.push(done);
    return el('div', { className: 'panel' }, children);
  }

  /** One face in the grid. `id` null is the built-in cartoon face. */
  function faceCard(id: string | null, name: string, imageUrl: string | null): HTMLElement {
    let thumb: HTMLElement;
    if (imageUrl) {
      thumb = el('img', { className: 'face-thumb', src: imageUrl, alt: '' });
    } else {
      // The cartoon face, drawn by the same code the game uses.
      const size = 72;
      const dpr = window.devicePixelRatio || 1;
      const canvas = el('canvas', { className: 'face-thumb', width: size * dpr, height: size * dpr });
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.scale(dpr, dpr);
        drawFaceThumbnail(ctx, size, null);
      }
      thumb = canvas;
    }

    const isSelected = id === selected;
    const card = el('div', { className: `face-card${isSelected ? ' selected' : ''}` }, [thumb, el('span', { className: 'face-name', textContent: name })]);
    card.setAttribute('role', 'button');
    card.setAttribute('aria-pressed', String(isSelected));
    card.setAttribute('aria-label', `Fly as ${name}`);
    card.tabIndex = 0;
    if (isSelected) card.prepend(el('span', { className: 'flying', textContent: 'Flying!' }));

    const pick = (): void => {
      if (busy) return;
      selected = id;
      freeThumbs();
      show(buildList());
    };
    card.addEventListener('click', pick);
    card.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        pick();
      }
    });

    if (id !== null) {
      const rename = el('button', { className: 'icon-button', textContent: '✏️', type: 'button' });
      rename.setAttribute('aria-label', `Rename ${name}`);
      const remove = el('button', { className: 'icon-button', textContent: '🗑️', type: 'button' });
      remove.setAttribute('aria-label', `Delete ${name}`);
      rename.addEventListener('click', (event) => {
        event.stopPropagation(); // don't also pick the face
        void whileBusy(() => renameFace(id, name));
      });
      remove.addEventListener('click', (event) => {
        event.stopPropagation();
        void whileBusy(() => removeFace(id, name));
      });
      card.append(el('div', { className: 'face-tools' }, [rename, remove]));
    }
    return card;
  }

  function addSection(): HTMLElement {
    if (!canAddFace(faces.length)) {
      return el('p', { className: 'note', textContent: `You have ${MAX_FACES} faces. Delete one to add a new one.` });
    }
    // File inputs open the camera or gallery. The label is the visible button.
    const selfieInput = el('input', { type: 'file', accept: 'image/*' });
    selfieInput.setAttribute('capture', 'user');
    const galleryInput = el('input', { type: 'file', accept: 'image/*' });
    for (const input of [selfieInput, galleryInput]) {
      input.addEventListener('change', () => {
        const file = input.files?.[0];
        input.value = ''; // so picking the same photo again still works
        if (file) void startAdding(file);
      });
    }
    return el('div', { className: 'button-row' }, [
      el('label', { className: 'big-button' }, ['📸 Take a selfie', selfieInput]),
      el('label', { className: 'big-button' }, ['🖼️ Choose a photo', galleryInput]),
    ]);
  }

  async function startAdding(file: File): Promise<void> {
    show(el('div', { className: 'panel' }, [el('h2', { textContent: 'Opening photo…' })]));
    let photo: HTMLCanvasElement;
    try {
      photo = await loadPhoto(file);
    } catch {
      await tell("Hmm, that photo didn't work. Try a different one.");
      await showList();
      return;
    }
    show(
      createCropView(
        photo,
        (square) => whileBusy(() => finishAdding(photo, square)),
        () => void showList(),
      ),
    );
  }

  async function finishAdding(photo: HTMLCanvasElement, square: Parameters<typeof cropToFace>[1]): Promise<void> {
    const suggestion = suggestName(faces.map((f) => f.name));
    const typed = await askText("What's this flyer's name?", suggestion, MAX_FACE_NAME_LENGTH);
    if (typed === null) return; // stay on the crop screen to adjust or go back
    try {
      // Check the limit again right before saving, in case faces were added
      // meanwhile (for example in another tab).
      faces = await listFaces();
      if (!canAddFace(faces.length)) {
        await tell(`You already have ${MAX_FACES} faces. Delete one to add a new one.`);
        await showList();
        return;
      }
      const image = await cropToFace(photo, square);
      const face: FaceRecord = { id: newFaceId(), name: cleanName(typed, suggestion), createdAt: Date.now(), image };
      await saveFace(face);
      selected = face.id; // a new face flies straight away
    } catch {
      await tell("Sorry, that face couldn't be saved on this phone.");
    }
    await showList();
  }

  async function renameFace(id: string, oldName: string): Promise<void> {
    const typed = await askText('New name:', oldName, MAX_FACE_NAME_LENGTH);
    const face = faces.find((f) => f.id === id);
    if (typed === null || !face) return;
    try {
      await saveFace({ ...face, name: cleanName(typed, oldName) });
    } catch {
      await tell("Sorry, the name couldn't be saved.");
    }
    await showList();
  }

  async function removeFace(id: string, name: string): Promise<void> {
    const sure = await askYesNo(`Delete ${name}'s face? This can't be undone.`, 'Delete', 'Keep');
    if (!sure) return;
    try {
      await deleteFace(id);
      selected = selectionAfterDelete(selected, id);
    } catch {
      await tell("Sorry, that face couldn't be deleted.");
    }
    await showList();
  }

  void showList();
}
