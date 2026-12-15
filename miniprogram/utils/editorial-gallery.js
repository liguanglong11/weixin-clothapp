'use strict';

/*
 * P0.3 的详情页不止一种“图片 + 标题”的重复卡片。
 * 前六张图分别承担封面、细节、动态、错位、横图和收尾的编辑角色；
 * 少于六张时自然截断，多于六张时继续用三种不同的后段版式，不做机械重复。
 */
const GALLERY_ROLES = [
  { layout: 'cover', roleLabel: 'COVER STORY' },
  { layout: 'detail', roleLabel: 'THE DETAIL' },
  { layout: 'motion', roleLabel: 'IN MOTION' },
  { layout: 'offset', roleLabel: 'OFFSET' },
  { layout: 'wide', roleLabel: 'WIDE SHOT' },
  { layout: 'closing', roleLabel: 'THE LAST FRAME' }
];

const EXTRA_LAYOUTS = [
  { layout: 'extra-landscape', roleLabel: 'FURTHER STILLS' },
  { layout: 'extra-portrait', roleLabel: 'FURTHER STILLS' },
  { layout: 'extra-inset', roleLabel: 'FURTHER STILLS' }
];

function getGalleryLayout(count) {
  const total = Number.isInteger(count) && count > 0 ? count : 0;
  const result = [];
  for (let index = 0; index < total; index += 1) {
    const role = index < GALLERY_ROLES.length
      ? GALLERY_ROLES[index]
      : EXTRA_LAYOUTS[(index - GALLERY_ROLES.length) % EXTRA_LAYOUTS.length];
    result.push({
      index,
      layout: role.layout,
      roleLabel: role.roleLabel
    });
  }
  return result;
}

module.exports = {
  GALLERY_ROLES,
  EXTRA_LAYOUTS,
  getGalleryLayout
};
