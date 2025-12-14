import './styles/index.scss';

import '@fontsource/lato/400.css';
import '@fontsource/lato/700.css';
import '@fontsource/lato/900.css';
import { coursesData, NavigatingCourses } from './features/courses';

document.addEventListener('DOMContentLoaded', () => {
  const coursesInstance = new NavigatingCourses(coursesData);
  coursesInstance.render();
});
