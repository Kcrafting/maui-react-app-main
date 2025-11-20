import * as fs from "fs";
import * as path from "path";


export const addFrameworkPlugin = (isProd) => { 
    return {
        name: "Index HTML Updater",
        transform(code, id) {
            if (! /index[.]html$/.test(id)) {
                return;
            }
            let updatedCode = code;
            if(isProd){ 
                updatedCode =  code.replace(/[<]![-]{2}.*blazor[.]webview.*[>]/gm, `<script src="_framework/blazor.webview.js" autostart="false"></script>`);
            }
            return updatedCode;
        },
        configureServer(server) {
            // Serve moved index.html from /assets/index.html when root is requested
            server.middlewares.use((req, res, next) => {
                if (req.url === '/' || req.url === '/index.html') {
                    const filePath = path.resolve(process.cwd(), 'assets/index.html');
                    try {
                        const html = fs.readFileSync(filePath, 'utf-8');
                        res.setHeader('Content-Type', 'text/html');
                        res.end(html);
                        return;
                    } catch (e) {
                        // fall through if read fails
                    }
                }
                next();
            });
        },
        generateBundle(_, bundle) {
            // Rename output HTML from assets/index.html to index.html at root
            const assetName = 'assets/index.html';
            if (bundle[assetName]) {
                const htmlAsset = bundle[assetName];
                delete bundle[assetName];
                bundle['index.html'] = htmlAsset;
            }
        }
    };
};

const copyRecursiveSync = function(src, dest) {
    var exists = fs.existsSync(src);
    var stats = exists && fs.statSync(src);
    var isDirectory = exists && stats.isDirectory();
    if (isDirectory) {
	  if(!fs.existsSync(dest)) {
	  	fs.mkdirSync(dest);
	  }
	  fs.readdirSync(src).forEach((childItemName) => {
            if(childItemName != "favicon.ico"){
            copyRecursiveSync(path.join(src, childItemName),
						  path.join(dest, childItemName));
            }
	  });
    } else {
	  fs.copyFileSync(src, dest);
    }
};


export const copyAssetsPlugin = (dest) => ({
    name: "Copy assets",
    enforce: "post",
    closeBundle() {
        copyRecursiveSync("./assets", `${dest}/assets`);
    }
}
);