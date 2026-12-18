(() => {
  'use strict';
  // Use the same transitions as the multiplayer case study, with a player-facing view.
  const {states, start} = window.portfolioUX.multiplayer.prototype;
  const dialog = document.getElementById('match');
  const heading = document.getElementById('phase');
  const reason = document.getElementById('reason');
  const count = document.getElementById('count');
  const choices = document.getElementById('choices');
  const teammates = dialog.querySelectorAll('.roster li');
  const screens = {
    party: ['Ready up', 'You’re the party leader. Your three teammates have confirmed the mode. Ready up to unlock matchmaking.', '3/4 ready'],
    ready: ['Squad ready', 'Everyone is ready. As leader, you can start the search for all four players.', '4/4 ready'],
    queue: ['Searching', 'Try a match invitation or a dropped connection. Canceling the search keeps the party together.', '4/4 ready'],
    disconnect: ['Search paused', 'Scout lost connection. Their slot is reserved. Reconnect Scout or stop searching and wait in the lobby.', '3/4 online'],
    offline: ['Waiting for Scout', 'Search is off. Scout’s spot is still reserved. The party can ready up again once Scout returns.', '3/4 online'],
    rejoined: ['Scout is back', 'Everyone is connected. Run a fresh ready check before restarting matchmaking.', '4/4 online'],
    found: ['Match found', 'Accept to bring the party into the match. Decline to return to the lobby together.', '4/4 ready'],
    accepted: ['Match accepted', 'All four players are going in together. This is the end of the simulation.', '4/4 joined']
  };

  function render(key) {
    [heading.textContent, reason.textContent, count.textContent] = screens[key];
    const paused = key === 'disconnect' || key === 'offline';
    teammates.forEach((member, index) => {
      let status = 'Ready';
      if (paused || key === 'rejoined') status = 'Waiting';
      if (paused && index === 2) status = 'Offline';
      if (key === 'accepted') status = 'Joined';
      member.dataset.status = status;
      const label = member.querySelector('span');
      label.textContent = status;
      if (status === 'Ready' || status === 'Joined') {
        label.insertAdjacentHTML('afterbegin', '<svg aria-hidden="true"><use href="#check"/></svg>');
      }
    });
    choices.replaceChildren(...states[key].actions.map(([label, target], index) => {
      const button = document.createElement('button');
      button.className = index === 0 ? 'btn primary' : 'btn';
      if (target === 'offline') label = 'Stop search and wait';
      if (key === 'rejoined') label = 'Run ready check';
      button.textContent = label;
      button.addEventListener('click', () => render(target));
      return button;
    }));
    if (!dialog.open) dialog.showModal();
    heading.focus({preventScroll: true});
    dialog.scrollTop = 0;
  }

  document.querySelectorAll('[data-lobby]').forEach(button => {
    button.addEventListener('click', () => render(button.dataset.lobby));
  });
  document.getElementById('restart').addEventListener('click', () => render(start));
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
})();
