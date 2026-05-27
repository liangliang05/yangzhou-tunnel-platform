// 情报板(VMS)点位数据
// 创建时间：2026-05-19

// 高速情报板（样式1）
const highwayVMSData = [
  {
    id: 'vms-hw-001',
    name: '新扬高速情报板01',
    position: [119.334319, 32.430437],
    type: 'highway',
    style: 1,
    direction: '扬州往新沂方向',
    stake: 'K1+200',
    content: '观看苏超，请走汊河枢纽方向绕行'
  },
  {
    id: 'vms-hw-002',
    name: '启扬高速情报板01',
    position: [119.356055, 32.427435],
    type: 'highway',
    style: 1,
    direction: '扬州往启东方向',
    stake: 'K2+500',
    content: '雨天路滑  减速慢行'
  },
  {
    id: 'vms-hw-003',
    name: '新扬高速情报板02',
    position: [119.357526, 32.422243],
    type: 'highway',
    style: 1,
    direction: '新沂往扬州方向',
    stake: 'K3+800',
    content: '道路施工  请谨慎驾驶'
  }
];

// 隧道情报板（样式2）- 文昌西路隧道最北边和最南边
const tunnelVMSData = [
  {
    id: 'vms-t-001',
    name: '文昌西路隧道情报板-北',
    position: [119.384553, 32.392825],
    type: 'tunnel',
    style: 2,
    direction: '西向东方向',
    stake: 'ZK1+200',
    content: '隧道前方拥堵  请缓慢驾驶'
  },
  {
    id: 'vms-t-002',
    name: '文昌西路隧道情报板-南',
    position: [119.3882, 32.372745],
    type: 'tunnel',
    style: 2,
    direction: '东向西方向',
    stake: 'ZK0+500',
    content: '隧道内请勿变道  保持车距'
  }
];
