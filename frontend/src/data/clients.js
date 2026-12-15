const names = [
  ['Yenepoya Specialty Hospital', 'Yenepoya-Specialty-Hospital-2'],
  ['Vishwaraj Hospital', 'VISHWARAJ-HOSPITAL-2'],
  ['Virat Hospitals', 'virat-hospitals-2'],
  ['Unity Hospital', 'UNITY-HOSPITAL-2'],
  ['Sri Ramachandra Medical College', 'SRI-RAMACHANDRA-MEDICAL-COLLEGE-2'],
  ['Sky Marketing', 'Sky-Marketing-2'],
  ['Saifee Hospital', 'saifee-hospital-logo-2'],
  ['Rugveda Orthopaedic Fracture Hospital', 'Rugveda-Orthopaedic-Fracture-Hospital-2'],
  ['PVS Memorial Hospital', 'PVS-Memorial-Hospital-2'],
  ['Poona Hospital', 'POONA-HOSPITAL-2'],
  ['Kasthurba Medical College', 'kasthurba-medical-college-2'],
];

export const clients = names.map(([name, file]) => ({
  id: file.toLowerCase(),
  name,
  image: '/images/partners/' + file.toLowerCase() + '.jpg',
}));

const legacyLogos = new Map(names.map(([, file], index) => [
  'https://jjinternationalinstruments.com/wp-content/uploads/2022/05/' + file + '-300x150.jpg',
  clients[index].image,
]));

export const partnerLogoUrl = image => legacyLogos.get(image) ?? image;

