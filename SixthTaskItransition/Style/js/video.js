// @ts-nocheck

import { state, SPEEDS } from './state.js';
import { t } from './language.js';

const VIDEO_EFFECTS = [
    { name: 'Cinematic', filter: 'saturate(115%) contrast(115%) brightness(95%)', overlay: 'linear-gradient(135deg, rgba(20,40,120,.35), rgba(0,0,0,.1))', opacity: .65, blend: 'screen' },
    { name: 'Vintage', filter: 'sepia(65%) saturate(115%) contrast(105%)', overlay: 'linear-gradient(45deg, rgba(180,110,30,.4), rgba(80,40,10,.2))', opacity: .65, blend: 'multiply' },
    { name: 'Neon', filter: 'saturate(190%) contrast(125%) hue-rotate(15deg)', overlay: 'linear-gradient(120deg, rgba(0,255,220,.3), rgba(220,0,255,.35))', opacity: .7, blend: 'screen' },
    { name: 'Cold Blue', filter: 'saturate(90%) contrast(115%) hue-rotate(175deg)', overlay: 'linear-gradient(135deg, rgba(0,80,255,.4), rgba(0,220,255,.15))', opacity: .7, blend: 'screen' },
    { name: 'Warm Sunset', filter: 'sepia(25%) saturate(150%) hue-rotate(335deg)', overlay: 'linear-gradient(135deg, rgba(255,80,0,.4), rgba(255,190,0,.2))', opacity: .7, blend: 'screen' },
    { name: 'Black and White', filter: 'grayscale(100%) contrast(125%) brightness(95%)', overlay: 'linear-gradient(135deg, rgba(255,255,255,.12), rgba(0,0,0,.2))', opacity: .6, blend: 'soft-light' },
    { name: 'Dream', filter: 'brightness(110%) saturate(125%) blur(.25px)', overlay: 'radial-gradient(circle, rgba(255,180,220,.35), rgba(100,100,255,.2))', opacity: .7, blend: 'screen' },
    { name: 'Horror', filter: 'contrast(145%) saturate(65%) hue-rotate(65deg) brightness(85%)', overlay: 'linear-gradient(180deg, rgba(0,50,20,.25), rgba(100,0,0,.3))', opacity: .7, blend: 'multiply' },
    { name: 'Cyberpunk', filter: 'saturate(180%) contrast(120%) hue-rotate(285deg)', overlay: 'linear-gradient(45deg, rgba(255,0,170,.35), rgba(0,220,255,.3))', opacity: .75, blend: 'screen' },
    { name: 'Golden', filter: 'sepia(35%) saturate(140%) contrast(110%)', overlay: 'radial-gradient(circle at 70% 30%, rgba(255,210,60,.4), rgba(120,50,0,.15))', opacity: .7, blend: 'screen' },
    { name: 'Emerald', filter: 'saturate(130%) hue-rotate(80deg) contrast(115%)', overlay: 'linear-gradient(135deg, rgba(0,160,90,.4), rgba(0,40,30,.2))', opacity: .7, blend: 'screen' },
    { name: 'Purple Haze', filter: 'saturate(145%) hue-rotate(245deg) contrast(110%)', overlay: 'radial-gradient(circle at 30% 50%, rgba(160,0,255,.4), rgba(30,0,100,.2))', opacity: .7, blend: 'screen' },
    { name: 'Bright', filter: 'brightness(125%) saturate(120%) contrast(105%)', overlay: 'linear-gradient(135deg, rgba(255,255,255,.2), rgba(255,220,100,.15))', opacity: .6, blend: 'soft-light' },
    { name: 'Dark Drama', filter: 'brightness(75%) contrast(145%) saturate(90%)', overlay: 'linear-gradient(180deg, rgba(0,0,0,.15), rgba(30,0,50,.4))', opacity: .7, blend: 'multiply' },
    { name: 'Rose', filter: 'sepia(20%) saturate(135%) hue-rotate(300deg)', overlay: 'linear-gradient(135deg, rgba(255,80,130,.35), rgba(120,20,80,.15))', opacity: .7, blend: 'screen' },
    { name: 'Aqua', filter: 'saturate(135%) hue-rotate(145deg) contrast(110%)', overlay: 'linear-gradient(135deg, rgba(0,200,220,.4), rgba(0,70,120,.2))', opacity: .7, blend: 'screen' },
    { name: 'Retro Film', filter: 'sepia(45%) contrast(115%) saturate(80%)', overlay: 'radial-gradient(circle, transparent 30%, rgba(40,20,0,.4))', opacity: .7, blend: 'multiply' },
    { name: 'Fire', filter: 'saturate(175%) hue-rotate(330deg) contrast(125%)', overlay: 'linear-gradient(0deg, rgba(255,30,0,.4), rgba(255,180,0,.15))', opacity: .7, blend: 'screen' },
    { name: 'Ice', filter: 'saturate(75%) hue-rotate(185deg) brightness(110%) contrast(110%)', overlay: 'linear-gradient(135deg, rgba(100,220,255,.35), rgba(220,250,255,.2))', opacity: .7, blend: 'screen' },
    { name: 'Mystery', filter: 'contrast(130%) saturate(120%) hue-rotate(220deg) brightness(90%)', overlay: 'radial-gradient(circle at 50% 50%, rgba(100,0,180,.15), rgba(0,0,0,.4))', opacity: .7, blend: 'multiply' },
    { name: 'High Contrast', filter: 'contrast(160%) saturate(125%) brightness(95%)', overlay: 'linear-gradient(45deg, rgba(255,255,255,.15), rgba(0,0,0,.2))', opacity: .6, blend: 'overlay' }
];

