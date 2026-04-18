/** Client-only: align localStorage + lightweight cookies for server components. */
const MAX_AGE = 60 * 60 * 24 * 30;

function setCookie(name: string, value: string, maxAge: number) {
  if (typeof document === "undefined") return;
  const enc = encodeURIComponent(value);
  document.cookie = `${name}=${enc}; path=/; max-age=${maxAge}; SameSite=Lax`;
}

function clearCookie(name: string) {
  if (typeof document === "undefined") return;
  document.cookie = `${name}=; path=/; max-age=0`;
}

export function persistJobSeekerSession(userId: string, token?: string) {
  localStorage.setItem("userId", userId);
  localStorage.setItem("role", "user");
  if (token) localStorage.setItem("token", token);

  localStorage.removeItem("employerId");
  clearCookie("gm_employerId");

  setCookie("gm_userId", userId, MAX_AGE);
  setCookie("gm_role", "user", MAX_AGE);
}

export function persistEmployerSession(employerId: string, token?: string) {
  localStorage.setItem("employerId", employerId);
  localStorage.setItem("role", "employer");
  if (token) localStorage.setItem("token", token);

  localStorage.removeItem("userId");
  localStorage.removeItem("profileComplete");

  clearCookie("gm_userId");
  setCookie("gm_employerId", employerId, MAX_AGE);
  setCookie("gm_role", "employer", MAX_AGE);
}

export function persistAdminSession() {
  localStorage.setItem("role", "admin");

  localStorage.removeItem("userId");
  localStorage.removeItem("employerId");
  localStorage.removeItem("profileComplete");

  clearCookie("gm_userId");
  clearCookie("gm_employerId");
  setCookie("gm_userId", "admin", MAX_AGE);
  setCookie("gm_role", "admin", MAX_AGE);
}

export function clearAuthSession() {
  localStorage.removeItem("userId");
  localStorage.removeItem("employerId");
  localStorage.removeItem("role");
  localStorage.removeItem("token");
  localStorage.removeItem("profileComplete");
  clearCookie("gm_userId");
  clearCookie("gm_employerId");
  clearCookie("gm_role");
}
