// @ts-nocheck

import { state, MAX_SEED } from './state.js';

export function getSeedFromUrl() {
    const raw = new URLSearchParams(location.search).get('seed');

    if (raw === null || raw === '') return null;

    const value = Number(raw);

    return Number.isSafeInteger(value) && value >= 0 && value <= MAX_SEED
        ? value
        : null;
}

export function updateUrl() {
    const url = new URL(location.href);

    if (state.currentSeed === null) {
        url.searchParams.delete('seed');
    } else {
        url.searchParams.set('seed', String(state.currentSeed));
    }

    url.searchParams.set('likes', String(state.currentLikes));
    url.searchParams.set('reviews', String(state.currentReviews));
    url.searchParams.set('lang', state.currentLanguage);

    history.pushState({}, '', url);
}

export function validateAverage(value) {
    return value !== '' &&
        Number.isFinite(Number(value)) &&
        Number(value) >= 0 &&
        Number(value) <= 10;
}

export async function fetchMovies(skip, count, controller) {
    const params = new URLSearchParams({
        count: String(count),
        skip: String(skip),
        likes: String(state.currentLikes),
        reviews: String(state.currentReviews),
        lang: state.currentLanguage
    });

    if (state.currentSeed !== null) {
        params.set('seed', String(state.currentSeed));
    }

    const response = await fetch(`/api/movie?${params}`, {
        signal: controller.signal
    });

    if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
    }

    const movies = await response.json();

    if (!Array.isArray(movies)) {
        throw new Error('API did not return a movie array.');
    }

    return movies;
}