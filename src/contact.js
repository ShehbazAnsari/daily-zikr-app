// Where people can reach the maker of the app. The same email is on the store
// listing and in the privacy policy.
export const SUPPORT_EMAIL = "shehbaz2499@gmail.com";
// The privacy policy lives on its own page, outside the code repository.
export const PRIVACY_URL = "https://barakah-privacy.netlify.app";
export const mailtoLink = (subject) => `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}`;
