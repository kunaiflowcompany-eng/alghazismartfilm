/** Where the visitor's language choice is kept in the browser. */
export const STORAGE_KEY = "ag-locale";

/**
 * Runs before first paint so a returning Arabic visitor never sees a
 * left-to-right flash while React hydrates. The admin panel is English only.
 *
 * Kept out of the "use client" files: from there the root layout would get a
 * browser reference instead of the text, and hydration fails when it loads late.
 */
export const localeBootstrapScript = `(function(){try{if(location.pathname.indexOf('/admin')===0)return;var l=localStorage.getItem('${STORAGE_KEY}');if(l==='ar'){document.documentElement.lang='ar';document.documentElement.dir='rtl';}}catch(e){}})();`;