function hashString(value) {
    let hash = 2166136261;

    for (let i = 0; i < value.length; i++) {
        hash ^= value.charCodeAt(i);
        hash = Math.imul(hash, 16777619);
    }

    return hash >>> 0;
}

export function getTrailerClip(movie) {
    const movieId = Math.max(1, Number(movie.id) || 1);
    const seed = state.currentSeed ?? 0;
    const offset = Math.floor(seed / VIDEO_EFFECTS.length) % VIDEO_EFFECTS.length;

    return ((movieId - 1 + offset) % VIDEO_EFFECTS.length) + 1;
}

export function getTrailerEffect(movie) {
    const movieId = Math.max(1, Number(movie.id) || 1);
    const seed = state.currentSeed ?? 0;
    const effectIndex = (movieId - 1 + seed % VIDEO_EFFECTS.length) % VIDEO_EFFECTS.length;
    const effect = VIDEO_EFFECTS[effectIndex];
    const speedHash = hashString(`${seed}:speed:${movieId}`);

    const names = [
        'Кинематографичный', 'Винтаж', 'Неон', 'Холодный синий',
        'Тёплый закат', 'Чёрно-белый', 'Сон', 'Ужасы',
        'Киберпанк', 'Золотой', 'Изумрудный', 'Пурпурная дымка',
        'Яркий', 'Тёмная драма', 'Розовый', 'Аква',
        'Ретро-плёнка', 'Огонь', 'Лёд', 'Тайна', 'Высокий контраст'
    ];

    return {
        ...effect,
        displayName: state.currentLanguage === 'ru' ? names[effectIndex] : effect.name,
        speed: SPEEDS[speedHash % SPEEDS.length]
    };
}

export function getTrailerPath(movie) {
    return `/videos/clip-${String(getTrailerClip(movie)).padStart(3, '0')}.mp4`;
}

export async function saveMovieVideo(movie) {
    const clip = getTrailerClip(movie);
    const url = getTrailerPath(movie);

    const title = (movie.titles_movies || 'movie')
        .replace(/[<>:"/\\|?*]/g, '')
        .replace(/\s+/g, '_');

    try {
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error(`Download failed: ${response.status}`);
        }

        const blob = await response.blob();
        const objectUrl = URL.createObjectURL(blob);
        const link = document.createElement('a');

        link.href = objectUrl;
        link.download = `${title}-clip-${String(clip).padStart(3, '0')}.mp4`;

        document.body.appendChild(link);
        link.click();
        link.remove();

        setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    } catch (error) {
        console.error(error);
        alert(t('downloadError'));
    }
}