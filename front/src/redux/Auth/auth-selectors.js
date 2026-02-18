export const selectIsLoading = state => state.auth.isLoading;
export const selectError = state => state.auth.error;
export const selectIsLoggedIn = state => state.auth.isLoggedIn;
export const istokenLogged = state => state.auth.access_token;
export const nameNewUser = state => state.auth.newUser.username;
export const passwordNewUser = state => state.auth.newUser.password;
export const allUsersAdmin = state => state.auth.users;
export const isRefreshing = state => state.auth.isRefreshing;