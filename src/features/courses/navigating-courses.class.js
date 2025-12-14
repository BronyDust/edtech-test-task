import { Courses } from './courses.class';

/** Курсы с логикой навигации */
export class NavigatingCourses extends Courses {
  constructor(coursesData) {
    super(coursesData);

    this.tagButtonTemplate = document.querySelector('#category-filter-button');
    this.tagRoot = this.tagButtonTemplate.parentNode;

    // при обновлении # вызывать ререндер
    window.addEventListener('hashchange', () => this.render());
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

  render() {
    this._renderTags();
  }
}
