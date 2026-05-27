const fs = require('fs');
const vm = require('vm');

// 1. 读取当前（错误的）highway-line-data.js
let content = fs.readFileSync('highway-line-data.js', 'utf8');

// 2. 将 const 声明改为 globalThis 赋值
let modified = content
  .replace(/const highwayLineData = /g, 'globalThis._HWD = ')
  .replace(/const highwayLabels = /g, 'globalThis._HWL = ');

// 3. 在 vm 中执行修改后的内容
const ctx = vm.createContext({
  console, require, process, Buffer,
  setTimeout, setInterval, clearTimeout, clearInterval,
  URL, URLSearchParams, TextDecoder, TextEncoder,
  Infinity, NaN, undefined
});
vm.runInContext(modified, ctx);

const currentData = globalThis._HWD;
const labels = globalThis._HWL || [];

console.log('当前条目数:', currentData.length);

// 4. 合并回4条原始高速
const merged = {};
currentData.forEach(item => {
  // ID 格式：highway-g40-1-1, highway-g40-1-2, highway-g40-2-1, highway-g40-2-2
  const parts = item.id.split('-');
  // 原始 baseId 是 highway-g40 (3部分）
  let baseId;
  if (parts.length >= 5) {
    // highway-g40-1-1 → highway-g40
    baseId = parts[0] + '-' + parts[1];
  } else {
    baseId = item.id;
  }
  
  if (!merged[baseId]) merged[baseId] = [];
  merged[baseId].push(item);
});

console.log('合并后的基数:', Object.keys(merged).length);

// 5. 对每个基数，将其路径合并回原始路径
const originalHighways = [];
Object.keys(merged).forEach(baseId => {
  const segments = merged[baseId];
  // 按 ID 排序：1-1, 1-2, 2-1, 2-2
  segments.sort((a, b) => {
    const aParts = a.id.split('-').map(p => parseInt(p) || 0);
    const bParts = b.id.split('-').map(p => parseInt(p) || 0);
    for (let i = 0; i < Math.max(aParts.length, bParts.length); i++) {
      const aVal = aParts[i] || 0;
      const bVal = bParts[i] || 0;
      if (aVal !== bVal) return aVal - bVal;
    }
    return 0;
  });
  
  // 合并路径（避免重复中点）
  let fullPath = [];
  segments.forEach((seg, idx) => {
    if (idx === 0) {
      fullPath = fullPath.concat(seg.path);
    } else {
      // 跳过第一个点（避免重复中点）
      fullPath = fullPath.concat(seg.path.slice(1));
    }
  });
  
  originalHighways.push({
    id: baseId,
    name: segments[0].name.replace(/（上行）|（下行）/g, '').replace(/-\d+$/, ''),
    type: segments[0].type,
    path: fullPath,
    config: {...segments[0].config}
  });
});

console.log('恢复的原始高速数:', originalHighways.length);
originalHighways.forEach(h => {
  console.log(h.id, '->', h.path.length, '个点');
});

// 6. 现在正确拆分为8条（4×2），第二段反转坐标使箭头方向相反
const newHighways = [];
originalHighways.forEach(h => {
  const path = h.path;
  const mid = Math.floor(path.length / 2);
  
  // 第一段（上行）：从起点到中点
  const seg1 = path.slice(0, mid + 1);
  // 第二段（下行）：从中点到终点，并反转坐标使箭头方向相反
  const seg2 = path.slice(mid).reverse();
  
  newHighways.push({
    id: h.id + '-1',
    name: h.name + '（上行）',
    type: h.type,
    path: seg1,
    config: {...h.config}
  });
  
  newHighways.push({
    id: h.id + '-2',
    name: h.name + '（下行）',
    type: h.type,
    path: seg2,
    config: {...h.config}
  });
});

console.log('拆分后的高速数:', newHighways.length);

// 7. 生成新的文件内容
let output = '// 4条环扬州市高速公路线路数据（从高德地图抓取的真实坐标）\n';
output += '// 坐标格式已转换为 [经度, 纬度] 以适配 AMap\n';
output += '// 数据来源：highways-gd-coords.js\n';
output += '// 注意：每条高速公路已拆分为2条线型（上行/下行），箭头方向匹配高德地图真实指向\n\n';
output += 'const highwayLineData = [\n';

newHighways.forEach((h, idx) => {
  output += '  {\n';
  output += `    id: '${h.id}',\n`;
  output += `    name: '${h.name}',\n`;
  output += `    type: ${h.type},\n`;
  output += '    path: [\n';
  
  h.path.forEach((coord, i) => {
    output += `      [${coord[0]},${coord[1]}]`;
    if (i < h.path.length - 1) output += ',';
    output += '\n';
  });
  
  output += '    ],\n';
  output += '    config: {\n';
  output += `      lineColor: '${h.config.lineColor}',\n`;
  output += `      lineWidth: ${h.config.lineWidth},\n`;
  output += `      selectWidth: ${h.config.selectWidth},\n`;
  output += `      lineType: '${h.config.lineType}'\n`;
  output += '    }\n';
  output += '  }';
  if (idx < newHighways.length - 1) output += ',';
  output += '\n';
});

output += '];\n\n';
output += '// 高速公路名称标签位置（按用户提供的坐标调整）\n';
output += 'const highwayLabels = [\n';

labels.forEach((l, idx) => {
  output += '  {\n';
  output += `    id: '${l.id}',\n`;
  output += `    name: '${l.name}',\n`;
  output += `    position: [${l.position[0]}, ${l.position[1]}],\n`;
  output += `    offset: [${l.offset[0]}, ${l.offset[1]}]\n`;
  output += '  }';
  if (idx < labels.length - 1) output += ',';
  output += '\n';
});

output += '];\n';

// 8. 写入文件
fs.writeFileSync('highway-line-data.js', output, 'utf8');
console.log('完成！已将4条高速正确拆分为8条线型（上行/下行），箭头方向相反。');
