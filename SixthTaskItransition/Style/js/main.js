// @ts-nocheck

import { state, MAX_SEED, $ } from './state.js';
import { getSeedFromUrl, updateUrl, validateAverage } from './api.js';
import { t, toggleLanguage, translatePage } from './language.js';
import { initGallery, showGallery, resetGallery, renderGalleryMoviesFromCache, showMovieInGallery } from './gallery.js';
import { initTable, showTable, resetTable, renderTable } from './table.js';

function resetCurrentView() {
    state.requestController?.abort();

    state.galleryLoading = false;
    state.galleryMovies = [];
    state.tableMovies = [];
    state.currentPage = 1;
    state.galleryFinished = false;

    if ($('gallery').style.display !== 'none') {
        resetGallery();
    } else {
        resetTable();
    }
}

function applySeed() {
    const value = $('seedInput').value;

    if (
        value.trim() === '' ||
        !Number.isSafeInteger(Number(value)) ||
        Number(value) < 0 ||
        Number(value) > MAX_SEED
    ) {
        alert(t('seedError'));
        return;
    }

    state.currentSeed = Number(value);
    updateUrl();
    resetCurrentView();
}

function generateSeed() {
    const random = new Uint32Array(2);
    crypto.getRandomValues(random);

    state.currentSeed = Number(
        (BigInt(random[0]) << 16n) |
        BigInt(random[1] & 65535)
    );

    $('seedInput').value = state.currentSeed;
    updateUrl();
    resetCurrentView();
}

function applyParameters() {
    const likes = $('likesInput').value;
    const reviews = $('reviewsInput').value;

    if (!validateAverage(likes) || !validateAverage(reviews)) return;

    state.currentLikes = Number(likes);
    state.currentReviews = Number(reviews);

    updateUrl();
    resetCurrentView();
}

function scheduleParameterUpdate() {
    clearTimeout(state.parameterTimer);
    state.parameterTimer = setTimeout(applyParameters, 400);
}

function handlePopState() {
    state.currentSeed = getSeedFromUrl();

    const params = new URLSearchParams(location.search);

    state.currentLanguage = params.get('lang') === 'ru' ? 'ru' : 'en';

    state.currentLikes = params.has('likes') && validateAverage(params.get('likes'))
        ? Number(params.get('likes'))
        : 5;

    state.currentReviews = params.has('reviews') && validateAverage(params.get('reviews'))
        ? Number(params.get('reviews'))
        : 3;

    $('seedInput').value = state.currentSeed ?? '';
    $('likesInput').value = state.currentLikes;
    $('reviewsInput').value = state.currentReviews;

    translatePage();
    resetCurrentView();
}

function initializeParameters() {
    state.currentSeed = getSeedFromUrl();

    const params = new URLSearchParams(location.search);

    if (state.currentSeed !== null) {
        $('seedInput').value = state.currentSeed;
    }

    if (params.has('likes') && validateAverage(params.get('likes'))) {
        state.currentLikes = Number(params.get('likes'));
    }

    if (params.has('reviews') && validateAverage(params.get('reviews'))) {
        state.currentReviews = Number(params.get('reviews'));
    }

    $('likesInput').value = state.currentLikes;
    $('reviewsInput').value = state.currentReviews;

    translatePage();
}

function initializeEvents() {
    $('galleryButton').addEventListener('click', showGallery);
    $('tableButton').addEventListener('click', showTable);
    $('applySeed').addEventListener('click', applySeed);
    $('generateSeed').addEventListener('click', generateSeed);

    $('languageButton').addEventListener('click', () => {
        toggleLanguage(() => {
            updateUrl();
            resetCurrentView();
        });
    });

    $('likesInput').addEventListener('input', scheduleParameterUpdate);
    $('reviewsInput').addEventListener('input', scheduleParameterUpdate);

    $('seedInput').addEventListener('keydown', event => {
        if (event.key === 'Enter') {
            applySeed();
        }
    });

    window.addEventListener('popstate', handlePopState);
}

function initializeApp() {
    initializeParameters();
    initializeEvents();
    initGallery();
    initTable(showMovieInGallery);
    showGallery();
}

initializeApp();