const fs = require('fs');

// 1. 读取 highway-line-data.js
let content = fs.readFileSync('highway-line-data.js', 'utf8');

// 2. 将 const 改为 var，使 eval 后变量可访问
content = content.replace(/const highwayLineData = /g, 'var highwayLineData = ')
               .replace(/const highwayLabels = /g, 'var highwayLabels = ');

// 3. 使用 eval 解析数据
eval(content);

console.log('偏移前：');
highwayLineData.forEach(h => {
  if (h.name.includes('（上行）')) {
    console.log(h.id, '-> 起点:', h.path[0], '终点:', h.path[h.path.length-1]);
  }
});

// 4. 定义偏移量（zoom=13时，6px ≈ 0.00015度）
const offset6px = 0.00015;

// 5. 对4条"上行"线型应用偏移
highwayLineData.forEach(h => {
  if (!h.name.includes('（上行）')) return;
  
  let lngOffset = 0;
  let latOffset = 0;
  
  if (h.id === 'highway-s49-1') {
    // S49新扬高速"上行"：靠上（纬度+）+靠右（经度+）
    latOffset = +offset6px;
    lngOffset = +offset6px;
  } else if (h.id === 'highway-s28-1') {
    // S28启扬高速"上行"：靠右（经度+）+靠下（纬度-）
    lngOffset = +offset6px;
    latOffset = -offset6px;
  } else if (h.id === 'highway-g40-1') {
    // G40沪陕高速"上行"：靠上（纬度+）+靠右（经度+）
    latOffset = +offset6px;
    lngOffset = +offset6px;
  } else if (h.id === 'highway-g2-1') {
    // G2京沪高速"上行"：靠右（经度+）+靠下（纬度-）
    lngOffset = +offset6px;
    latOffset = -offset6px;
  }
  
  // 应用偏移
  h.path = h.path.map(coord => [coord[0] + lngOffset, coord[1] + latOffset]);
  console.log(h.id, '-> 偏移后起点:', h.path[0], '终点:', h.path[h.path.length-1]);
});

// 6. 生成新的文件内容
let output = '// 4条环扬州市高速公路线路数据（从高德地图抓取的真实坐标）\n';
output += '// 坐标格式已转换为 [经度, 纬度] 以适配 AMap\n';
output += '// 数据来源：highways-gd-coords.js\n';
output += '// 注意：每条高速公路已拆分为2条线型（上行/下行），箭头方向匹配高德地图真实指向\n';
output += '// 注意：上行线型已按用户要求偏移位置（2026-05-26）\n\n';
output += 'const highwayLineData = [\n';

highwayLineData.forEach((h, idx) => {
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
  if (idx < highwayLineData.length - 1) output += ',';
  output += '\n';
});

output += '];\n\n';
output += '// 高速公路名称标签位置（按用户提供的坐标调整）\n';
output += 'const highwayLabels = [\n';

highwayLabels.forEach((l, idx) => {
  output += '  {\n';
  output += `    id: '${l.id}',\n`;
  output += `    name: '${l.name}',\n`;
  output += `    position: [${l.position[0]}, ${l.position[1]}],\n`;
  output += `    offset: [${l.offset[0]}, ${l.offset[1]}]\n`;
  output += '  }';
  if (idx < highwayLabels.length - 1) output += ',';
  output += '\n';
});

output += '];\n';

// 7. 写入文件
fs.writeFileSync('highway-line-data.js', output, 'utf8');
console.log('\n完成！已对4条"上行"高速线型应用位置偏移。');
