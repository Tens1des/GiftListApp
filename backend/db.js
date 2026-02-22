const usePg = !!process.env.DATABASE_URL;

let dbModule;
if (usePg) {
  dbModule = await import('./db-pg.js');
} else {
  dbModule = await import('./db-sqlite.js');
}

export const init = dbModule.init;
export const get = dbModule.get;
export const run = dbModule.run;
export const all = dbModule.all;

export default { init, get, run, all };
