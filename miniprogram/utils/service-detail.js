'use strict';

const FIELD_LABELS = {
  clothing: [
    ['color', '颜色'],
    ['fit', '版型'],
    ['material', '材质'],
    ['scene', '场景']
  ],
  makeup: [
    ['style', '妆容风格'],
    ['serviceContent', '服务内容'],
    ['serviceDuration', '服务时长'],
    ['occasion', '适合场合']
  ],
  travel: [
    ['theme', '拍摄主题'],
    ['scene', '拍摄场景'],
    ['packageContent', '套餐内容'],
    ['shootDuration', '拍摄时长'],
    ['delivery', '成片交付']
  ],
  handcraft: [
    ['experience', '体验内容'],
    ['materials', '材料说明'],
    ['duration', '制作时长'],
    ['finished', '成品说明']
  ]
};

const COPY = {
  clothing: {
    heroStamp: 'THE PIECE',
    fieldEyebrow: 'THE DETAILS / 衣服档案',
    fieldTitle: '衣服档案',
    noticeEyebrow: 'RENTAL NOTES / 租赁须知',
    noticeTitle: '租赁须知'
  },
  makeup: {
    heroStamp: 'THE LOOK',
    fieldEyebrow: 'BEAUTY NOTES / 妆容档案',
    fieldTitle: '妆容档案',
    noticeEyebrow: 'SERVICE NOTES / 服务须知',
    noticeTitle: '服务须知'
  },
  travel: {
    heroStamp: 'THE FRAME',
    fieldEyebrow: 'SHOOT NOTES / 旅拍档案',
    fieldTitle: '旅拍档案',
    noticeEyebrow: 'SERVICE NOTES / 服务须知',
    noticeTitle: '服务须知'
  },
  handcraft: {
    heroStamp: 'THE CRAFT',
    fieldEyebrow: 'STUDIO NOTES / 手作档案',
    fieldTitle: '手作档案',
    noticeEyebrow: 'SERVICE NOTES / 服务须知',
    noticeTitle: '服务须知'
  }
};

function getDetailCopy(businessId) {
  return COPY[businessId] || {
    heroStamp: 'THE PIECE',
    fieldEyebrow: 'TYPE NOTES / 项目档案',
    fieldTitle: '项目档案',
    noticeEyebrow: 'SERVICE NOTES / 服务须知',
    noticeTitle: '服务须知'
  };
}

function buildDetailFields(item) {
  if (!item) return [];
  const specific = item.typeSpecificData || {};
  const labels = FIELD_LABELS[item.businessId];
  if (labels) {
    return labels
      .map(([key, label]) => ({ id: `detail-field-${key}`, label, value: specific[key] }))
      .filter((field) => typeof field.value === 'string' && field.value.length > 0);
  }
  return Object.keys(specific)
    .filter((key) => key !== 'notes' && typeof specific[key] === 'string')
    .map((key) => ({ id: `detail-field-${key}`, label: key, value: specific[key] }));
}

function buildNotices(item) {
  if (!item) return [];
  const specific = item.typeSpecificData || {};
  let source = [];
  if (item.businessId === 'clothing') source = specific.rentalNotice || item.rentalNotice || [];
  else source = Array.isArray(specific.notes) ? specific.notes : [];
  return source.map((text, index) => ({
    id: `notice-${index}`,
    no: index < 9 ? `0${index + 1}` : String(index + 1),
    text
  }));
}

module.exports = { FIELD_LABELS, COPY, getDetailCopy, buildDetailFields, buildNotices };
