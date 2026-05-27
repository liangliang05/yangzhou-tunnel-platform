const fs = require('fs');

// 1. 读取恢复后的 highway-line-data.js
let content = fs.readFileSync('highway-line-data.js', 'utf8');

// 2. 将 const 改为 var，使 eval 后变量可访问
content = content.replace(/const highwayLineData = /g, 'var highwayLineData = ')
                 .replace(/const highwayLabels = /g, 'var highwayLabels = ');

// 3. 使用 eval 解析数据
eval(content);

console.log('恢复后的高速数量:', highwayLineData.length);
highwayLineData.forEach(h => {
  console.log(h.id, '->', h.path.length, '个点');
});

// 4. 将每条高速拆分为2条（上行/下行），第二段反转坐标
const newHighways = [];
highwayLineData.forEach(h => {
  const path = h.path;
  
  // 第一段（上行）：原始坐标顺序
  const seg1 = path.slice();
  
  // 第二段（下行）：反转坐标使箭头方向相反
  const seg2 = path.slice().reverse();
  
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

console.log('拆分后的高速数量:', newHighways.length);

// 5. 生成新的文件内容
let output = '// 4条环扬州市高速公路线路数据（从高德地图抓取的真实坐标）\n';
output += '// 坐标格式已转换为 [经度, 纬度] 以适配 AMap\n';
output += '// 数据来源：highways-gd-coords.js\n';
output += '// 注意：每条高速公路已拆分为2条线型（上行/下行），箭头方向匹配高德地图真实指向\n\n';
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

// 6. 写入文件
fs.writeFileSync('highway-line-data.js', output, 'utf8');
console.log('完成！已将4条高速正确拆分为8条线型（上行/下行），箭头方向相反。');
