const AFTER_LOGIN_KEY = "singil.after_login";

// A page that needs a sign-in (an invite link) is remembered across the Google round trip
export function rememberAfterLogin(path: string) {
  sessionStorage.setItem(AFTER_LOGIN_KEY, path);
}

// Where to go once signed in: the remembered page, else the groups list. Reading is safe to
// repeat (renders run twice in dev); the page itself calls clearAfterLogin once it has loaded.
export function afterLoginPath(): string {
  return sessionStorage.getItem(AFTER_LOGIN_KEY) ?? "/groups";
}

export function clearAfterLogin() {
  sessionStorage.removeItem(AFTER_LOGIN_KEY);
}
