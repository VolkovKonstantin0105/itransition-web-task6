// @ts-nocheck
import { state, $ } from './state.js';

const TEXT = {
    en: {
        language: 'Русский',
        seed: 'Seed',
        likesInput: 'Likes (0-10)',
        reviewsInput: 'Reviews (0-10)',
        applySeed: 'Apply seed',
        randomSeed: 'Random seed',
        gallery: 'Gallery',
        table: 'Table',
        loading: 'Loading movies...',
        loadingMore: 'Loading more movies...',
        movies: 'Movies',
        title: 'Title',
        actors: 'Actors',
        year: 'Year',
        genre: 'Genre',
        details: 'Details',
        previous: 'Previous',
        next: 'Next',
        page: 'Page',
        rating: 'Rating',
        likes: 'Likes',
        reviews: 'Reviews',
        anonymous: 'Anonymous',
        saveVideo: 'Save video',
        watchGallery: 'Watch in gallery',
        noDescription: 'No description available.',
        noMovies: 'No movies found.',
        end: 'You have reached the end.',
        loadError: 'Failed to load movies. Try scrolling again.',
        tableError: 'Failed to load movies.',
        videoUnavailable: 'Video unavailable',
        videoError: 'Could not load clip',
        checkVideos: 'Check the video files in wwwroot/videos.',
        seedError: 'Enter a valid seed between 0 and 281474976710655.',
        downloadError: 'Could not save the video. Check that the clip exists in wwwroot/videos.',
        comingSoon: 'COMING SOON',
        movie: 'MOVIE'
    },
    ru: {
        language: 'English',
        seed: 'Сид',
        likesInput: 'Лайки (0-10)',
        reviewsInput: 'Отзывы (0-10)',
        applySeed: 'Применить сид',
        randomSeed: 'Случайный сид',
        gallery: 'Галерея',
        table: 'Таблица',
        loading: 'Загрузка фильмов...',
        loadingMore: 'Загрузка следующих фильмов...',
        movies: 'Фильмы',
        title: 'Название',
        actors: 'Актёры',
        year: 'Год',
        genre: 'Жанр',
        details: 'Подробнее',
        previous: 'Назад',
        next: 'Вперёд',
        page: 'Страница',
        rating: 'Рейтинг',
        likes: 'Лайки',
        reviews: 'Отзывы',
        anonymous: 'Аноним',
        saveVideo: 'Сохранить видео',
        watchGallery: 'Смотреть в галерее',
        noDescription: 'Описание отсутствует.',
        noMovies: 'Фильмы не найдены.',
        end: 'Вы достигли конца списка.',
        loadError: 'Не удалось загрузить фильмы. Попробуйте прокрутить ещё раз.',
        tableError: 'Не удалось загрузить фильмы.',
        videoUnavailable: 'Видео недоступно',
        videoError: 'Не удалось загрузить клип',
        checkVideos: 'Проверьте файлы видео в wwwroot/videos.',
        seedError: 'Введите корректный сид от 0 до 281474976710655.',
        downloadError: 'Не удалось сохранить видео. Проверьте наличие файла в wwwroot/videos.',
        comingSoon: 'СКОРО',
        movie: 'ФИЛЬМ'
    }
};

const EFFECT_NAMES_RU = [
    'Кинематографичный', 'Винтаж', 'Неон', 'Холодный синий',
    'Тёплый закат', 'Чёрно-белый', 'Сон', 'Ужасы',
    'Киберпанк', 'Золотой', 'Изумрудный', 'Пурпурная дымка',
    'Яркий', 'Тёмная драма', 'Розовый', 'Аква',
    'Ретро-плёнка', 'Огонь', 'Лёд', 'Тайна', 'Высокий контраст'
];

export function t(key) {
    return TEXT[state.currentLanguage][key] || key;
}

export function getEffectName(name, index) {
    return state.currentLanguage === 'ru'
        ? EFFECT_NAMES_RU[index]
        : name;
}

export function translatePage(renderGallery, renderTable) {
    document.documentElement.lang = state.currentLanguage;

    $('languageButton').textContent = t('language');
    $('seedInput').placeholder = t('seed');
    $('likesInput').placeholder = t('likesInput');
    $('reviewsInput').placeholder = t('reviewsInput');
    $('applySeed').textContent = t('applySeed');
    $('generateSeed').innerHTML = `<i class="fa-solid fa-shuffle"></i> ${t('randomSeed')}`;
    $('galleryButton').innerHTML = `<i class="fa-solid fa-images"></i> ${t('gallery')}`;
    $('tableButton').innerHTML = `<i class="fa-solid fa-table"></i> ${t('table')}`;
    $('tableHeading').textContent = t('movies');
    $('titleHeading').textContent = t('title');
    $('actorsHeading').textContent = t('actors');
    $('yearHeading').textContent = t('year');
    $('genreHeading').textContent = t('genre');
    $('detailsHeading').textContent = t('details');
    $('previousPage').textContent = t('previous');
    $('nextPage').textContent = t('next');
    $('pageLabel').textContent = `${t('page')} ${state.currentPage}`;

    if ($('galleryLoader').style.display !== 'none') {
        $('galleryLoader').textContent = state.galleryMovies.length
            ? t('end')
            : t('loading');
    }

    if ($('gallerySentinel').style.display !== 'none') {
        $('gallerySentinel').textContent = t('loadingMore');
    }

    renderGallery();

    if ($('tableView').style.display !== 'none' && state.tableMovies.length) {
        renderTable(state.tableMovies);
    }
}

export function toggleLanguage(renderGallery, renderTable) {
    state.currentLanguage = state.currentLanguage === 'en' ? 'ru' : 'en';
    translatePage(renderGallery, renderTable);
}