import { Student } from '../types';

export const SAMPLE_ROSTER_CLASSES = [
  {
    name: '國小五年級 (24人)',
    students: [
      '陳冠宇', '林子軒', '黃柏翰', '張家豪', '李宗翰', '王浩軒',
      '吳俊宏', '蔡承恩', '劉宇軒', '楊士緯', '許哲瑋', '鄭宇翔',
      '陳美玲', '林郁婷', '黃詩涵', '張雅婷', '李佳穎', '王怡君',
      '吳思妤', '蔡佩珊', '劉品妍', '楊子萱', '許芸瑄', '鄭羽彤'
    ]
  },
  {
    name: '國中二年級 (32人)',
    students: [
      '王俊傑', '李承翰', '張祐誠', '劉威廷', '陳彥廷', '林楷倫', '黃柏翔', '楊子儀',
      '趙志強', '孫家銘', '周承霖', '吳宇森', '鄭名揚', '郭庭睿', '謝品豪', '洪紹齊',
      '王語彤', '李若瑄', '張欣儒', '劉芮希', '陳子晴', '林宜蓁', '黃詠婕', '楊心瑀',
      '趙佩宜', '孫雅竹', '周亭妤', '吳念慈', '鄭依婷', '郭書帆', '謝芷芸', '洪語婕'
    ]
  },
  {
    name: '高中專題小組 (12人)',
    students: [
      '杜安然', '方思捷', '柯冠辰', '沈宇晴', '彭子洛', '邱晨曦',
      '施維倫', '鍾沐言', '顏芷萱', '魏子安', '韓知遙', '藍品謙'
    ]
  }
];

export function getSampleStudents(presetIndex = 0): Student[] {
  const preset = SAMPLE_ROSTER_CLASSES[presetIndex] || SAMPLE_ROSTER_CLASSES[0];
  return preset.students.map((name, index) => ({
    id: `sample_${index + 1}_${Math.random().toString(36).substring(2, 6)}`,
    name,
    seatNumber: index + 1,
  }));
}
