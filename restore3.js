const fs = require('fs');

// 1. 读取当前（错误的）highway-line-data.js
let content = fs.readFileSync('highway-line-data.js', 'utf8');

// 2. 将 const 改为 var，使 eval 后变量可访问
content = content.replace(/const highwayLineData = /g, 'var highwayLineData = ')
               .replace(/const highwayLabels = /g, 'var highwayLabels = ');

// 3. 使用 eval 解析数据
eval(content);

console.log('当前条目数:', highwayLineData.length);

// 4. 将16条合并回4条原始高速
// 当前ID格式：highway-g40-1-1, highway-g40-1-2, highway-g40-2-1, highway-g40-2-2
// 第一步：按 "第一次拆分后的ID" 分组（去掉最后一次的 -1 或 -2）
const firstSplitGroups = {};
highwayLineData.forEach(item => {
  const parts = item.id.split('-');
  // 去掉最后一个 -1 或 -2
  const firstSplitId = parts.slice(0, -1).join('-');
  if (!firstSplitGroups[firstSplitId]) firstSplitGroups[firstSplitId] = [];
  firstSplitGroups[firstSplitId].push(item);
});

console.log('第一次拆分后的组数:', Object.keys(firstSplitGroups).length);

// 合并每组回一条（按最后的数字排序）
const firstSplitResult = [];
Object.keys(firstSplitGroups).forEach(groupId => {
  const items = firstSplitGroups[groupId];
  // 按ID最后的序号排序
  items.sort((a, b) => {
    const aLast = parseInt(a.id.split('-').pop()) || 0;
    const bLast = parseInt(b.id.split('-').pop()) || 0;
    return aLast - bLast;
  });
  
  // 合并路径
  let mergedPath = [];
  items.forEach((item, idx) => {
    if (idx === 0) {
      mergedPath = mergedPath.concat(item.path);
    } else {
      // 跳过第一个点（避免重复中点）
      mergedPath = mergedPath.concat(item.path.slice(1));
    }
  });
  
  firstSplitResult.push({
    id: groupId,
    name: items[0].name.replace(/（上行）|（下行）/g, ''),
    type: items[0].type,
    path: mergedPath,
    config: {...items[0].config}
  });
});

console.log('第一次合并后条目数:', firstSplitResult.length);

// 第二步：按 "原始ID" 分组（再去掉最后一次的 -1 或 -2）
const originalGroups = {};
firstSplitResult.forEach(item => {
  const parts = item.id.split('-');
  const originalId = parts.slice(0, -1).join('-');
  if (!originalGroups[originalId]) originalGroups[originalId] = [];
  originalGroups[originalId].push(item);
});

console.log('原始组数:', Object.keys(originalGroups).length);

// 合并每组回一条原始高速
const originalHighways = [];
Object.keys(originalGroups).forEach(origId => {
  const items = originalGroups[origId];
  items.sort((a, b) => {
    const aLast = parseInt(a.id.split('-').pop()) || 0;
    const bLast = parseInt(b.id.split('-').pop()) || 0;
    return aLast - bLast;
  });
  
  let mergedPath = [];
  items.forEach((item, idx) => {
    if (idx === 0) {
      mergedPath = mergedPath.concat(item.path);
    } else {
      mergedPath = mergedPath.concat(item.path.slice(1));
    }
  });
  
  originalHighways.push({
    id: origId,
    name: items[0].name.replace(/-\d+$/, '').replace(/（上行）|（下行）/g, ''),
    type: items[0].type,
    path: mergedPath,
    config: {...items[0].config}
  });
});

console.log('恢复的原始高速数:', originalHighways.length);
originalHighways.forEach(h => {
  console.log(h.id, '->', h.path.length, '个点');
});

// 5. 正确拆分为8条（4×2），第二段反转坐标使箭头方向相反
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

// 6. 生成新的文件内容
let output = '// 4条环扬州市高速公路线路数据（从高清地图抓取的真实坐标）\n';
output += '// 坐标格式已转换为 [经度, 纬度] 以适配 AMap\n';
output += '// 数据来源：highways-gd-coords.js\n';
output += '// 注意：每条高速公路已拆分为2条线型（上行/下行），箭头方向匹配高清地图真实指向\n\n';
output += 'const highwayLineData = [\n';

newHighways.forEach((h, idx) => {
  output += '  {\n';
  output += '    id: \'' + h.id + '\',\n';
  output += '    name: \'' + h.name + '\',\n';
  output += '    type: ' + h.type + ',\n';
  output += '    path: [\n';
  
  h.path.forEach((coord, i) => {
    output += '      [' + coord[0] + ',' + coord[1] + ']';
    if (i < h.path.length - 1) output += ',';
    output += '\n';
  });
  
  output += '    ],\n';
  output += '    config: {\n';
  output += '      lineColor: \'' + h.config.lineColor + '\',\n';
  output += '      lineWidth: ' + h.config.lineWidth + ',\n';
  output += '      selectWidth: ' + h.config.selectWidth + ',\n';
  output += '      lineType: \'' + h.config.lineType + '\'\n';
  output += '    }\n';
  output += '  }';
  if (idx < newHighways.length - 1) output += ',';
  output += '\n';
});

output += '];\n\n';
output += '// 高速公路名称标签位置（按用户提供的坐标调整）\n';
output += 'const highwayLabels = [\n';

// 恢复 highwayLabels
highwayLabels.forEach((l, idx) => {
  output += '  {\n';
  output += '    id: \'' + l.id + '\',\n';
  output += '    name: \'' + l.name + '\',\n';
  output += '    position: [' + l.position[0] + ', ' + l.position[1] + '],\n';
  output += '    offset: [' + l.offset[0] + ', ' + l.offset[1] + ']\n';
  output += '  }';
  if (idx < highwayLabels.length - 1) output += ',';
  output += '\n';
});

output += '];\n';

// 7. 写入文件
fs.writeFileSync('highway-line-data.js', output, 'utf8');
console.log('完成！已将4条高速正确拆分为8条线型（上行/下行），箭头方向相反。');
