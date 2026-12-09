(() => {
  const menuButton = document.querySelector('.menu-toggle');
  const navigation = document.querySelector('#main-nav');

  if (menuButton && navigation) {
    menuButton.addEventListener('click', () => {
      const expanded = menuButton.getAttribute('aria-expanded') === 'true';
      menuButton.setAttribute('aria-expanded', String(!expanded));
      menuButton.setAttribute('aria-label', expanded ? 'Otwórz menu' : 'Zamknij menu');
      navigation.classList.toggle('is-open', !expanded);
    });

    navigation.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        menuButton.setAttribute('aria-expanded', 'false');
        menuButton.setAttribute('aria-label', 'Otwórz menu');
        navigation.classList.remove('is-open');
      });
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        menuButton.setAttribute('aria-expanded', 'false');
        menuButton.setAttribute('aria-label', 'Otwórz menu');
        navigation.classList.remove('is-open');
      }
    });
  }

  const searchInput = document.querySelector('#coverage-search');
  const coverageCards = [...document.querySelectorAll('.coverage-card')];
  const feedback = document.querySelector('#coverage-feedback');
  const emptyState = document.querySelector('#coverage-empty');

  if (searchInput && coverageCards.length) {
    const normalize = (value) => value
      .toLocaleLowerCase('pl-PL')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/ł/g, 'l')
      .trim();

    // Zamień wiersze list adresowych na osobne elementy, aby wynik wyszukiwania
    // pokazywał konkretny dopasowany adres zamiast całej długiej listy.
    document.querySelectorAll('.coverage-addresses').forEach((paragraph) => {
      const entries = [];
      let current = document.createElement('span');
      current.className = 'coverage-entry';

      [...paragraph.childNodes].forEach((node) => {
        if (node.nodeType === Node.ELEMENT_NODE && node.tagName === 'BR') {
          entries.push(current);
          current = document.createElement('span');
          current.className = 'coverage-entry';
        } else {
          current.appendChild(node.cloneNode(true));
        }
      });
      if (current.textContent.trim()) entries.push(current);
      paragraph.replaceChildren(...entries);
    });

    searchInput.addEventListener('input', () => {
      const query = normalize(searchInput.value);
      let visibleCount = 0;
      let matchedEntries = 0;

      coverageCards.forEach((card) => {
        const areaMatches = normalize(card.dataset.area || '').includes(query);
        const entries = [...card.querySelectorAll('.coverage-entry')];
        let entryMatches = 0;

        entries.forEach((entry) => {
          const matches = !query || areaMatches || normalize(entry.textContent).includes(query);
          entry.hidden = !matches;
          if (matches && query) entryMatches += 1;
        });

        const cardMatches = !query || areaMatches || entryMatches > 0;
        card.hidden = !cardMatches;
        if (cardMatches) visibleCount += 1;
        matchedEntries += entryMatches;
      });

      if (emptyState) emptyState.hidden = visibleCount !== 0;
      if (feedback) {
        if (!query) {
          feedback.textContent = 'Lista obejmuje lokalizacje wskazane w dotychczasowej ofercie SELSOFT.';
        } else if (visibleCount) {
          feedback.textContent = `Znaleziono dopasowanie w ${visibleCount} ${visibleCount === 1 ? 'obszarze' : 'obszarach'}.`;
        } else {
          feedback.textContent = 'Brak dopasowania na liście. Nie oznacza to automatycznie braku możliwości podłączenia.';
        }
      }
    });
  }

  const year = document.querySelector('#current-year');
  if (year) year.textContent = new Date().getFullYear();
})();
