// Imported once by app/_layout.tsx, before any screen asks the server for anything.
// lib/lovable-api.ts hands a 200 answer that is not JSON to the caller as text. A server without the
// app's operations answers every one of them with its web page, so each call fails here instead,
// the same way a server error does, and every screen shows its own "could not load" state.
import { api, ApiError } from "./lovable-api";
import { isWebPage } from "./api-shape";

const BAD_GATEWAY = 502;

function guarded<Args extends unknown[]>(call: (...args: Args) => Promise<unknown>) {
  return async (...args: Args): Promise<unknown> => {
    const data = await call(...args);
    if (isWebPage(data)) throw new ApiError(BAD_GATEWAY, null);
    return data;
  };
}

api.get = guarded(api.get) as typeof api.get;
api.post = guarded(api.post) as typeof api.post;
api.put = guarded(api.put) as typeof api.put;
api.patch = guarded(api.patch) as typeof api.patch;
api.delete = guarded(api.delete) as typeof api.delete;
