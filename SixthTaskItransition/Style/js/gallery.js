// @ts-nocheck

import { state, PAGE_SIZE, $ } from './state.js';
import { fetchMovies } from './api.js';
import { createMovieCard } from './movies.js';
import { t } from './language.js';

export function renderGalleryMovies(movies) {
    const container = $('galleryMovies');

    movies.forEach(movie => {
        container.appendChild(createMovieCard(movie));
    });
}

export function renderGalleryMoviesFromCache() {
    const container = $('galleryMovies');
    const scrollTop = $('gallery').scrollTop;

    container.innerHTML = '';
    renderGalleryMovies(state.galleryMovies);

    $('gallery').scrollTop = scrollTop;
}

export async function loadGalleryMovies() {
    if (state.galleryLoading || state.galleryFinished) return;

    state.galleryLoading = true;

    const controller = new AbortController();
    state.requestController = controller;

    try {
        const movies = await fetchMovies(
            state.galleryMovies.length,
            PAGE_SIZE,
            controller
        );

        if (controller !== state.requestController) return;

        if (!movies.length) {
            state.galleryFinished = true;

            $('galleryLoader').textContent = state.galleryMovies.length === 0
                ? t('noMovies')
                : t('end');

            $('gallerySentinel').style.display = 'none';
            return;
        }

        state.galleryMovies.push(...movies);
        renderGalleryMovies(movies);

        $('galleryLoader').style.display = 'none';

        if (movies.length < PAGE_SIZE) {
            state.galleryFinished = true;
            $('gallerySentinel').style.display = 'none';
        }
    } catch (error) {
        if (error.name !== 'AbortError') {
            console.error(error);
            $('galleryLoader').textContent = t('loadError');
        }
    } finally {
        if (controller === state.requestController) {
            state.galleryLoading = false;
        }
    }
}

export function initGallery() {
    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (
                entry.isIntersecting &&
                $('gallery').style.display !== 'none'
            ) {
                loadGalleryMovies();
            }
        });
    }, {
        root: $('gallery'),
        rootMargin: '500px'
    });

    observer.observe($('gallerySentinel'));
}

export function showMovieInGallery(movie) {
    $('gallery').style.display = 'block';
    $('tableView').style.display = 'none';

    $('galleryButton').className = 'btn btn-dark';
    $('tableButton').className = 'btn btn-outline-dark';

    const existing = document.getElementById(`movie-${movie.id}`);

    if (existing) {
        existing.scrollIntoView({ behavior: 'smooth' });
        return;
    }

    state.requestController?.abort();
    state.galleryLoading = false;

    $('galleryMovies').innerHTML = '';
    state.galleryMovies = [movie];
    state.galleryFinished = true;

    $('galleryLoader').style.display = 'none';
    $('gallerySentinel').style.display = 'none';

    const card = createMovieCard(movie);
    $('galleryMovies').appendChild(card);
    card.scrollIntoView({ behavior: 'smooth' });
}

export function showGallery() {
    $('gallery').style.display = 'block';
    $('tableView').style.display = 'none';

    $('galleryButton').className = 'btn btn-dark';
    $('tableButton').className = 'btn btn-outline-dark';

    if (state.galleryMovies.length === 0) {
        resetGallery();
    }
}

export function resetGallery() {
    state.galleryMovies = [];
    state.galleryFinished = false;
    state.galleryLoading = false;

    $('galleryMovies').innerHTML = '';
    $('gallery').scrollTop = 0;
    $('galleryLoader').style.display = 'block';
    $('galleryLoader').textContent = t('loading');
    $('gallerySentinel').style.display = 'block';
    $('gallerySentinel').textContent = t('loadingMore');

    loadGalleryMovies();
}