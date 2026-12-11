(() => {
  "use strict";
  window.HRYFastLoad = {
    async fetchPartsParallel(parts, concurrency = 4, onProgress) {
      const results = new Array(parts.length);
      let completed = 0;
      let nextIndex = 0;

      async function worker() {
        while (nextIndex < parts.length) {
          const idx = nextIndex++;
          const part = parts[idx];
          const res = await fetch(part, { cache: "no-store" });
          if (!res.ok) throw new Error(`HTTP ${res.status} on ${part}`);
          const buf = await res.arrayBuffer();
          if (!buf.byteLength) throw new Error(`Empty file: ${part}`);
          results[idx] = buf;
          completed++;
          if (onProgress) onProgress(completed, parts.length);
        }
      }

      const workers = Array.from({ length: Math.min(concurrency, parts.length) }, worker);
      await Promise.all(workers);

      const mergedBlob = new Blob(results, { type: "application/zip" });
      if (!mergedBlob.size) throw new Error("Merged archive is empty");
      return URL.createObjectURL(mergedBlob);
    },

    async extractZipYielding(arrayBuffer, onFile) {
      if (!window.JSZip) throw new Error("JSZip not loaded");
      const zip = await window.JSZip.loadAsync(arrayBuffer);
      const names = Object.keys(zip.files).filter((n) => !zip.files[n].dir);
      const map = new Map();
      for (let i = 0; i < names.length; i++) {
        const name = names[i];
        const blob = await zip.files[name].async("blob");
        map.set(name.split("/").pop(), URL.createObjectURL(blob));
        if (onFile) onFile(i + 1, names.length);
        if (i % 20 === 19) await new Promise((r) => setTimeout(r, 0));
      }
      return map;
    }
  };
})();