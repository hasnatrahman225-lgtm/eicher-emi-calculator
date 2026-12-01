const fs = require('fs');
const xlsx = require('xlsx');

const workbook = xlsx.readFile('../Price calculator.xlsx');
const sheetName = workbook.SheetNames[0];
const worksheet = workbook.Sheets[sheetName];
const rows = xlsx.utils.sheet_to_json(worksheet, { header: 1 });

let newModelData = "    const modelData = {\n";
let newDropdownHtml = '                <select id="model" onchange="updatePrice()">\n                    <option value="" disabled selected>-- Select a Model --</option>\n';

let count = 0;
for (let i = 4; i < rows.length; i++) {
    const r = rows[i];
    if (r && r[4] && typeof r[4] === 'number') {
        const modelName = (r[3] || "Unknown Model").toString().trim();
        const mrp = Math.round(r[4]);
        const commOpen = Math.round(r[5] || 0);
        const commCov = Math.round(r[6] || 0);
        const privOpen = Math.round(r[7] || 0);
        const privCov = Math.round(r[8] || 0);
        const processingFee = Math.round(r[9] || 0);
        const cp12 = r[11] ? Math.round(r[11]) : null;
        const cp24 = r[12] ? Math.round(r[12]) : null;
        const cp29 = r[13] ? Math.round(r[13]) : null;
        const cp35 = r[14] ? Math.round(r[14]) : null;
        const cp60 = r[15] ? Math.round(r[15]) : null;
        const dp = r[16] ? Math.round(r[16]) : 0;
        const cashPriceDiv = r[21] ? Math.round(r[21]) : 0;
        const cashPriceArea = r[22] ? Math.round(r[22]) : cashPriceDiv;
        const cashPriceSalesUnit = r[23] ? Math.round(r[23]) : cashPriceArea;

        newModelData += `        "${mrp}": { cp12: ${cp12}, cp24: ${cp24}, cp29: ${cp29}, cp35: ${cp35}, cp60: ${cp60}, dp: ${dp}, regCost: ${commOpen}, regCosts: { commercial_open: ${commOpen}, commercial_covered: ${commCov}, private_open: ${privOpen}, private_covered: ${privCov} }, processingFee: ${processingFee}, cashPriceDiv: ${cashPriceDiv}, cashPriceArea: ${cashPriceArea}, cashPriceSalesUnit: ${cashPriceSalesUnit}, cashPrice: ${cashPriceArea} },\n`;
        newDropdownHtml += `                    <option value="${mrp}">${modelName}</option>\n`;
        count++;
    }
}
newModelData += "    };";
newDropdownHtml += '                </select>';

console.log("Extracted " + count + " models from Price calculator.xlsx.");

let html = fs.readFileSync('public/index.html', 'utf8');

const regexData = /    const modelData = \{[\s\S]*?\n    \};/;
if (!regexData.test(html)) {
    throw new Error("Could not match modelData block in public/index.html");
}
html = html.replace(regexData, newModelData);

const selectStartStr = '<select id="model" onchange="updatePrice()">';
const selectEndStr = '</select>';
const startIndex = html.indexOf(selectStartStr);

if (startIndex !== -1) {
    const endIndex = html.indexOf(selectEndStr, startIndex);
    if (endIndex !== -1) {
        // Preserve leading indentation cleanly
        html = html.substring(0, startIndex) + newDropdownHtml.trimStart() + html.substring(endIndex + selectEndStr.length);
        console.log("Replaced model dropdown successfully.");
    } else {
        throw new Error("Could not find </select> closing tag.");
    }
} else {
    throw new Error("Could not find <select id='model' onchange='updatePrice()'> tag.");
}

fs.writeFileSync('public/index.html', html);
console.log("Updated public/index.html with new Excel modelData and Dropdown Options!");
