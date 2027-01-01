// @ts-nocheck

import { state, PAGE_SIZE, $ } from './state.js';
import { fetchMovies } from './api.js';
import { createReviewDetails } from './movies.js';
import { t } from './language.js';

let showMovieCallback = null;

export function initTable(showMovie) {
    showMovieCallback = showMovie;

    $('previousPage').addEventListener('click', () => {
        if (state.currentPage > 1) {
            state.currentPage--;
            loadTablePage();
        }
    });

    $('nextPage').addEventListener('click', () => {
        state.currentPage++;
        loadTablePage();
    });
}

export async function loadTablePage() {
    const body = $('moviesTableBody');
    body.innerHTML = `<tr><td colspan="6" class="text-center">${t('loading')}</td></tr>`;

    const controller = new AbortController();
    state.requestController?.abort();
    state.requestController = controller;

    try {
        const movies = await fetchMovies(
            (state.currentPage - 1) * PAGE_SIZE,
            PAGE_SIZE,
            controller
        );

        if (controller !== state.requestController) return;

        state.tableMovies = movies;
        renderTable(movies);

        $('pageLabel').textContent = `${t('page')} ${state.currentPage}`;
        $('previousPage').disabled = state.currentPage === 1;
        $('nextPage').disabled = movies.length < PAGE_SIZE;
    } catch (error) {
        if (error.name !== 'AbortError') {
            console.error(error);
            body.innerHTML = `<tr><td colspan="6" class="text-danger">${t('tableError')}</td></tr>`;
        }
    }
}

export function renderTable(movies) {
    const body = $('moviesTableBody');
    body.innerHTML = '';

    movies.forEach(movie => {
        const row = document.createElement('tr');

        const actors = Array.isArray(movie.names_actors)
            ? movie.names_actors.join(', ')
            : movie.names_actors || '';

        [
            movie.id,
            movie.titles_movies,
            actors,
            movie.year,
            movie.genres_movie
        ].forEach(value => {
            const cell = document.createElement('td');
            cell.textContent = value ?? '';
            row.appendChild(cell);
        });

        const detailsCell = document.createElement('td');
        const details = document.createElement('details');

        const summary = document.createElement('summary');
        summary.textContent = t('details');

        const description = document.createElement('p');
        description.textContent = movie.description || t('noDescription');

        const rating = document.createElement('details');
        const ratingSummary = document.createElement('summary');
        ratingSummary.textContent = t('rating');

        const ratingText = document.createElement('p');
        ratingText.textContent = `★ ${movie.rating ?? 0}/10`;
        rating.append(ratingSummary, ratingText);

        const likes = document.createElement('details');
        const likesSummary = document.createElement('summary');
        likesSummary.textContent = t('likes');

        const likesText = document.createElement('p');
        likesText.textContent = `♥ ${movie.likes ?? 0}`;
        likes.append(likesSummary, likesText);

        const reviews = createReviewDetails(movie);

        const watchButton = document.createElement('button');
        watchButton.className = 'btn btn-primary btn-sm mt-2';
        watchButton.textContent = t('watchGallery');
        watchButton.addEventListener('click', () => showMovieCallback(movie));

        details.append(
            summary,
            description,
            rating,
            likes,
            reviews,
            watchButton
        );

        detailsCell.appendChild(details);
        row.appendChild(detailsCell);
        body.appendChild(row);
    });
}

export function showTable() {
    $('gallery').style.display = 'none';
    $('tableView').style.display = 'block';

    $('galleryButton').className = 'btn btn-outline-dark';
    $('tableButton').className = 'btn btn-dark';

    if (state.tableMovies.length === 0) {
        state.currentPage = 1;
        loadTablePage();
    }
}

export function resetTable() {
    state.tableMovies = [];
    state.currentPage = 1;
    loadTablePage();
}