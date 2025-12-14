/** Обертка для данных курсов */
export class Courses {
  coursesData = [];
  tags;

  constructor(
    /**
     * Данные о курсах
     *
     * @type {Array<{
     *    tag: {
     *      color: string;
     *      name: string;
     *    };
     *    title: string;
     *    cost: number;
     *    author: string;
     *    image: string;
     * }}
     */
    coursesData,
  ) {
    this.coursesData = coursesData;
    this._setupTags();
  }

  /**
   * Собирает посты по тэгам
   */
  _setupTags() {
    const uniqueTags = new Map();
    for (const course of this.coursesData) {
      let tagEntry = uniqueTags.get(course.tag.name);
      if (!tagEntry) {
        tagEntry = [];
        uniqueTags.set(course.tag.name, tagEntry);
      }

      tagEntry.push(course);
    }

    this.tags = uniqueTags;
  }
}
