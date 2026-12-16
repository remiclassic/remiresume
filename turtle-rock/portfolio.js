(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const dialog = $('viewer');
  const video = dialog.querySelector('video');
  const gallery = $('gallery');
  const prototype = $('prototype');
  const close = dialog.querySelector('.close');
  const work = {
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
  dialog.addEventListener('close', () => {
    video.pause();
    cancelAnimationFrame(poll);
    dialog.classList.remove('pad-input');
  });
  dialog.addEventListener('pointerdown', () => dialog.classList.remove('pad-input'));
  document.querySelectorAll('[data-demo]').forEach(button => {
    button.onclick = () => {
      openView('MarketForge · Unreal Engine 5', video);
      video.play().catch(() => video.focus());
    };
  });

  let frames, index;
  function changeFrame(step) {
    index = (index + step + frames.length) % frames.length;
    const [file, title, copy] = frames[index];
    $('frame').src = 'services-assets/media/services/portfolio/' + file + '.webp';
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

  // The lobby is an independent browser prototype. Role choice persists across party updates.
  let state, role, poll;
  function resetStudy() {
    role = 'Scout';
    showState('lobby');
  }
  function showState(next, focusIndex = 0) {
    state = next;
    const offline = state === 'paused';
    const ready = ['queued', 'paused', 'resumed', 'match'].includes(state);
    const editing = state === 'roles';
    const count = 2 + Number(ready) - Number(offline);
    const roster = [
      ['Nova', 'Scout', 'Ready'], ['You', role, ready ? 'Ready' : 'Choosing'],
      ['Echo', 'Guide', offline ? 'Offline' : 'Ready'], ['Slot 4', 'Fill', 'Open']
    ];
    prototype.querySelector('.roster').replaceChildren(...roster.map(([name, kit, status]) => {
      const player = document.createElement('div');
      player.className = 'player';
      player.append(name + ' · ' + kit);
      const tag = document.createElement('span');
      if (status !== 'Ready') tag.className = 'waiting';
      tag.textContent = status;
      player.append(tag);
      return player;
    }));
    $('count').textContent = count + ' / 3 ready · 1 open slot';
    const states = {
      lobby: [
        role === 'Scout' ? 'Two Scouts. No Medic.' : 'Medic selected.',
        role === 'Scout' ? 'You and Nova picked Scout. Swap for team healing or keep both Scouts. Matchmaking will fill the fourth slot.' : 'You cover healing. Nova stays on scouting. Matchmaking will fill the fourth slot.',
        [['Ready up', 'queued'], ['Change role', 'roles']]
      ],
      roles: [
        'Choose your role',
        'Scout reveals routes. Medic heals teammates. Your current role is ' + role + '.',
        [['Medic', 'Medic'], ['Scout', 'Scout'], ['Back', 'back']]
      ],
      queued: [
        'Finding a fourth player',
        'Your party is ready. Try a connection drop to see what happens to the group.',
        [['Simulate Echo dropping', 'paused'], ['Find match', 'match'], ['Cancel queue', 'lobby']]
      ],
      paused: [
        'Queue paused · Echo disconnected',
        'Echo’s spot is reserved. Your ' + role + ' selection is saved. The search will resume when Echo returns.',
        [['Reconnect Echo', 'resumed'], ['End simulation', 'restart']]
      ],
      resumed: [
        'Echo reconnected · Search resumed',
        'Everyone is ready again. You’re still the ' + role + '. No need to ready up twice.',
        [['Find match', 'match'], ['Cancel queue', 'lobby']]
      ],
      match: [
        'Match found',
        'Your three-person party is together. A fourth player is available. Accept to join or decline to return to your party.',
        [['Accept', 'complete'], ['Decline', 'lobby']]
      ],
      complete: [
        'Party confirmed',
        'Your party joined the match with you as ' + role + '. This is the end of the study.',
        [['Restart', 'restart'], ['Close', 'close']]
      ]
    };
    const [title, body, options] = states[state];
    $('status').textContent = title;
    $('reason').textContent = body;
    if (state === 'complete') {
      prototype.querySelector('.roster').hidden = true;
      $('count').textContent = '4 / 4 joined';
    } else prototype.querySelector('.roster').hidden = false;
    $('options').replaceChildren(...options.map(([label, action], i) => {
      const button = document.createElement('button');
      button.className = i === 0 ? 'btn primary' : 'btn';
      button.textContent = label;
      button.onclick = () => {
        if (action === 'restart') return resetStudy();
        if (action === 'close') return dialog.close();
        if (editing) {
          if (action !== 'back') role = action;
          return showState('lobby', action === 'back' ? 1 : 0);
        }
        showState(action);
      };
      return button;
    }));
    $('options').children[focusIndex].focus();
  }
  function move(step) {
    const buttons = [...$('options').children,close];
    const current = buttons.indexOf(document.activeElement);
    buttons[(current + step + buttons.length) % buttons.length].focus();
  }
  function back() {
    if (state === 'roles') showState('lobby', 1);
    else dialog.close();
  }
  dialog.addEventListener('cancel', event => {
    if (!prototype.hidden && state === 'roles') {
      event.preventDefault();
      back();
    }
  });
  dialog.onkeydown = event => {
    if (!video.hidden || !event.key.startsWith('Arrow')) return;
    event.preventDefault();
    const step = ['ArrowLeft', 'ArrowUp'].includes(event.key) ? -1 : 1;
    if (gallery.hidden) move(step);
    else changeFrame(step);
  };

  // Standard gamepads only. Consume a press once, even across a view change.
  function pollPad() {
    if (!navigator.getGamepads) return;
    let last = null;
    function tick() {
      if (!dialog.open || prototype.hidden) return;
      const pad = Array.from(navigator.getGamepads()).find(p => p?.mapping === 'standard');
      if (pad) {
        const down = i => pad.buttons[i]?.pressed;
        const current = [down(0),down(1),down(12)||down(14)||pad.axes[0]<-.6||pad.axes[1]<-.6,
          down(13)||down(15)||pad.axes[0]>.6||pad.axes[1]>.6];
        const pressed = current.findIndex((on,i) => on && last && !last[i]);
        if (pressed >= 0) dialog.classList.add('pad-input');
        if (pressed === 0 && dialog.contains(document.activeElement)) document.activeElement.click();
        else if (pressed === 1) back();
        else if (pressed > 1) move(pressed === 2 ? -1 : 1);
        last = current;
      } else last = null;
      poll = requestAnimationFrame(tick);
    }
    poll = requestAnimationFrame(tick);
  }
  document.querySelectorAll('[data-proto]').forEach(button => {
    button.onclick = () => {
      openView('Squad check · Co-op UX study', prototype);
      resetStudy();
      pollPad();
    };
  });
})();
