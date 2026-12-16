(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const dialog = $('viewer');
  const video = dialog.querySelector('video');
  const gallery = $('gallery');
  const prototype = $('prototype');
  const close = dialog.querySelector('.close');
  const work = {
    frontline: {
      title: 'Frontline Ascendant · In-game UI',
      frames: [
        ['frontline-missions.jpg', 'Mission board', 'The current errand and its next step sit above daily challenges. The player can check progress without leaving the Warcamp.'],
        ['frontline-royal-dawn.jpg', 'Armour shop', 'I kept the price, balance and purchase action together. The character stays in view so players can compare looks before spending earned currency.'],
        ['frontline-dyes.jpg', 'Dye studio', 'Players can test a palette on their own character, then rotate the model to judge the result. The preview and swatches share one screen.'],
        ['frontline-editor.jpg', 'Housing editor', 'I kept the furniture catalog on the left and reserved the rest of the view for placement. Players can see the scale of an object in their own room.']
      ]
    },
    mech: {
      title: 'MechWarrior 5 · Piranha Games',
      frames: [
        ['mw5-mechbay', 'Read the machine first', 'I anchored each component label to its place on the mech. The player can see what needs attention and check the cost and time in the same view.'],
        ['mw5-starmap', 'Where can I go?', 'The star map gets the center. I kept travel routes in the same space as the planets and moved supporting information to the perimeter.'],
        ['mw5-contracts', 'What’s worth the trip?', 'Selecting a planet brings up its contracts. The map gives way to a closer view, while the console frame and navigation stay in place.'],
        ['mw5-mission', 'Can this team take the contract?', 'I put the roster, terrain and mission terms side by side. Players can weigh the conditions against the team they’re bringing before they commit.'],
        ['mw5-states', 'One interaction language', 'This is my original button sheet. I defined primary actions, secondary actions and navigation together so the team could carry the same hierarchy across screens.']
      ]
    },
    hunt: {
      title: 'Dauntless · Phoenix Labs',
      frames: [
        ['hunt-found-2', 'A decision on a timer', 'I grouped the destination, rewards and possible encounters above a fixed Ready and Decline row. The clock sits next to the decision.'],
        ['hunt-found', 'Another pass at the same moment', 'Compare how the timer and action prompts move in this study. In a controller playtest I’d ask players to point out the deadline, then tell me what closing the panel would do.'],
        ['hunt-crafting', 'Keep the item in context', 'At the armoursmith, the player browses recipes on the left while the selected item and its material costs stay visible on the right.'],
        ['hunt-armour', 'Compare without memorizing', 'I kept the choices side by side so controller users can compare attributes without backing out of an item detail screen.']
      ]
    },
    squad: {
      title: 'Squad · Offworld',
      frames: [
        ['squad-weapon', 'Separate browsing from equipping', 'My customization concept keeps faction identity along the bottom, choices on the left and the preview in the center. Browsing changes the preview. Equip is a separate commitment.'],
        ['../figma/squad-main-menu', 'From the working file', 'These are my main menu studies. At Offworld I also built the Figma component library to mirror our UMG widget structure, including focus, selection, ownership and locked states.']
      ]
    },
    lobby: {
      title: 'Valorant · Front-end exploration',
      frames: [
        ['tac-wire-lobby', 'Original lobby wireframe · 2020–21', 'I used the player cards to show who is here and how much room is left. Social actions stay below the group.'],
        ['tac-lobby', 'AI-assisted color exploration · 2026', 'This later portfolio study makes a hierarchy problem visible. Ready and Play both demand attention. I’d test a single primary action that changes with party leadership and readiness.']
      ]
    },
    store: {
      title: 'MarketForge · Unreal Engine 5',
      frames: [
        ['../marketforge/marketforge-starfall', 'Starfall · Featured offers', 'The live preview sits between the catalog and the offer editor. The wallet, category navigation and item states are part of the storefront system.'],
        ['../marketforge/marketforge-frostborn', 'Frostborn · Same components', 'I changed the visual theme while keeping the catalog and interaction structure in place. The different art direction gives me a way to check which parts of the UI are genuinely reusable.']
      ]
    },
    focus: {
      title: 'Focusrail · Unreal Engine 5',
      frames: [
        ['ue-widget-editor', 'Set the focus order', 'In the Widget Blueprint editor, my plugin draws the navigation order on top of the widgets. Designers can check how a controller moves through the screen.'],
        ['../unreal-focus-doctor', 'Find a broken path', 'Focus Doctor flags a duplicate order in this capture. The designer can locate the conflicting entries before running the menu.'],
        ['ue-runtime-settings', 'Verify in play', 'The overlay names the focused widget and its neighbors. I use it to check the path at runtime, including when the player switches input devices.']
      ]
    }
  };

  function openView(title, panel) {
    $('view-title').textContent = title;
    for (const part of [gallery, prototype, video]) part.hidden = part !== panel;
    dialog.showModal();
    dialog.scrollTop = 0;
    close.focus({preventScroll:true});
  }
  close.onclick = () => dialog.close();
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  const stage = $('vanguard-stage');
  const clips = {
    unreal: ['MarketForge · Unreal Engine 5', 'assets/media/storefront-builder.mp4'],
    frontline: ['Frontline Ascendant · Woodland Realms', 'https://frontlineascendant.com/Trailers/Frontline-Woodland-Realms-720p.mp4'],
    ux: ['Process recreation · Mapping the lobby', 'portfolio-media/disciplines/ux-trailer.mp4'],
    ui: ['Process recreation · Components and states', 'portfolio-media/disciplines/ui-trailer.mp4'],
    build: ['Process recreation · Motion and implementation', 'portfolio-media/disciplines/build-trailer.mp4'],
    sliceforge: ['SliceForge · Edit, preview and export', 'services-assets/media/services/editor/sf-edit-preview-export.mp4']
  };
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    if (video.hasAttribute('src')) {
      video.pause();
      video.removeAttribute('src');
      video.load();
    }
    $('video-link').hidden = true;
    stage.disposeVanguard?.();
  });
  document.querySelectorAll('[data-demo]').forEach(button => {
    button.onclick = () => {
      const [title, src] = clips[button.dataset.demo || 'unreal'];
      video.src = src;
      $('video-link').href = src;
      $('video-link').hidden = false;
      openView(title, video);
      video.play().catch(() => video.focus());
    };
  });

  let frames, index;
  function changeFrame(step) {
    index = (index + step + frames.length) % frames.length;
    const [file, title, copy] = frames[index];
    $('frame').src = file.endsWith('.jpg') ? 'turtle-rock/' + file
      : 'services-assets/media/services/portfolio/' + file + '.webp';
    $('frame').alt = title;
    $('frame-title').textContent = title;
    $('frame-copy').textContent = copy;
    $('position').textContent = (index + 1) + ' / ' + frames.length;
  }
  document.querySelectorAll('[data-case]').forEach(button => {
    button.onclick = () => {
      const project = work[button.dataset.case];
      frames = project.frames;
      index = Number(button.dataset.start || 0);
      changeFrame(0);
      openView(project.title, gallery);
    };
  });
  dialog.querySelector('.prev').onclick = () => changeFrame(-1);
  dialog.querySelector('.next').onclick = () => changeFrame(1);

  dialog.addEventListener('keydown', event => {
    if (gallery.hidden || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    changeFrame(event.key === 'ArrowLeft' ? -1 : 1);
  });

  // Reuse the same renderer and recovery scenario as the portfolio case study.
  function simulateFailure() {
    const controls = window.vanguardControls;
    if (!controls.getState().failNextJoin) controls.failNext();
  }
  function launchVanguard(retry) {
    if (!window.renderVanguard) {
      window.location.assign('vanguard.html');
      return;
    }
    openView('Vanguard · Interactive prototype', prototype);
    let runScenario = retry;
    window.renderVanguard({
      host: stage,
      source: () => dialog.close(),
      updateNotes: () => {
        if (!runScenario) return;
        runScenario = false;
        simulateFailure();
      }
    });
  }
  document.querySelectorAll('[data-proto]').forEach(button => {
    button.onclick = () => launchVanguard(button.dataset.proto === 'retry');
  });
  $('retry').onclick = simulateFailure;
  $('reset').onclick = () => window.vanguardControls.reset();
})();
