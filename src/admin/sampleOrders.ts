import type { AOrder, AProduct, Status } from './types';

const PEOPLE = [['Ayesha Malik', 'Lahore', 'House 12, Street 4, Model Town'], ['Bilal Ahmed', 'Lahore', 'Flat 3, Gulberg III'], ['Sana Tariq', 'Islamabad', 'House 45, F-10/2'], ['Hamza Sheikh', 'Faisalabad', '17 Canal Road'], ['Maryam Iqbal', 'Lahore', 'House 8, DHA Phase 5'], ['Usama Raza', 'Multan', '22 Bosan Road'], ['Noor Fatima', 'Lahore', 'House 31, Johar Town'], ['Zain Abbas', 'Sialkot', '5 Paris Road']];
type Row = [days: number, time: string, person: number, status: Status, bank: boolean, paid: boolean, items: [string, number, number?][], note?: string];
const ROWS: Row[] = [
  [0, '10:42', 0, 'New', false, false, [['misa-2-seater-sofa', 1], ['ahern-end-table', 2]], 'Please call after 5 pm.'], [0, '09:15', 1, 'New', true, false, [['lukka-double-bed', 1, 1]]], [1, '18:30', 2, 'Confirmed', true, true, [['bryken-dining-table', 1]]],
  [1, '12:05', 3, 'New', false, false, [['avera-office-chair', 4]], 'For our office. Do you give a bulk price?'], [2, '16:20', 4, 'On the way', false, false, [['casina-3-door-wardrobe', 1]]], [3, '11:48', 5, 'Confirmed', false, false, [['aero-bar-stool', 3, 1]]],
  [4, '20:10', 6, 'On the way', true, true, [['affleck-corner-sofa', 1]]], [5, '14:33', 7, 'Completed', false, true, [['amy-study-desk', 1], ['andel-office-chair', 1]]], [6, '10:02', 0, 'Completed', false, true, [['axess-bookshelf', 2]]],
  [7, '17:55', 1, 'Cancelled', false, false, [['s-20', 1]], 'Customer changed their mind.'], [8, '13:25', 4, 'Completed', true, true, [['kizer-double-bed', 1, 1]]], [9, '19:40', 2, 'Completed', false, true, [['st-636-blk', 2]]], [10, '09:50', 6, 'Completed', false, true, [['bradt-dining-table', 1], ['aero-bar-stool', 4, 2]]],
  [12, '15:12', 3, 'Completed', true, true, [['b-701', 2]]], [13, '12:40', 5, 'Completed', false, true, [['ct-1706', 1]]], [17, '16:05', 7, 'Completed', false, true, [['misa-2-seater-sofa', 2]]], [21, '11:30', 0, 'Completed', true, true, [['l', 1]]], [26, '18:15', 2, 'Completed', false, true, [['study-desk-ct-32', 1]]],
];

/** Example orders dated back from today, so the dashboard always has recent figures. */
export function sampleOrders(products: AProduct[]): AOrder[] {
  return ROWS.map(([days, time, who, status, bank, paid, items, note = ''], i) => {
    const d = new Date(); d.setDate(d.getDate() - days); const [h, m] = time.split(':').map(Number); d.setHours(h, m, 0, 0); if (d > new Date()) d.setTime(Date.now() - (i + 1) * 6e5);
    const [name, city, address] = PEOPLE[who];
    return {
      number: `FC-${1018 - i}`, date: d.toISOString(), status, payment: bank ? 'Bank transfer' : 'Cash on delivery', paid, note, real: false, customer: { name, phone: `0300 00000${who + 11}`, email: '', city, address },
      items: items.flatMap(([id, qty, option = 0]) => { const p = products.find(x => x.id === id), v = p?.variants[option] ?? p?.variants[0]; return p && v ? [{ handle: p.id, title: p.title, variant: v.name, image: p.images[0], price: v.price, qty }] : []; }),
    };
  });
}
