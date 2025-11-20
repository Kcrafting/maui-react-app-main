import { ConfigEnv, defineConfig } from "vite";
import * as path from "path";

import { copyAssetsPlugin, addFrameworkPlugin } from "./vite.plugins";

// https://vitejs.dev/config/
export default defineConfig((config: ConfigEnv) => {
    const outDir: string = "../BlazorMaui.Core/wwwroot";
    return {
        plugins: [
            copyAssetsPlugin(outDir),
            addFrameworkPlugin(config.mode === "production")
        ],
        build: {
            emptyOutDir: true,
            outDir: outDir,
            sourcemap: true,
            target: "esnext",
            rollupOptions: {
                input: path.resolve(__dirname, "assets/index.html"),
                external: /.*blazor[.]webview[.]js.*/gm,
                output: {
                    entryFileNames: "assets/js/[hash].js",
                    assetFileNames: (assetInfo) => {
                        const fileName = assetInfo.name.match(/([a-zA-Z0-9\s_.\-():])+\.\w+$/);
                        if (fileName && fileName[0].match("favicon.ico")){ 
                            return "favicon.ico";
                        }
                        let extType = assetInfo.name.split(".")[1];
                        if (/png|jpg|jpeg|svg|gif|bmp|tiff|tif/i.test(extType)) {
                            extType = "img";
                        }
                        return `assets/${extType}/[name][extname]`; 
                    },
                    chunkFileNames: "assets/js/[hash].js"
                }
            }  
        }
    };
});
