import { jjOnlineProducts } from './jjOnlineProducts.js';

export const catalogueLinks = {
  special: '/catalogues/special-catalogue-dec-2025.pdf',
  orthopaedic: '/catalogues/orthopaedic-catalogue-2026.pdf',
  hand: '/catalogues/hand-surgery-catalogue.pdf',
  spine: '/catalogues/spinal-catalogue.pdf',
  plastic: '/catalogues/plastic-surgery-catalogue.pdf',
  general: '/catalogues/general-surgery-catalogue.pdf',
  cardiac: '/catalogues/cardiac-vascular-catalogue.pdf',
  laparoscopy: '/catalogues/laparoscopy-catalogue.pdf',
};

// Specialty names follow the current JJ International Instruments website.
export const categories = [
  { name: 'Special Instruments', slug: 'special-instruments', catalog: catalogueLinks.special, image: '/images/special-catalogue-cover.jpg' },
  { name: 'Orthopaedic Surgery', slug: 'orthopaedic-surgery', catalog: catalogueLinks.orthopaedic, image: '/images/orthopaedic-catalogue-cover.jpg' },
  { name: 'Hand Surgery', slug: 'hand-surgery', catalog: catalogueLinks.hand, image: '/images/hand-surgery-catalogue-cover.jpg' },
  { name: 'Spine Surgery', slug: 'spine-surgery', catalog: catalogueLinks.spine, image: '/images/spinal-catalogue-cover.jpg' },
  { name: 'Micro Surgery', slug: 'micro-surgery', catalog: catalogueLinks.hand, image: '/images/hand-surgery-catalogue-cover.jpg' },
  { name: 'Plastic Surgery', slug: 'plastic-surgery', catalog: catalogueLinks.plastic, image: '/images/plastic-surgery-catalogue-cover.jpg' },
  { name: 'General Surgery', slug: 'general-surgery', catalog: catalogueLinks.general, image: '/images/general-surgery-catalogue-cover.jpg' },
  { name: 'Cardiac Surgery', slug: 'cardiac-surgery', catalog: catalogueLinks.cardiac, image: '/images/cardiac-vascular-catalogue-cover.jpg' },
  { name: 'Laparoscopy Surgery', slug: 'laparoscopy-surgery', catalog: catalogueLinks.laparoscopy, image: '/images/laparoscopy-catalogue-cover.jpg' },
  { name: 'Endoscopic Surgery', slug: 'endoscopic-surgery', catalog: catalogueLinks.laparoscopy, image: '/images/laparoscopy-catalogue-cover.jpg' },
  { name: 'Maxillofacial Surgery', slug: 'maxillofacial-surgery', catalog: catalogueLinks.plastic, image: '/images/plastic-surgery-catalogue-cover.jpg' },
  { name: 'Rhinoplasty Surgery', slug: 'rhinoplasty-surgery', catalog: catalogueLinks.plastic, image: '/images/plastic-surgery-catalogue-cover.jpg' },
];

// Product names, catalogue codes, and specs transcribed from JJ's published Dec 2025 special catalogue.
export const products = [
  { id: 'OR11122', name: 'JJ Interchangeable Impactor Set', category: 'Orthopaedic Surgery', code: 'OR11122', detail: '9 in long. Includes five interchangeable heads: two round 9 mm heads, a 10 × 10 mm square head, a 12 × 8 mm rectangular head, and a 13 × 8 mm oval head.', tag: 'New', image: '/images/product-or11122.jpg', price: null },
  { id: 'OR1134', name: 'JJ Radiolucent Finger Positioner', category: 'Hand Surgery', code: 'OR1134', detail: 'Overall length 7 in · Handle width 4 in · Blade width 40 mm.', tag: 'New', image: '/images/product-or1134.jpg', price: null },
  { id: 'OR0589-23R', name: 'JJ Radiolucent Murphy Skid', category: 'Orthopaedic Surgery', code: 'OR0589-23R', detail: 'Overall length 11 in · Fully radiolucent.', tag: 'New', image: '/images/product-or0589-23r.jpg', price: null },
  { id: 'OR69020', name: 'Flexible Reamer', category: 'Orthopaedic Surgery', code: 'OR69020', detail: 'Designed to clear marrow and debris and enlarge the medullary canal for an intramedullary nail.', tag: 'New', image: '/images/product-or69020.jpg', price: null },
  { id: 'OR7109', name: 'MCL Retractor', category: 'Orthopaedic Surgery', code: 'OR7109', detail: 'Length 8.625 in · Used to retract the femur and protect the MCL.', tag: 'New', image: '/images/product-or7109.jpg', price: null },
  { id: 'HF5888-03', name: 'JJ Carpel Tunnelor Guide', category: 'Hand Surgery', code: 'HF5888-03', detail: 'Carpel tunnelor with tissue protector and knife.', tag: 'New', image: '/images/product-hf5888-03.jpg', price: null },
  { id: 'OR1829', name: 'Versatile Small Bone Spreader', category: 'Orthopaedic Surgery', code: 'OR1829', detail: 'Overall length 5 in · Blade depth 28 mm · Blade tapers from 10 mm to 6 mm.', tag: 'New', image: '/images/product-or1829.jpg', price: null },
  { id: 'OR4590', name: 'JJ Femoral Neck Cutting Guide', category: 'Orthopaedic Surgery', code: 'OR4590', detail: 'Overall length 8.25 in (21 cm). Shaft angle at the end: 30°. Helps locate the femoral neck osteotomy for the anterior approach to total hip arthroplasty.', tag: 'Catalogue', image: '/images/product-or4590.jpg', price: null },
  ...jjOnlineProducts,
];

export const imageUrl = image => image;
