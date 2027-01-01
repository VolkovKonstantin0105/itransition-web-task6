// @ts-nocheck

import { $ } from './state.js';
import { t } from './language.js';
import { getTrailerEffect, getTrailerClip, getTrailerPath, saveMovieVideo } from './video.js';

export function createReviewDetails(movie) {
    const reviews = document.createElement('details');
    reviews.className = 'reviews';

    const summary = document.createElement('summary');
    summary.textContent = `${t('reviews')} (${Array.isArray(movie.reviews) ? movie.reviews.length : 0})`;
    reviews.appendChild(summary);

    if (Array.isArray(movie.reviews)) {
        movie.reviews.forEach(review => {
            const item = document.createElement('div');
            item.className = 'review-item';

            const name = document.createElement('strong');
            name.textContent = review.reviewer_name || t('anonymous');

            const text = document.createElement('p');
            text.className = 'mb-1 mt-1';
            text.textContent = review.review_text || '';

            const rating = document.createElement('small');
            rating.className = 'movie-meta';
            rating.textContent = `${t('rating')}: ${review.rating ?? 0}/10`;

            item.append(name, text, rating);
            reviews.appendChild(item);
        });
    }

    return reviews;
}

export function createMovieCard(movie) {
    const slide = document.createElement('article');
    slide.className = 'movie-slide';
    slide.id = `movie-${movie.id}`;

    const card = document.createElement('div');
    card.className = 'movie-card';

    const videoContainer = document.createElement('div');
    videoContainer.className = 'movie-video';

    const effect = getTrailerEffect(movie);
    const clip = getTrailerClip(movie);

    const video = document.createElement('video');
    video.controls = true;
    video.playsInline = true;
    video.preload = 'none';
    video.src = getTrailerPath(movie);
    video.playbackRate = effect.speed;
    video.style.filter = effect.filter;

    const overlay = document.createElement('div');
    overlay.className = 'video-effect';
    overlay.style.background = effect.overlay;
    overlay.style.opacity = effect.opacity;
    overlay.style.mixBlendMode = effect.blend;

    const speed = document.createElement('span');
    speed.className = 'video-speed';
    speed.textContent = `${effect.displayName} · ${effect.speed}×`;

    const errorBox = document.createElement('div');
    errorBox.className = 'video-error';
    errorBox.style.display = 'none';

    const errorIcon = document.createElement('i');
    errorIcon.className = 'fa-solid fa-video-slash';

    const errorTitle = document.createElement('strong');
    errorTitle.textContent = t('videoUnavailable');

    const errorText = document.createElement('small');
    errorText.textContent = `${t('videoError')} ${clip}. ${t('checkVideos')}`;

    errorBox.append(errorIcon, errorTitle, errorText);

    video.addEventListener('error', () => {
        video.style.display = 'none';
        overlay.style.display = 'none';
        speed.style.display = 'none';
        errorBox.style.display = 'flex';
        console.error('Video loading error:', getTrailerPath(movie));
    });

    video.addEventListener('loadedmetadata', () => {
        video.playbackRate = effect.speed;
    });

    videoContainer.append(video, overlay, speed, errorBox);

    const info = document.createElement('div');
    info.className = 'movie-info';

    const number = document.createElement('div');
    number.className = 'movie-number';
    number.textContent = `${t('movie')} #${movie.id}`;

    const title = document.createElement('h2');
    title.textContent = movie.titles_movies || 'Untitled';

    const meta = document.createElement('div');
    meta.className = 'movie-meta';

    const actors = Array.isArray(movie.names_actors)
        ? movie.names_actors.join(', ')
        : movie.names_actors || 'Unknown';

    meta.textContent = `${movie.year || ''} · ${movie.genres_movie || ''} · ${actors}`;

    const description = document.createElement('p');
    description.className = 'movie-description';
    description.textContent = movie.description || t('noDescription');

    const phrase = document.createElement('p');
    phrase.className = 'movie-phrase';
    phrase.textContent = movie.typographic_phrases || t('comingSoon');

    const rating = document.createElement('details');
    const ratingSummary = document.createElement('summary');
    ratingSummary.textContent = t('rating');

    const ratingText = document.createElement('p');
    ratingText.className = 'movie-meta mt-2';
    ratingText.textContent = `★ ${movie.rating ?? 0}/10`;

    rating.append(ratingSummary, ratingText);

    const likes = document.createElement('details');
    const likesSummary = document.createElement('summary');
    likesSummary.textContent = t('likes');

    const likesText = document.createElement('p');
    likesText.className = 'movie-meta mt-2';
    likesText.textContent = `♥ ${movie.likes ?? 0}`;

    likes.append(likesSummary, likesText);

    const reviews = createReviewDetails(movie);

    const actions = document.createElement('div');
    actions.className = 'movie-actions';

    const downloadButton = document.createElement('button');
    downloadButton.className = 'btn btn-outline-light btn-sm';
    downloadButton.innerHTML = `<i class="fa-solid fa-download"></i> ${t('saveVideo')}`;
    downloadButton.addEventListener('click', () => saveMovieVideo(movie));

    actions.appendChild(downloadButton);

    info.append(
        number,
        title,
        meta,
        description,
        phrase,
        rating,
        likes,
        reviews,
        actions
    );

    card.append(videoContainer, info);
    slide.appendChild(card);

    return slide;
}