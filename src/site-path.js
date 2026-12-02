const base = import.meta.env.BASE_URL.replace(/\/$/, "");

export function sitePath(path) {
  return path.startsWith("/") && !path.startsWith("//") ? base + path : path;
}

export function localPath(pathname) {
  if (base && (pathname === base || pathname.startsWith(base + "/"))) {
    return pathname.slice(base.length) || "/";
  }
  return pathname;
}
