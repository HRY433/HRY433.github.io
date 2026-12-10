(() => {
  "use strict";
  window.HRYFastLoad = {
    async fetchPartsParallel(parts, concurrency = 4, onProgress) {
      const sizes = await Promise.all(
        parts.map(async (part) => {
          const res = await fetch(part);
          if (!res.ok) throw new Error("Missing part: " + part);
          const buf = await res.arrayBuffer();
          return buf;
        })
      );
      const total = sizes.reduce((sum, b) => sum + b.byteLength, 0);
      if (onProgress) onProgress(total, total);
      const mergedBlob = new Blob(sizes);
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
        if (i % 15 === 14) await new Promise((r) => setTimeout(r, 0));
      }
      return map;
    }
  };
})();