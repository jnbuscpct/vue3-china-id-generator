import https from 'https';
import fs from 'fs';
import path from 'path';

const url = 'https://raw.githubusercontent.com/modood/Administrative-divisions-of-China/master/dist/pca-code.json';

console.log('Fetching data from ' + url);

https.get(url, (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
        try {
            const regions = JSON.parse(data);
            const flatRegions = {};

            function traverse(nodes) {
                nodes.forEach(node => {
                    let code = node.code;
                    // Pad to 6 digits
                    if (code.length === 2) code += '0000';
                    else if (code.length === 4) code += '00';

                    flatRegions[code] = node.name;

                    if (node.children) {
                        traverse(node.children);
                    }
                });
            }

            traverse(regions);

            const outputPath = path.resolve('src/data/regions.json');
            fs.writeFileSync(outputPath, JSON.stringify(flatRegions, null, 2));
            console.log(`Updated regions.json with ${Object.keys(flatRegions).length} entries.`);
        } catch (e) {
            console.error('Error processing data:', e);
        }
    });
}).on('error', (err) => {
    console.error('Error fetching data:', err);
});
