import { Courses } from './courses.class';

function debounce(func, wait) {
  let timeout;
  return function (...args) {
    const context = this;
    clearTimeout(timeout);
    timeout = setTimeout(() => func.apply(context, args), wait);
    return timeout;
  };
}

const USER_INPUT_THROTTLE_MS = 300;
const PAGE_SIZE = 9;

/** Курсы с логикой навигации */
export class NavigatingCourses extends Courses {
  page = 1;

  constructor(coursesData) {
    super(coursesData);

    this._setupTemplates();
    this._setupLoadMore();

    // при обновлении # вызывать ререндер
    window.addEventListener('hashchange', () => {
      this.page = 1;
      this.render();
    });

    const debouncedRender = debounce(() => {
      this.page = 1;
      this.render();
    }, USER_INPUT_THROTTLE_MS);
    this.searchInput.addEventListener('input', debouncedRender);
  }

  /** Верстка кнопки "Load more" */
  _setupLoadMore() {
    this.loadMoreElement = document.createElement('div');
    this.loadMoreElement.classList.add('Load-more');

    const loadMoreButton = document.createElement('button');
    loadMoreButton.classList.add('Load-more__button');
    loadMoreButton.innerHTML = `
        <img class="Load-more__icon" src="/load.svg" alt="load more" width="20" height="20">
        <span>Load more</span>`;

    loadMoreButton.onclick = () => {
      this.page++;
      this.render();
    };
    this.loadMoreElement.appendChild(loadMoreButton);
  }

  /** Достает ссылки на темплейты для логики курсов */
  _setupTemplates() {
    this.tagButtonTemplate = document.querySelector('#category-filter-button');
    this.tagRoot = this.tagButtonTemplate.parentNode;

    this.searchInput = document.querySelector('#filter-search');
    this.cardTemplate = document.querySelector('#course');
    this.cardsRoot = this.cardTemplate.parentNode;
  }

  /** Достает тэг из url */
  _getCurrentTag() {
    const tag = decodeURI(window.location.hash.slice(1));
    if (!this.tags.has(tag)) return null;
    return tag;
  }

  _buildTagElement(name, count, href, isActive) {
    const element = this.tagButtonTemplate.content.cloneNode(true);

    const link = element.querySelector('[data-slot=link]');
    link.href = href;
    if (isActive) link.classList.add('Navigation-tags__button_active');

    const nameElement = element.querySelector('[data-slot=name]');
    nameElement.textContent = name;

    const countElement = element.querySelector('[data-slot=count]');
    countElement.textContent = count;

    return element;
  }

  _renderTags() {
    this.tagRoot.innerHTML = '';

    const allTagElement = this._buildTagElement(
      'All',
      this.coursesData.length,
      `#`,
      this._getCurrentTag() === null,
    );
    this.tagRoot.appendChild(allTagElement);

    for (const [tag, courses] of this.tags) {
      const element = this._buildTagElement(
        tag,
        courses.length,
        `#${tag}`,
        this._getCurrentTag() === tag,
      );

      this.tagRoot.appendChild(element);
    }
  }

  _buildCardElement(course) {
    const element = this.cardTemplate.content.cloneNode(true);

    const link = element.querySelector('[data-slot=link]');
    link.href = '/';

    const image = element.querySelector('[data-slot=image]');
    image.src = course.image;

    const tag = element.querySelector('[data-slot=tag]');
    tag.textContent = course.tag.name;
    tag.style.backgroundColor = course.tag.color;

    const title = element.querySelector('[data-slot=title]');
    title.textContent = course.title;

    const cost = element.querySelector('[data-slot=cost]');
    cost.textContent = `$${course.cost}`;

    const author = element.querySelector('[data-slot=author]');
    author.textContent = `by ${course.author}`;

    return element;
  }

  _renderCards() {
    const search = this.searchInput.value;
    const tag = this._getCurrentTag();

    const coursesSource = tag === null ? this.coursesData : this.tags.get(tag);

    const coursesFiltered = coursesSource.filter((course) => {
      const searchingLine =
        course.title.replaceAll(' ', '').toLowerCase() +
        course.author.replaceAll(' ', '').toLowerCase();

      return searchingLine.includes(search.toLowerCase());
    });
    const coursesToShow = coursesFiltered.slice(0, this.page * PAGE_SIZE);

    this.cardsRoot.innerHTML = '';

    for (const course of coursesToShow) {
      const element = this._buildCardElement(course);
      this.cardsRoot.appendChild(element);
    }

    if (coursesToShow.length < coursesFiltered.length) {
      this.cardsRoot.parentNode.appendChild(this.loadMoreElement);
    } else {
      this.loadMoreElement.remove();
    }
  }

  render() {
    this._renderTags();
    this._renderCards();
  }
}
