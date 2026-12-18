(() => {
  const {frames} = window.portfolioProjects.find(project => project.id === 'multiplayer');
  const notes = [
    ['I kept the roster visible so players can compare characters without losing their place.', 'The large character portrait anchors the screen. Smaller portraits form a consistent grid for scanning alternatives.'],
    ['Players can inspect an ability without backing out of character selection.', 'The expanded panel groups the ability icon and description while leaving the character visible for context.'],
    ['Players need to know who’s here and who can still join. I put the party slots at the center of the lobby.', 'The player cards frame the Ready action. Store offers and progression sit at the edges so they compete less for attention.'],
    ['I laid out the modes side by side so players can compare rules before committing the party.', 'Each card puts its name, description and icons in the same order. The artwork changes while the reading pattern stays familiar.'],
    ['Once a match is found, players need to see the deadline immediately, even if they were browsing the lobby.', 'The lobby recedes behind a large announcement. Scale and contrast pull the countdown forward.']
  ];
  const picker = document.getElementById('screen-picker');
  const captions = document.querySelectorAll('#decisions span');
  function select(index) {
    const frame = frames[index];
    Array.from(picker.children).forEach((button, i) => button.setAttribute('aria-pressed', i === index));
    ['wire', 'render'].forEach((id, i) => {
      const link = document.getElementById(id);
      link.href = 'portfolio-imgs/' + (i ? frame.renderSrc : frame.src);
      link.firstElementChild.alt = frame.label + (i ? ' color render' : ' wireframe');
      link.firstElementChild.src = link.href;
      captions[i].textContent = notes[index][i];
    });
  }
  frames.forEach((frame, index) => {
    const button = document.createElement('button');
    button.textContent = frame.label;
    button.onclick = () => select(index);
    picker.append(button);
  });
  select(0);
})();
