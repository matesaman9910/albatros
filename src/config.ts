export const site = {
  name: 'ALBATROS',
  version: '26.3',
  mode: 'Vanilla',
  address: 'approaching-practically.tun.ply.gg',
  discord: 'https://discord.gg/sQ2kY4pkqq',
  liveMap: 'https://pelican-panel.tail005a04.ts.net:10000/',
  launch: '2026-11-29T00:00:00+01:00',
  timezone: 'Europe/Prague',
} as const;

export const staff = [
  {
    role: 'owner', username: 'Ledovec115', avatar: 'staff/ledovec115-head.png',
    reports: [
      {
        role: 'administrator', username: 'matesaman9910', skin: 'staff/matesaman9910-skin.png',
      },
    ],
  },
] as const;
