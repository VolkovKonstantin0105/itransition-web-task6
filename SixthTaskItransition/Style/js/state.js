// @ts-nocheck
export const PAGE_SIZE = 20;
export const MAX_SEED = 281474976710655;
export const CLIP_COUNT = 21;
export const SPEEDS = [0.75, 0.85, 0.9, 1, 1.1, 1.15, 1.25, 1.35, 1.5];

const params = new URLSearchParams(location.search);

export const state = {
    currentLanguage: params.get('lang') === 'ru' ? 'ru' : 'en',
    currentSeed: null,
    currentLikes: 5,
    currentReviews: 3,
    galleryMovies: [],
    tableMovies: [],
    currentPage: 1,
    galleryLoading: false,
    galleryFinished: false,
    requestController: null,
    parameterTimer: null
};

export const $ = id => document.getElementById(id);